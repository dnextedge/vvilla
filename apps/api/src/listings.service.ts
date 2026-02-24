import { Injectable } from '@nestjs/common';
import { ListingType, Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  async search(params: {
    type?: ListingType;
    state?: string;
    city?: string;
    area?: string;
    minPrice?: number;
    maxPrice?: number;
    neLat?: number;
    neLng?: number;
    swLat?: number;
    swLng?: number;
  }) {
    const where: Prisma.ListingWhereInput = {
      type: params.type,
      basePrice: {
        gte: params.minPrice,
        lte: params.maxPrice
      },
      location: {
        state: params.state,
        city: params.city,
        area: params.area,
        lat: params.neLat && params.swLat ? { gte: params.swLat, lte: params.neLat } : undefined,
        lng: params.neLng && params.swLng ? { gte: params.swLng, lte: params.neLng } : undefined
      }
    };

    return this.prisma.listing.findMany({
      where,
      include: { location: true, host: true },
      take: 50
    });
  }
}
