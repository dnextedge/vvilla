import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ListingType } from '@prisma/client';
import { ListingsService } from './listings.service';

@ApiTags('Listings')
@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Get('search')
  async search(
    @Query('type') type?: ListingType,
    @Query('state') state?: string,
    @Query('city') city?: string,
    @Query('area') area?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('neLat') neLat?: string,
    @Query('neLng') neLng?: string,
    @Query('swLat') swLat?: string,
    @Query('swLng') swLng?: string
  ) {
    return this.listingsService.search({
      type,
      state,
      city,
      area,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      neLat: neLat ? Number(neLat) : undefined,
      neLng: neLng ? Number(neLng) : undefined,
      swLat: swLat ? Number(swLat) : undefined,
      swLng: swLng ? Number(swLng) : undefined
    });
  }
}
