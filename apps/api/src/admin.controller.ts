import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('moderation')
  moderation() {
    return this.adminService.moderationQueue();
  }

  @Get('analytics')
  analytics() {
    return this.adminService.analytics();
  }

  @Post('seo/draft')
  seoDraft(@Body('path') path: string) {
    return this.adminService.generateSeoDraft(path);
  }

  @Get('commission')
  commission(@Query('type') type: 'SHORT_STAY' | 'LONG_STAY') {
    return { type, pct: type === 'LONG_STAY' ? 6 : 12 };
  }
}
