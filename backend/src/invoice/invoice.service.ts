import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSalesInvoiceDto, CreatePurchaseInvoiceDto, RecordPaymentDto, CancelInvoiceDto, InvoiceQueryDto } from './dto/invoice.dto';
import { Prisma } from '@prisma/client';
import { calculateVat, generateZatcaQrCode, generateInvoiceNumber, VatType as VatTypeEnum } from '../common/utils/vat.util';

@Injectable()
export class InvoiceService {
  constructor(private prisma: PrismaService) {}

  async createFromSalesOrder(tenantId: string, dto: CreateSalesInvoiceDto) {
    const order = await this.prisma.salesOrder.findFirst({
      where: { id: dto.salesOrderId, tenantId },
      include: {
        customer: true,
        items: {
          include: { product: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Sales order not found');
    }

    if (order.status !== 'SHIPPED' && order.status !== 'DELIVERED') {
      throw new BadRequestException('Order must be shipped or delivered before invoicing');
    }

    const vatType = dto.vatType || order.vatType || 'UAE_5';
    const vatResult = calculateVat(Number(order.subtotal), vatType as VatTypeEnum);

    // Generate invoice number
    const invoiceNo = await this.generateInvoiceNumber(tenantId, 'INV');

    // Get tenant info for ZATCA
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    // Generate ZATCA QR code if Saudi Arabia
    let zatcaCode = null;
    let zatcaTimestamp = null;
    if (vatType === 'SA_15') {
      const qrParams = {
        sellerName: tenant?.name || 'Seller',
        sellerVatNumber: 'XXXXXXXXXXXXXXX', // Should be from tenant settings
        invoiceDate: new Date(),
        totalVat: vatResult.vatAmount,
        totalAmount: vatResult.total,
        vatRate: 0.15,
      };
      zatcaCode = generateZatcaQrCode(qrParams);
      zatcaTimestamp = new Date();
    }

    return this.prisma.invoice.create({
      data: {
        invoiceNo,
        invoiceType: 'SALES',
        salesOrderId: order.id,
        customerId: order.customerId,
        customerName: order.customer.name,
        customerVat: order.customer.vatNumber,
        subtotal: order.subtotal,
        vatRate: vatResult.vatRate,
        vatAmount: vatResult.vatAmount,
        total: vatResult.total,
        currency: order.currency,
        vatType: vatType as any,
        vatCountry: vatType === 'SA_15' ? 'SA' : 'UAE',
        zATCAStatus: vatType === 'SA_15' ? 'GENERATED' : undefined,
        zATCACode: zatcaCode,
        zATCATimestamp: zatcaTimestamp,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        notes: dto.notes,
        tenantId,
      },
      include: {
        customer: true,
        salesOrder: {
          include: {
            items: {
              include: { product: true },
            },
          },
        },
      },
    });
  }

  async createFromPurchaseOrder(tenantId: string, dto: CreatePurchaseInvoiceDto) {
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id: dto.purchaseOrderId, tenantId },
      include: {
        supplier: true,
        items: {
          include: { product: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Purchase order not found');
    }

    const vatType = dto.vatType || 'EXEMPT';
    const vatResult = calculateVat(Number(order.totalAmount), vatType as VatTypeEnum);

    // Generate invoice number
    const invoiceNo = await this.generateInvoiceNumber(tenantId, 'PINV');

    return this.prisma.invoice.create({
      data: {
        invoiceNo,
        invoiceType: 'PURCHASE',
        purchaseOrderId: order.id,
        supplierId: order.supplierId,
        customerName: order.supplier.name,
        subtotal: order.totalAmount,
        vatRate: vatResult.vatRate,
        vatAmount: vatResult.vatAmount,
        total: vatResult.total,
        currency: order.currency,
        vatType: vatType as any,
        vatCountry: 'CNY',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        notes: dto.notes,
        tenantId,
      },
      include: {
        purchaseOrder: {
          include: {
            items: {
              include: { product: true },
            },
          },
        },
      },
    });
  }

  async findAll(tenantId: string, query: InvoiceQueryDto) {
    const where: Prisma.InvoiceWhereInput = {
      tenantId,
    };

    if (query.search) {
      where.OR = [
        { invoiceNo: { contains: query.search, mode: 'insensitive' } },
        { customerName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.invoiceType) {
      where.invoiceType = query.invoiceType;
    }

    if (query.vatType) {
      where.vatType = query.vatType;
    }

    if (query.paymentStatus) {
      where.paymentStatus = query.paymentStatus as any;
    }

    if (query.startDate || query.endDate) {
      where.issueDate = {};
      if (query.startDate) {
        where.issueDate.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.issueDate.lte = new Date(query.endDate);
      }
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        include: {
          customer: true,
          salesOrder: true,
          purchaseOrder: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(tenantId: string, id: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
      include: {
        customer: true,
        salesOrder: {
          include: {
            items: { include: { product: true } },
          },
        },
        purchaseOrder: {
          include: {
            items: { include: { product: true } },
          },
        },
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async recordPayment(tenantId: string, id: string, dto: RecordPaymentDto) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.paymentStatus === 'PAID') {
      throw new BadRequestException('Invoice is already fully paid');
    }

    const currentPaid = Number(invoice.paidAmount || 0);
    const newPaid = currentPaid + dto.amount;
    const total = Number(invoice.total);

    let newStatus: 'UNPAID' | 'PARTIAL' | 'PAID' = 'PARTIAL';
    if (newPaid >= total) {
      newStatus = 'PAID';
    }

    return this.prisma.invoice.update({
      where: { id },
      data: {
        paidAmount: newPaid,
        paymentStatus: newStatus,
        paidDate: newStatus === 'PAID' ? new Date() : undefined,
        notes: dto.notes ? `${invoice.notes || ''}\nPayment: ${dto.notes}` : invoice.notes,
      },
    });
  }

  async cancel(tenantId: string, id: string, dto: CancelInvoiceDto) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.paymentStatus === 'PAID') {
      throw new BadRequestException('Cannot cancel a paid invoice');
    }

    return this.prisma.invoice.update({
      where: { id },
      data: {
        paymentStatus: 'CANCELLED',
        notes: dto.reason ? `${invoice.notes || ''}\nCancellation: ${dto.reason}` : invoice.notes,
      },
    });
  }

  async findByOrder(tenantId: string, orderId: string, orderType: 'sales' | 'purchase') {
    return this.prisma.invoice.findMany({
      where: {
        tenantId,
        ...(orderType === 'sales' ? { salesOrderId: orderId } : { purchaseOrderId: orderId }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async generateInvoiceNumber(tenantId: string, prefix: string): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    // Count invoices today
    const count = await this.prisma.invoice.count({
      where: {
        tenantId,
        invoiceNo: {
          startsWith: `${prefix}-${year}${month}${day}`,
        },
      },
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `${prefix}-${year}${month}${day}-${sequence}`;
  }
}
