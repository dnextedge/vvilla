import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { BookingMode, BookingStatus, PaymentProvider, PaymentStatus } from '@prisma/client';
import { Queue } from 'bullmq';
import { PrismaService } from './prisma.service';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('escrow') private readonly escrowQueue: Queue,
    @InjectQueue('payout') private readonly payoutQueue: Queue
  ) {}

  async initiatePayment(bookingId: string, provider: PaymentProvider) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId }, include: { listing: true } });
    if (!booking) throw new BadRequestException('Booking not found');
    if (booking.status === BookingStatus.DECLINED) throw new BadRequestException('Cannot pay declined booking');

    const providerRef = `${provider.toLowerCase()}_${Date.now()}`;
    return this.prisma.payment.create({
      data: {
        bookingId,
        provider,
        providerRef,
        status: PaymentStatus.PENDING,
        amount: booking.totalAmount,
        escrowed: true
      }
    });
  }

  async webhook(providerRef: string, success: boolean) {
    const payment = await this.prisma.payment.findUnique({ where: { providerRef }, include: { booking: { include: { listing: true } } } });
    if (!payment) throw new BadRequestException('Payment reference not found');

    const status = success ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;
    await this.prisma.payment.update({ where: { id: payment.id }, data: { status } });

    if (!success) return { ok: true, status };

    const booking = payment.booking;
    if (booking.listing.bookingMode === BookingMode.REQUEST_TO_BOOK && booking.status === BookingStatus.PENDING_HOST_APPROVAL) {
      return { ok: true, status, hold: true };
    }

    const escrowReleaseAt = new Date(booking.checkIn.getTime() + 24 * 60 * 60 * 1000);
    await this.prisma.booking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.CONFIRMED, escrowReleaseAt }
    });
    await this.escrowQueue.add('release-escrow', { bookingId: booking.id }, { delay: escrowReleaseAt.getTime() - Date.now() });

    return { ok: true, status, confirmed: true };
  }

  async hostDecision(bookingId: string, approve: boolean) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId }, include: { payment: true } });
    if (!booking) throw new BadRequestException('Booking not found');

    if (!approve && booking.payment) {
      await this.prisma.payment.update({ where: { id: booking.payment.id }, data: { status: PaymentStatus.REFUNDED } });
      return this.prisma.booking.update({ where: { id: bookingId }, data: { status: BookingStatus.DECLINED } });
    }

    const escrowReleaseAt = new Date(booking.checkIn.getTime() + 24 * 60 * 60 * 1000);
    await this.escrowQueue.add('release-escrow', { bookingId }, { delay: escrowReleaseAt.getTime() - Date.now() });
    return this.prisma.booking.update({ where: { id: bookingId }, data: { status: BookingStatus.CONFIRMED, escrowReleaseAt } });
  }

  async releaseEscrow(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId }, include: { listing: { include: { host: true } } } });
    if (!booking) return;
    const amount = booking.totalAmount - booking.commissionAmount;

    await this.prisma.payout.upsert({
      where: { bookingId },
      create: {
        bookingId,
        hostId: booking.listing.hostId,
        amount,
        fastTrack: booking.listing.host.trustedHost,
        releasedAt: new Date()
      },
      update: { releasedAt: new Date() }
    });

    await this.payoutQueue.add('execute-payout', { bookingId, amount });
  }
}
