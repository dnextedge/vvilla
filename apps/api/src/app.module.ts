import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { PrismaService } from './prisma.service';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRoot({
      connection: { host: process.env.REDIS_HOST || 'redis', port: Number(process.env.REDIS_PORT || 6379) }
    }),
    BullModule.registerQueue({ name: 'escrow' }, { name: 'payout' })
  ],
  controllers: [ListingsController, BookingsController, PaymentsController, AdminController],
  providers: [PrismaService, ListingsService, BookingsService, PaymentsService, AdminService]
})
export class AppModule {}
