import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, CreateInquiryDto } from './bookings.dto';

@ApiTags('Bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('bookings')
  async createBooking(@Body() dto: CreateBookingDto) {
    return this.bookingsService.createBooking(dto);
  }

  @Post('inquiries')
  async createInquiry(@Body() dto: CreateInquiryDto) {
    return this.bookingsService.createInquiry(dto);
  }

  @Patch('inquiries/:id/approve')
  async approveInquiry(@Param('id') id: string, @Body('leaseUrl') leaseUrl: string) {
    return this.bookingsService.approveInquiry(id, leaseUrl);
  }
}
