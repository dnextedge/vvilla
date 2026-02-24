import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  listingId!: string;

  @IsString()
  guestId!: string;

  @IsDateString()
  checkIn!: string;

  @IsDateString()
  checkOut!: string;

  @IsInt()
  @Min(1)
  guests!: number;

  @IsOptional()
  @IsString()
  promoCode?: string;

  @IsOptional()
  @IsBoolean()
  airportPickupRequired?: boolean;

  @IsOptional()
  @IsString()
  airportDetails?: string;
}

export class CreateInquiryDto {
  @IsString()
  listingId!: string;

  @IsString()
  guestId!: string;

  @IsString()
  message!: string;
}
