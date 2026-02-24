import { BookingStatus, CreateBookingPayload } from './index';

export interface ListingSearchItem {
  id: string;
  title: string;
  type: 'SHORT_STAY' | 'LONG_STAY';
  bookingMode: 'INSTANT' | 'REQUEST_TO_BOOK' | 'INQUIRY_ONLY';
  basePrice: number;
  location: {
    state: string;
    city: string;
    area: string;
    lat: number;
    lng: number;
  };
}

export interface BookingResponse {
  id: string;
  status: BookingStatus;
  totalAmount: number;
}

export interface ApiClient {
  searchListings(query: URLSearchParams): Promise<ListingSearchItem[]>;
  createBooking(payload: CreateBookingPayload & { guestId: string }): Promise<BookingResponse>;
}
