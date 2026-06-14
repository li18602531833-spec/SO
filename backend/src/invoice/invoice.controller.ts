import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { InvoiceService } from './invoice.service';
import { CreateSalesInvoiceDto, CreatePurchaseInvoiceDto, RecordPaymentDto, CancelInvoiceDto, InvoiceQueryDto } from './dto/invoice.dto';
import { CurrentUser } from '../common/decorators';

@Controller()
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Post('invoices/sales')
  @HttpCode(HttpStatus.CREATED)
  async createFromSalesOrder(
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: CreateSalesInvoiceDto,
  ) {
    return this.invoiceService.createFromSalesOrder(tenantId, dto);
  }

  @Post('invoices/purchase')
  @HttpCode(HttpStatus.CREATED)
  async createFromPurchaseOrder(
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: CreatePurchaseInvoiceDto,
  ) {
    return this.invoiceService.createFromPurchaseOrder(tenantId, dto);
  }

  @Get('invoices')
  async findAll(@CurrentUser('tenantId') tenantId: string, @Query() query: InvoiceQueryDto) {
    return this.invoiceService.findAll(tenantId, query);
  }

  @Get('invoices/:id')
  async findOne(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.invoiceService.findOne(tenantId, id);
  }

  @Post('invoices/:id/payment')
  async recordPayment(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: RecordPaymentDto,
  ) {
    return this.invoiceService.recordPayment(tenantId, id, dto);
  }

  @Post('invoices/:id/cancel')
  async cancel(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: CancelInvoiceDto,
  ) {
    return this.invoiceService.cancel(tenantId, id, dto);
  }

  @Get('invoices/order/:orderId')
  async findByOrder(
    @CurrentUser('tenantId') tenantId: string,
    @Param('orderId') orderId: string,
    @Query('type') type: 'sales' | 'purchase' = 'sales',
  ) {
    return this.invoiceService.findByOrder(tenantId, orderId, type);
  }
}
