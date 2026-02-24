import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentProvider } from '@prisma/client';
import { PaymentsService } from './payments.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post(':bookingId/initiate')
  async initiate(@Param('bookingId') bookingId: string, @Body('provider') provider: PaymentProvider) {
    return this.paymentsService.initiatePayment(bookingId, provider);
  }

  @Post('webhook')
  async webhook(@Body('providerRef') providerRef: string, @Body('success') success: boolean) {
    return this.paymentsService.webhook(providerRef, success);
  }

  @Patch(':bookingId/decision')
  async hostDecision(@Param('bookingId') bookingId: string, @Body('approve') approve: boolean) {
    return this.paymentsService.hostDecision(bookingId, approve);
  }
}
