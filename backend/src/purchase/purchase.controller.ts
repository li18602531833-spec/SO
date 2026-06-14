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
import { PurchaseService } from './purchase.service';
import { CreatePurchaseOrderDto, UpdatePurchaseOrderDto, PurchaseOrderQueryDto, ReceivePurchaseOrderDto } from './dto/purchase.dto';
import { CurrentUser } from '../common/decorators';

@Controller()
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  // Purchase Order endpoints
  @Post('purchase-orders')
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreatePurchaseOrderDto) {
    return this.purchaseService.create(tenantId, dto);
  }

  @Get('purchase-orders')
  async findAll(@CurrentUser('tenantId') tenantId: string, @Query() query: PurchaseOrderQueryDto) {
    return this.purchaseService.findAll(tenantId, query);
  }

  @Get('purchase-orders/:id')
  async findOne(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.purchaseService.findOne(tenantId, id);
  }

  @Put('purchase-orders/:id')
  async update(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdatePurchaseOrderDto,
  ) {
    return this.purchaseService.update(tenantId, id, dto);
  }

  @Post('purchase-orders/:id/receive')
  async receive(
    @CurrentUser('tenantId') tenantId: string,
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: ReceivePurchaseOrderDto,
  ) {
    return this.purchaseService.receive(tenantId, id, dto, userId);
  }

  @Delete('purchase-orders/:id')
  async remove(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.purchaseService.remove(tenantId, id);
  }

  // Supplier endpoints
  @Get('suppliers')
  async findAllSuppliers(@CurrentUser('tenantId') tenantId: string) {
    return this.purchaseService.findAllSuppliers(tenantId);
  }

  @Post('suppliers')
  @HttpCode(HttpStatus.CREATED)
  async createSupplier(@CurrentUser('tenantId') tenantId: string, @Body() dto: any) {
    return this.purchaseService.createSupplier(tenantId, dto);
  }
}
