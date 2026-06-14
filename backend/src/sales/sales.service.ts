import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSalesOrderDto, UpdateSalesOrderDto, SalesOrderQueryDto, ShipSalesOrderDto } from './dto/sales.dto';
import { Prisma } from '@prisma/client';
import { calculateVat, VatType as VatTypeEnum } from '../common/utils/vat.util';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateSalesOrderDto) {
    // Generate order number
    const orderNo = await this.generateOrderNo(tenantId);

    // Calculate amounts
    const itemsWithAmounts = dto.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      amount: item.quantity * item.unitPrice,
      notes: item.notes,
    }));

    const subtotal = itemsWithAmounts.reduce((sum, item) => sum + item.amount, 0);
    const exchangeRate = dto.exchangeRate || 1;
    const vatType = dto.vatType || 'UAE_5';

    // Calculate VAT
    const vatResult = calculateVat(subtotal, vatType as VatTypeEnum);
    const totalAmount = vatResult.total;

    return this.prisma.salesOrder.create({
      data: {
        orderNo,
        customerId: dto.customerId,
        warehouseId: dto.warehouseId,
        currency: dto.currency,
        exchangeRate,
        subtotal: Math.round(subtotal * 100) / 100,
        vatRate: vatResult.vatRate,
        vatAmount: vatResult.vatAmount,
        totalAmount: Math.round(totalAmount * 100) / 100,
        vatType: vatType as any,
        status: 'DRAFT',
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
        notes: dto.notes,
        tenantId,
        items: {
          create: itemsWithAmounts,
        },
      },
      include: {
        customer: true,
        warehouse: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async findAll(tenantId: string, query: SalesOrderQueryDto) {
    const where: Prisma.SalesOrderWhereInput = {
      tenantId,
    };

    if (query.search) {
      where.OR = [
        { orderNo: { contains: query.search, mode: 'insensitive' } },
        { customer: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    if (query.customerId) {
      where.customerId = query.customerId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.startDate || query.endDate) {
      where.orderDate = {};
      if (query.startDate) {
        where.orderDate.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.orderDate.lte = new Date(query.endDate);
      }
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.salesOrder.findMany({
        where,
        include: {
          customer: true,
          warehouse: true,
          items: {
            include: {
              product: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.salesOrder.count({ where }),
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
    const order = await this.prisma.salesOrder.findFirst({
      where: { id, tenantId },
      include: {
        customer: true,
        warehouse: true,
        items: {
          include: {
            product: true,
          },
        },
        invoices: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Sales order not found');
    }

    return order;
  }

  async update(tenantId: string, id: string, dto: UpdateSalesOrderDto) {
    const order = await this.prisma.salesOrder.findFirst({
      where: { id, tenantId },
    });

    if (!order) {
      throw new NotFoundException('Sales order not found');
    }

    // Validate status transitions
    if (dto.status) {
      this.validateStatusTransition(order.status, dto.status);
    }

    return this.prisma.salesOrder.update({
      where: { id },
      data: {
        status: dto.status,
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : undefined,
        notes: dto.notes,
      },
      include: {
        customer: true,
        warehouse: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async ship(tenantId: string, id: string, dto: ShipSalesOrderDto, userId?: string) {
    const order = await this.prisma.salesOrder.findFirst({
      where: { id, tenantId },
      include: {
        items: {
          include: { product: true },
        },
        warehouse: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Sales order not found');
    }

    if (order.status === 'CANCELLED' || order.status === 'PAID') {
      throw new BadRequestException('Cannot ship items for this order');
    }

    // Process each item - deduct stock
    for (const shippedItem of dto.items) {
      const orderItem = order.items.find((item) => item.productId === shippedItem.productId);
      if (!orderItem) {
        throw new BadRequestException(`Product ${shippedItem.productId} not found in order`);
      }

      const newShippedQty = orderItem.shippedQty + shippedItem.quantity;
      if (newShippedQty > orderItem.quantity) {
        throw new BadRequestException(
          `Shipped quantity exceeds ordered quantity for product ${shippedItem.productId}`,
        );
      }

      // Update shipped quantity
      await this.prisma.salesOrderItem.update({
        where: { id: orderItem.id },
        data: { shippedQty: newShippedQty },
      });

      // Deduct stock
      await this.deductStock(
        tenantId,
        shippedItem.productId,
        order.warehouseId,
        shippedItem.quantity,
        userId,
      );
    }

    // Update order status
    const updatedItems = await this.prisma.salesOrderItem.findMany({
      where: { orderId: id },
    });

    const allShipped = updatedItems.every((item) => item.shippedQty === item.quantity);
    const anyShipped = updatedItems.some((item) => item.shippedQty > 0);

    let newStatus: 'DRAFT' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'INVOICED' | 'PAID' = order.status;
    if (allShipped) {
      newStatus = 'SHIPPED';
    } else if (anyShipped) {
      newStatus = 'PARTIAL' as any;
    }

    const updatedOrder = await this.prisma.salesOrder.update({
      where: { id },
      data: {
        status: newStatus,
        shippedDate: newStatus === 'SHIPPED' ? new Date() : undefined,
      },
      include: {
        customer: true,
        warehouse: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return updatedOrder;
  }

  async remove(tenantId: string, id: string) {
    const order = await this.prisma.salesOrder.findFirst({
      where: { id, tenantId },
    });

    if (!order) {
      throw new NotFoundException('Sales order not found');
    }

    if (order.status !== 'DRAFT') {
      throw new BadRequestException('Only draft orders can be deleted');
    }

    await this.prisma.salesOrder.delete({
      where: { id },
    });

    return { success: true };
  }

  // Customer methods
  async findAllCustomers(tenantId: string) {
    return this.prisma.customer.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async createCustomer(tenantId: string, dto: any) {
    return this.prisma.customer.create({
      data: {
        ...dto,
        tenantId,
      },
    });
  }

  private async generateOrderNo(tenantId: string): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    // Count orders today
    const count = await this.prisma.salesOrder.count({
      where: {
        tenantId,
        orderDate: {
          gte: new Date(today.setHours(0, 0, 0, 0)),
          lt: new Date(today.setHours(23, 59, 59, 999)),
        },
      },
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `SO-${year}${month}${day}-${sequence}`;
  }

  private validateStatusTransition(current: string, next: string) {
    const validTransitions: Record<string, string[]> = {
      DRAFT: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['SHIPPED', 'DELIVERED', 'CANCELLED'],
      PARTIAL: ['SHIPPED', 'DELIVERED', 'CANCELLED'],
      SHIPPED: ['DELIVERED', 'INVOICED', 'CANCELLED'],
      DELIVERED: ['INVOICED', 'PAID', 'CANCELLED'],
      INVOICED: ['PAID', 'CANCELLED'],
    };

    if (!validTransitions[current]?.includes(next)) {
      throw new BadRequestException(`Invalid status transition from ${current} to ${next}`);
    }
  }

  private async deductStock(
    tenantId: string,
    productId: string,
    warehouseId: string,
    quantity: number,
    userId?: string,
  ) {
    const stock = await this.prisma.stock.findFirst({
      where: { productId, warehouseId },
    });

    if (!stock || stock.quantity < quantity) {
      throw new BadRequestException(`Insufficient stock for product ${productId}`);
    }

    // Deduct stock
    await this.prisma.stock.update({
      where: { id: stock.id },
      data: {
        quantity: stock.quantity - quantity,
      },
    });

    // Log stock movement
    await this.prisma.stockMovement.create({
      data: {
        productId,
        warehouseId,
        movementType: 'SALE',
        quantity: -quantity,
        balanceBefore: stock.quantity,
        balanceAfter: stock.quantity - quantity,
        referenceType: 'SalesOrder',
        tenantId,
        createdById: userId,
      },
    });
  }
}
