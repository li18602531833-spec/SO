import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStockAdjustmentDto, TransferStockDto, StockQueryDto, StockMovementQueryDto, CreateWarehouseDto, UpdateWarehouseDto } from './dto/stock.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class StockService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, query: StockQueryDto) {
    const where: Prisma.StockWhereInput = {
      tenantId,
    };

    if (query.search) {
      where.product = {
        OR: [
          { nameZh: { contains: query.search, mode: 'insensitive' } },
          { nameEn: { contains: query.search, mode: 'insensitive' } },
          { sku: { contains: query.search, mode: 'insensitive' } },
        ],
      };
    }

    if (query.warehouseId) {
      where.warehouseId = query.warehouseId;
    }

    // Filter by stock level
    if (query.stockLevel) {
      switch (query.stockLevel) {
        case 'low':
          where.product = {
            ...((where.product as object) || {}),
            minStock: { gt: 0 },
          };
          where.quantity = { lt: (where.product as any)?.minStock || 0 };
          break;
        case 'overstock':
          where.product = {
            ...((where.product as object) || {}),
            maxStock: { not: null },
          };
          where.quantity = { gt: (where.product as any)?.maxStock || 0 };
          break;
      }
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.stock.findMany({
        where,
        include: {
          product: true,
          warehouse: true,
        },
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.stock.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getStockByProduct(tenantId: string, productId: string) {
    return this.prisma.stock.findMany({
      where: {
        productId,
        tenantId,
      },
      include: {
        warehouse: true,
      },
    });
  }

  async getLowStockAlerts(tenantId: string) {
    const products = await this.prisma.product.findMany({
      where: {
        tenantId,
        isActive: true,
        minStock: { gt: 0 },
      },
      include: {
        stocks: {
          include: {
            warehouse: true,
          },
        },
      },
    });

    const alerts = [];
    for (const product of products) {
      const totalQty = product.stocks.reduce((sum, s) => sum + s.quantity, 0);
      if (totalQty < product.minStock) {
        alerts.push({
          product,
          currentStock: totalQty,
          minStock: product.minStock,
          deficit: product.minStock - totalQty,
        });
      }
    }

    return alerts;
  }

  async adjust(tenantId: string, dto: CreateStockAdjustmentDto, userId?: string) {
    const { warehouseId, productId, adjustment, reason, batchNo, expiryDate } = dto;

    // Find or create stock record
    let stock = await this.prisma.stock.findFirst({
      where: {
        productId,
        warehouseId,
        batchNo: batchNo || null,
      },
    });

    if (!stock) {
      // Create new stock record
      stock = await this.prisma.stock.create({
        data: {
          productId,
          warehouseId,
          quantity: 0,
          batchNo,
          expiryDate: expiryDate ? new Date(expiryDate) : null,
          tenantId,
        },
      });
    }

    const newQuantity = stock.quantity + adjustment;
    if (newQuantity < 0) {
      throw new BadRequestException('Adjustment would result in negative stock');
    }

    // Update stock
    await this.prisma.stock.update({
      where: { id: stock.id },
      data: { quantity: newQuantity },
    });

    // Log movement
    await this.prisma.stockMovement.create({
      data: {
        productId,
        warehouseId,
        movementType: 'ADJUSTMENT',
        quantity: adjustment,
        balanceBefore: stock.quantity,
        balanceAfter: newQuantity,
        notes: reason,
        tenantId,
        createdById: userId,
      },
    });

    return this.prisma.stock.findUnique({
      where: { id: stock.id },
      include: {
        product: true,
        warehouse: true,
      },
    });
  }

  async transfer(tenantId: string, dto: TransferStockDto, userId?: string) {
    const { productId, fromWarehouseId, toWarehouseId, quantity, batchNo } = dto;

    // Check source stock
    const sourceStock = await this.prisma.stock.findFirst({
      where: {
        productId,
        warehouseId: fromWarehouseId,
        batchNo: batchNo || null,
      },
    });

    if (!sourceStock || sourceStock.quantity < quantity) {
      throw new BadRequestException('Insufficient stock for transfer');
    }

    // Deduct from source
    await this.prisma.stock.update({
      where: { id: sourceStock.id },
      data: { quantity: sourceStock.quantity - quantity },
    });

    // Log source movement
    await this.prisma.stockMovement.create({
      data: {
        productId,
        warehouseId: fromWarehouseId,
        movementType: 'TRANSFER_OUT',
        quantity: -quantity,
        balanceBefore: sourceStock.quantity,
        balanceAfter: sourceStock.quantity - quantity,
        referenceType: 'Transfer',
        tenantId,
        createdById: userId,
      },
    });

    // Add to destination
    let destStock = await this.prisma.stock.findFirst({
      where: {
        productId,
        warehouseId: toWarehouseId,
        batchNo: batchNo || null,
      },
    });

    if (destStock) {
      await this.prisma.stock.update({
        where: { id: destStock.id },
        data: { quantity: destStock.quantity + quantity },
      });
    } else {
      destStock = await this.prisma.stock.create({
        data: {
          productId,
          warehouseId: toWarehouseId,
          quantity,
          batchNo,
          tenantId,
        },
      });
    }

    // Log destination movement
    await this.prisma.stockMovement.create({
      data: {
        productId,
        warehouseId: toWarehouseId,
        movementType: 'TRANSFER_IN',
        quantity,
        balanceBefore: destStock.quantity - quantity,
        balanceAfter: destStock.quantity,
        referenceType: 'Transfer',
        tenantId,
        createdById: userId,
      },
    });

    return {
      source: await this.prisma.stock.findUnique({
        where: { id: sourceStock.id },
        include: { warehouse: true },
      }),
      destination: await this.prisma.stock.findUnique({
        where: { id: destStock.id },
        include: { warehouse: true },
      }),
    };
  }

  async getMovements(tenantId: string, query: StockMovementQueryDto) {
    const where: Prisma.StockMovementWhereInput = {
      tenantId,
    };

    if (query.productId) {
      where.productId = query.productId;
    }

    if (query.warehouseId) {
      where.warehouseId = query.warehouseId;
    }

    if (query.movementType) {
      where.movementType = query.movementType as any;
    }

    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) {
        where.createdAt.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.createdAt.lte = new Date(query.endDate);
      }
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where,
        include: {
          product: true,
          warehouse: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.stockMovement.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Warehouse methods
  async findAllWarehouses(tenantId: string) {
    return this.prisma.warehouse.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });
  }

  async createWarehouse(tenantId: string, dto: CreateWarehouseDto) {
    // Check if this is the first warehouse (make it default)
    const count = await this.prisma.warehouse.count({
      where: { tenantId },
    });

    return this.prisma.warehouse.create({
      data: {
        ...dto,
        tenantId,
        isDefault: count === 0,
      },
    });
  }

  async updateWarehouse(tenantId: string, id: string, dto: UpdateWarehouseDto) {
    const warehouse = await this.prisma.warehouse.findFirst({
      where: { id, tenantId },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return this.prisma.warehouse.update({
      where: { id },
      data: dto,
    });
  }

  async deleteWarehouse(tenantId: string, id: string) {
    const warehouse = await this.prisma.warehouse.findFirst({
      where: { id, tenantId },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    if (warehouse.isDefault) {
      throw new BadRequestException('Cannot delete the default warehouse');
    }

    // Check for existing stock
    const stockCount = await this.prisma.stock.count({
      where: { warehouseId: id },
    });

    if (stockCount > 0) {
      throw new BadRequestException('Cannot delete warehouse with existing stock');
    }

    await this.prisma.warehouse.delete({
      where: { id },
    });

    return { success: true };
  }
}
