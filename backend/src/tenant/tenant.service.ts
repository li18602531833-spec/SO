import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTenantDto } from './dto/tenant.dto';

@Injectable()
export class TenantService {
  constructor(private prisma: PrismaService) {}

  async findOne(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        _count: {
          select: {
            users: true,
            products: true,
            salesOrders: true,
            purchaseOrders: true,
            invoices: true,
          },
        },
      },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async update(tenantId: string, dto: UpdateTenantDto) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: dto,
    });
  }

  async getStatistics(tenantId: string) {
    const [
      userCount,
      productCount,
      supplierCount,
      customerCount,
      warehouseCount,
      salesOrderCount,
      purchaseOrderCount,
      pendingSales,
      pendingPurchase,
      lowStockCount,
    ] = await Promise.all([
      this.prisma.user.count({ where: { tenantId } }),
      this.prisma.product.count({ where: { tenantId, isActive: true } }),
      this.prisma.supplier.count({ where: { tenantId, isActive: true } }),
      this.prisma.customer.count({ where: { tenantId, isActive: true } }),
      this.prisma.warehouse.count({ where: { tenantId, isActive: true } }),
      this.prisma.salesOrder.count({ where: { tenantId } }),
      this.prisma.purchaseOrder.count({ where: { tenantId } }),
      this.prisma.salesOrder.count({ where: { tenantId, status: { in: ['CONFIRMED', 'SHIPPED'] } } }),
      this.prisma.purchaseOrder.count({ where: { tenantId, status: { in: ['CONFIRMED', 'PARTIAL'] } } }),
      this.prisma.product.count({
        where: {
          tenantId,
          isActive: true,
          minStock: { gt: 0 },
        },
      }),
    ]);

    // Get products with low stock
    const products = await this.prisma.product.findMany({
      where: {
        tenantId,
        isActive: true,
        minStock: { gt: 0 },
      },
      include: {
        stocks: true,
      },
    });

    let actualLowStockCount = 0;
    for (const product of products) {
      const totalQty = product.stocks.reduce((sum, s) => sum + s.quantity, 0);
      if (totalQty < product.minStock) {
        actualLowStockCount++;
      }
    }

    return {
      userCount,
      productCount,
      supplierCount,
      customerCount,
      warehouseCount,
      salesOrderCount,
      purchaseOrderCount,
      pendingSales,
      pendingPurchase,
      lowStockCount: actualLowStockCount,
    };
  }
}
