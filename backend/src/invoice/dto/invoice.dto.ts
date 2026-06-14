import { IsNotEmpty, IsOptional, IsString, IsNumber, IsEnum, IsDateString } from 'class-validator';
import { VatType, Currency, InvoiceType } from '@prisma/client';

export class CreateSalesInvoiceDto {
  @IsString()
  @IsNotEmpty()
  salesOrderId: string;

  @IsOptional()
  @IsEnum(VatType)
  vatType?: VatType;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreatePurchaseInvoiceDto {
  @IsString()
  @IsNotEmpty()
  purchaseOrderId: string;

  @IsOptional()
  @IsEnum(VatType)
  vatType?: VatType;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class RecordPaymentDto {
  @IsNumber()
  amount: number;

  @IsOptional()
  @IsDateString()
  paymentDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CancelInvoiceDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

export class InvoiceQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(InvoiceType)
  invoiceType?: InvoiceType;

  @IsOptional()
  @IsEnum(VatType)
  vatType?: VatType;

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  page?: number;

  @IsOptional()
  @IsNumber()
  limit?: number;
}
