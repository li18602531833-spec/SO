import { Controller, Get, Query } from '@nestjs/common';
import { ReportService } from './report.service';
import { SalesReportQueryDto, PurchaseReportQueryDto, InventoryReportQueryDto, ProfitReportQueryDto } from './dto/report.dto';
import { CurrentUser } from '../common/decorators';

@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('sales-summary')
  async getSalesSummary(
    @CurrentUser('tenantId') tenantId: string,
    @Query() query: SalesReportQueryDto,
  ) {
    return this.reportService.getSalesSummary(tenantId, query);
  }

  @Get('purchase-summary')
  async getPurchaseSummary(
    @CurrentUser('tenantId') tenantId: string,
    @Query() query: PurchaseReportQueryDto,
  ) {
    return this.reportService.getPurchaseSummary(tenantId, query);
  }

  @Get('profit')
  async getProfitAnalysis(
    @CurrentUser('tenantId') tenantId: string,
    @Query() query: ProfitReportQueryDto,
  ) {
    return this.reportService.getProfitAnalysis(tenantId, query);
  }

  @Get('inventory')
  async getInventoryReport(
    @CurrentUser('tenantId') tenantId: string,
    @Query() query: InventoryReportQueryDto,
  ) {
    return this.reportService.getInventoryReport(tenantId, query);
  }
}
