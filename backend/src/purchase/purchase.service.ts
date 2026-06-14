import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseOrderDto, UpdatePurchaseOrderDto, PurchaseOrderQueryDto, ReceivePurchaseOrderDto } from './dto/purchase.dto';
import { Prisma } from '@prisma/client';
import { CurrencyCode, convertCurrency } from '../common/utils/currency.util';

@Injectable()
export class PurchaseService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreatePurchaseOrderDto) {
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

    // Convert to both currencies
    const subtotalCny = dto.currency === 'CNY' ? subtotal : subtotal / exchangeRate;
    const subtotalAed = dto.currency === 'AED' ? subtotal : subtotal * exchangeRate;
    const totalAmount = dto.currency === 'CNY' ? subtotalCny : subtotalAed;

    return this.prisma.purchaseOrder.create({
      data: {
        orderNo,
        supplierId: dto.supplierId,
        warehouseId: dto.warehouseId,
        currency: dto.currency,
        exchangeRate,
        subtotalCny: Math.round(subtotalCny * 100) / 100,
        subtotalAed: Math.round(subtotalAed * 100) / 100,
        totalAmount: Math.round(totalAmount * 100) / 100,
        status: 'DRAFT',
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
        notes: dto.notes,
        tenantId,
        items: {
          create: itemsWithAmounts,
        },
      },
      include: {
        supplier: true,
        warehouse: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async findAll(tenantId: string, query: PurchaseOrderQueryDto) {
    const where: Prisma.PurchaseOrderWhereInput = {
      tenantId,
    };

    if (query.search) {
      where.OR = [
        { orderNo: { contains: query.search, mode: 'insensitive' } },
        { supplier: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    if (query.supplierId) {
      where.supplierId = query.supplierId;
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
      this.prisma.purchaseOrder.findMany({
        where,
        include: {
          supplier: true,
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
      this.prisma.purchaseOrder.count({ where }),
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
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id, tenantId },
      include: {
        supplier: true,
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
      throw new NotFoundException('Purchase order not found');
    }

    return order;
  }

  async update(tenantId: string, id: string, dto: UpdatePurchaseOrderDto) {
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id, tenantId },
    });

    if (!order) {
      throw new NotFoundException('Purchase order not found');
    }

    // Validate status transitions
    if (dto.status) {
      this.validateStatusTransition(order.status, dto.status);
    }

    return this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: dto.status,
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : undefined,
        notes: dto.notes,
      },
      include: {
        supplier: true,
        warehouse: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async receive(tenantId: string, id: string, dto: ReceivePurchaseOrderDto, userId?: string) {
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id, tenantId },
      include: {
        items: {
          include: { product: true },
        },
        warehouse: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Purchase order not found');
    }

    if (order.status === 'CANCELLED' || order.status === 'PAID') {
      throw new BadRequestException('Cannot receive items for this order');
    }

    // Process each item
    for (const receivedItem of dto.items) {
      const orderItem = order.items.find((item) => item.productId === receivedItem.productId);
      if (!orderItem) {
        throw new BadRequestException(`Product ${receivedItem.productId} not found in order`);
      }

      const newReceivedQty = orderItem.receivedQty + receivedItem.quantity;
      if (newReceivedQty > orderItem.quantity) {
        throw new BadRequestException(
          `Received quantity exceeds ordered quantity for product ${receivedItem.productId}`,
        );
      }

      // Update received quantity
      await this.prisma.purchaseOrderItem.update({
        where: { id: orderItem.id },
        data: { receivedQty: newReceivedQty },
      });

      // Update or create stock
      await this.updateStock(
        tenantId,
        receivedItem.productId,
        order.warehouseId,
        receivedItem.quantity,
        orderItem.unitPrice,
        receivedItem.batchNo,
        userId,
      );
    }

    // Update order status
    const updatedItems = await this.prisma.purchaseOrderItem.findMany({
      where: { orderId: id },
    });

    const allReceived = updatedItems.every((item) => item.receivedQty === item.quantity);
    const anyReceived = updatedItems.some((item) => item.receivedQty > 0);

    let newStatus: 'DRAFT' | 'CONFIRMED' | 'PARTIAL' | 'RECEIVED' = order.status;
    if (allReceived) {
      newStatus = 'RECEIVED';
    } else if (anyReceived) {
      newStatus = 'PARTIAL';
    }

    const updatedOrder = await this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: newStatus,
        receivedDate: newStatus === 'RECEIVED' ? new Date() : undefined,
      },
      include: {
        supplier: true,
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
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id, tenantId },
    });

    if (!order) {
      throw new NotFoundException('Purchase order not found');
    }

    if (order.status !== 'DRAFT') {
      throw new BadRequestException('Only draft orders can be deleted');
    }

    await this.prisma.purchaseOrder.delete({
      where: { id },
    });

    return { success: true };
  }

  // Supplier methods
  async findAllSuppliers(tenantId: string) {
    return this.prisma.supplier.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async createSupplier(tenantId: string, dto: any) {
    return this.prisma.supplier.create({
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
    const count = await this.prisma.purchaseOrder.count({
      where: {
        tenantId,
        orderDate: {
          gte: new Date(today.setHours(0, 0, 0, 0)),
          lt: new Date(today.setHours(23, 59, 59, 999)),
        },
      },
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `PO-${year}${month}${day}-${sequence}`;
  }

  private validateStatusTransition(current: string, next: string) {
    const validTransitions: Record<string, string[]> = {
      DRAFT: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PARTIAL', 'RECEIVED', 'CANCELLED'],
      PARTIAL: ['RECEIVED', 'CANCELLED'],
      RECEIVED: ['INVOICED', 'CANCELLED'],
      INVOICED: ['PAID', 'CANCELLED'],
    };

    if (!validTransitions[current]?.includes(next)) {
      throw new BadRequestException(`Invalid status transition from ${current} to ${next}`);
    }
  }

  private async updateStock(
    tenantId: string,
    productId: string,
    warehouseId: string,
    quantity: number,
    costPrice: Prisma.Decimal,
    batchNo?: string,
    userId?: string,
  ) {
    // Update or create stock record
    const existingStock = await this.prisma.stock.findFirst({
      where: {
        productId,
        warehouseId,
        batchNo: batchNo || null,
      },
    });

    if (existingStock) {
      await this.prisma.stock.update({
        where: { id: existingStock.id },
        data: {
          quantity: existingStock.quantity + quantity,
          costPrice: costPrice,
        },
      });
    } else {
      await this.prisma.stock.create({
        data: {
          productId,
          warehouseId,
          quantity,
          costPrice,
          batchNo,
          tenantId,
        },
      });
    }

    // Get current balance for movement log
    const stock = await this.prisma.stock.findFirst({
      where: { productId, warehouseId },
      orderBy: { createdAt: 'desc' },
    });

    // Log stock movement
    await this.prisma.stockMovement.create({
      data: {
        productId,
        warehouseId,
        movementType: 'PURCHASE',
        quantity,
        balanceBefore: stock ? stock.quantity - quantity : 0,
        balanceAfter: stock?.quantity || quantity,
        referenceType: 'PurchaseOrder',
        tenantId,
        createdById: userId,
      },
    });
  }
}
