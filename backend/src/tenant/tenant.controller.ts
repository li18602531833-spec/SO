import { Controller, Get, Put, Body, Param } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { UpdateTenantDto } from './dto/tenant.dto';
import { CurrentUser } from '../common/decorators';

@Controller('tenant')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get()
  async findOne(@CurrentUser('tenantId') tenantId: string) {
    return this.tenantService.findOne(tenantId);
  }

  @Put()
  async update(
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: UpdateTenantDto,
  ) {
    return this.tenantService.update(tenantId, dto);
  }

  @Get('statistics')
  async getStatistics(@CurrentUser('tenantId') tenantId: string) {
    return this.tenantService.getStatistics(tenantId);
  }
}
