import { PrismaClient, BookingMode, ListingCategory, ListingType, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@vanisvilla.ng' },
    update: {},
    create: { email: 'admin@vanisvilla.ng', name: 'Vanis Admin', role: UserRole.ADMIN }
  });

  const host = await prisma.user.upsert({
    where: { email: 'host@vanisvilla.ng' },
    update: {},
    create: { email: 'host@vanisvilla.ng', name: 'Lagos Host', role: UserRole.HOST, trustedHost: true }
  });

  const guest = await prisma.user.upsert({
    where: { email: 'guest@vanisvilla.ng' },
    update: {},
    create: { email: 'guest@vanisvilla.ng', name: 'Demo Guest', role: UserRole.GUEST }
  });

  const lagosLekki = await prisma.location.upsert({
    where: { id: 'lagos-lekki' },
    update: {},
    create: {
      id: 'lagos-lekki',
      state: 'Lagos',
      city: 'Eti-Osa',
      area: 'Lekki',
      lat: 6.4474,
      lng: 3.4723
    }
  });

  await prisma.location.createMany({
    data: [
      { state: 'Abuja FCT', city: 'Municipal', area: 'Wuse 2', lat: 9.0765, lng: 7.3986 },
      { state: 'Rivers', city: 'Port Harcourt', area: 'GRA', lat: 4.8156, lng: 7.0498 },
      { state: 'Oyo', city: 'Ibadan', area: 'Bodija', lat: 7.4269, lng: 3.8967 }
    ],
    skipDuplicates: true
  });

  await prisma.listing.createMany({
    data: [
      {
        title: 'Lekki Luxury Villa',
        description: 'Vanis-owned premium short stay in Lekki.',
        hostId: host.id,
        locationId: lagosLekki.id,
        type: ListingType.SHORT_STAY,
        category: ListingCategory.VILLA,
        bookingMode: BookingMode.INSTANT,
        isVanisOwned: true,
        basePrice: 180000,
        cleaningFee: 12000,
        airportFee: 30000,
        instantBook: true
      },
      {
        title: 'Corporate Apartment, VI',
        description: 'Long stay corporate apartment with lease support.',
        hostId: host.id,
        locationId: lagosLekki.id,
        type: ListingType.LONG_STAY,
        category: ListingCategory.CORPORATE,
        bookingMode: BookingMode.INQUIRY_ONLY,
        isVanisOwned: false,
        basePrice: 2500000,
        cleaningFee: 20000,
        airportFee: 45000,
        instantBook: false
      }
    ],
    skipDuplicates: true
  });

  await prisma.promoCode.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: { code: 'WELCOME10', discountPct: 10, maxDiscount: 50000, minNights: 2 }
  });

  await prisma.seoPage.upsert({
    where: { path: '/nigeria/lagos/eti-osa/lekki/villa' },
    update: {},
    create: {
      path: '/nigeria/lagos/eti-osa/lekki/villa',
      title: 'Villas in Lekki, Lagos | Vanis Villa',
      body: 'Discover curated villa stays in Lekki with escrow-protected checkout.',
      aiDraft: 'AI draft: Explore security, comfort and premium amenities in Lekki.',
      published: true
    }
  });

  console.log({ admin: admin.email, host: host.email, guest: guest.email });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
