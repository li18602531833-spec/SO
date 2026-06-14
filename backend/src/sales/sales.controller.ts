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
import { SalesService } from './sales.service';
import { CreateSalesOrderDto, UpdateSalesOrderDto, SalesOrderQueryDto, ShipSalesOrderDto } from './dto/sales.dto';
import { CurrentUser } from '../common/decorators';

@Controller()
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  // Sales Order endpoints
  @Post('sales-orders')
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateSalesOrderDto) {
    return this.salesService.create(tenantId, dto);
  }

  @Get('sales-orders')
  async findAll(@CurrentUser('tenantId') tenantId: string, @Query() query: SalesOrderQueryDto) {
    return this.salesService.findAll(tenantId, query);
  }

  @Get('sales-orders/:id')
  async findOne(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.salesService.findOne(tenantId, id);
  }

  @Put('sales-orders/:id')
  async update(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateSalesOrderDto,
  ) {
    return this.salesService.update(tenantId, id, dto);
  }

  @Post('sales-orders/:id/ship')
  async ship(
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: ShipSalesOrderDto,
  ) {
    return this.salesService.ship(tenantId, id, dto, userId);
  }

  @Delete('sales-orders/:id')
  async remove(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.salesService.remove(tenantId, id);
  }

  // Customer endpoints
  @Get('customers')
  async findAllCustomers(@CurrentUser('tenantId') tenantId: string) {
    return this.salesService.findAllCustomers(tenantId);
  }

  @Post('customers')
  @HttpCode(HttpStatus.CREATED)
  async createCustomer(@CurrentUser('tenantId') tenantId: string, @Body() dto: any) {
    return this.salesService.createCustomer(tenantId, dto);
  }
}
