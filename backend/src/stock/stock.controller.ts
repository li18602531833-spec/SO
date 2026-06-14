import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { StockService } from './stock.service';
import { CreateStockAdjustmentDto, TransferStockDto, StockQueryDto, StockMovementQueryDto, CreateWarehouseDto, UpdateWarehouseDto } from './dto/stock.dto';
import { CurrentUser } from '../common/decorators';

@Controller()
export class StockController {
  constructor(private readonly stockService: StockService) {}

  // Stock endpoints
  @Get('stocks')
  async findAll(@CurrentUser('tenantId') tenantId: string, @Query() query: StockQueryDto) {
    return this.stockService.findAll(tenantId, query);
  }

  @Get('stocks/product/:productId')
  async getStockByProduct(
    @CurrentUser('tenantId') tenantId: string,
    @Param('productId') productId: string,
  ) {
    return this.stockService.getStockByProduct(tenantId, productId);
  }

  @Get('stocks/low-stock-alerts')
  async getLowStockAlerts(@CurrentUser('tenantId') tenantId: string) {
    return this.stockService.getLowStockAlerts(tenantId);
  }

  @Post('stocks/adjust')
  @HttpCode(HttpStatus.CREATED)
  async adjust(
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateStockAdjustmentDto,
  ) {
    return this.stockService.adjust(tenantId, dto, userId);
  }

  @Post('stocks/transfer')
  @HttpCode(HttpStatus.CREATED)
  async transfer(
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: TransferStockDto,
  ) {
    return this.stockService.transfer(tenantId, dto, userId);
  }

  @Get('stocks/movements')
  async getMovements(@CurrentUser('tenantId') tenantId: string, @Query() query: StockMovementQueryDto) {
    return this.stockService.getMovements(tenantId, query);
  }

  // Warehouse endpoints
  @Get('warehouses')
  async findAllWarehouses(@CurrentUser('tenantId') tenantId: string) {
    return this.stockService.findAllWarehouses(tenantId);
  }

  @Post('warehouses')
  @HttpCode(HttpStatus.CREATED)
  async createWarehouse(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateWarehouseDto) {
    return this.stockService.createWarehouse(tenantId, dto);
  }

  @Put('warehouses/:id')
  async updateWarehouse(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateWarehouseDto,
  ) {
    return this.stockService.updateWarehouse(tenantId, id, dto);
  }

  @Delete('warehouses/:id')
  async deleteWarehouse(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.stockService.deleteWarehouse(tenantId, id);
  }
}
