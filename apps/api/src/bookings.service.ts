import { BadRequestException, Injectable } from '@nestjs/common';
import { BookingMode, BookingStatus } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { CreateBookingDto, CreateInquiryDto } from './bookings.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async createBooking(dto: CreateBookingDto) {
    const listing = await this.prisma.listing.findUnique({ where: { id: dto.listingId } });
    if (!listing) throw new BadRequestException('Listing does not exist');
    if (listing.bookingMode === BookingMode.INQUIRY_ONLY) {
      throw new BadRequestException('Long stay listings are inquiry-only');
    }

    const checkIn = new Date(dto.checkIn);
    const checkOut = new Date(dto.checkOut);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / 86400000);
    if (nights < 1) throw new BadRequestException('Invalid date range');

    const promo = dto.promoCode
      ? await this.prisma.promoCode.findUnique({ where: { code: dto.promoCode } })
      : null;

    const subtotal = listing.basePrice * nights + listing.cleaningFee;
    const airportFee = dto.airportPickupRequired ? listing.airportFee : 0;
    const discount = promo ? Math.min(Math.round(subtotal * (promo.discountPct / 100)), promo.maxDiscount) : 0;
    const serviceFee = Math.round(subtotal * 0.08);
    const total = subtotal + airportFee + serviceFee - discount;
    const commissionPct = listing.type === 'SHORT_STAY' ? 0.12 : 0.06;

    return this.prisma.booking.create({
      data: {
        listingId: listing.id,
        guestId: dto.guestId,
        checkIn,
        checkOut,
        guests: dto.guests,
        status: listing.bookingMode === BookingMode.REQUEST_TO_BOOK ? BookingStatus.PENDING_HOST_APPROVAL : BookingStatus.AWAITING_PAYMENT,
        promoCodeId: promo?.id,
        airportPickup: Boolean(dto.airportPickupRequired),
        airportDetails: dto.airportDetails,
        totalAmount: total,
        commissionAmount: Math.round(total * commissionPct)
      },
      include: { listing: true }
    });
  }

  async createInquiry(dto: CreateInquiryDto) {
    const listing = await this.prisma.listing.findUnique({ where: { id: dto.listingId } });
    if (!listing || listing.bookingMode !== BookingMode.INQUIRY_ONLY) {
      throw new BadRequestException('Only long stay listings support inquiry flow');
    }

    return this.prisma.inquiry.create({ data: dto });
  }

  async approveInquiry(inquiryId: string, leaseUrl: string) {
    return this.prisma.inquiry.update({ where: { id: inquiryId }, data: { approved: true, leaseUrl } });
  }
}
