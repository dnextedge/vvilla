export * from './api';

export type ListingType = 'SHORT_STAY' | 'LONG_STAY';
export type ListingCategory =
  | 'SHORTLET'
  | 'VILLA'
  | 'SERVICED_APARTMENT'
  | 'ROOM'
  | 'APARTMENT'
  | 'CORPORATE';

export type BookingStatus =
  | 'PENDING_HOST_APPROVAL'
  | 'AWAITING_PAYMENT'
  | 'CONFIRMED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'CHECKED_OUT';

export interface PriceBreakdown {
  nightlyRate: number;
  nights: number;
  cleaningFee: number;
  airportPickupFee: number;
  promoDiscount: number;
  serviceFee: number;
  taxes: number;
  total: number;
}

export interface CreateBookingPayload {
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  promoCode?: string;
  airportPickupRequired?: boolean;
  airportDetails?: string;
}
