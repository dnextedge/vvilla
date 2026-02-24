import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  moderationQueue() {
    return this.prisma.listing.findMany({ where: { reviews: { none: {} } }, take: 20 });
  }

  analytics() {
    return this.prisma.booking.groupBy({ by: ['status'], _count: { _all: true } });
  }

  async generateSeoDraft(path: string) {
    const draft = `AI Draft for ${path}: Curated homes, escrow-protected bookings, and verified hosts across Nigeria.`;
    return this.prisma.seoPage.upsert({
      where: { path },
      update: { aiDraft: draft },
      create: { path, title: 'Draft SEO page', body: '', aiDraft: draft }
    });
  }
}
