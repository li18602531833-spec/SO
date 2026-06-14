import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SalesReportQueryDto, PurchaseReportQueryDto, InventoryReportQueryDto, ProfitReportQueryDto } from './dto/report.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ReportService {
  constructor(private prisma: PrismaService) {}

  async getSalesSummary(tenantId: string, query: SalesReportQueryDto) {
    const startDate = query.startDate ? new Date(query.startDate) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const endDate = query.endDate ? new Date(query.endDate) : new Date();

    const orders = await this.prisma.salesOrder.findMany({
      where: {
        tenantId,
        orderDate: {
          gte: startDate,
          lte: endDate,
        },
        status: { not: 'CANCELLED' },
      },
      include: {
        customer: true,
        items: {
          include: { product: true },
        },
      },
      orderBy: { orderDate: 'desc' },
    });

    // Calculate totals
    const totalSales = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const totalVat = orders.reduce((sum, o) => sum + Number(o.vatAmount), 0);
    const totalSubtotal = orders.reduce((sum, o) => sum + Number(o.subtotal), 0);
    const orderCount = orders.length;
    const avgOrderValue = orderCount > 0 ? totalSales / orderCount : 0;

    // Group by date
    const byDate = this.groupByDate(orders, query.groupBy || 'day');

    // Group by customer
    const byCustomer: Record<string, any> = {};
    for (const order of orders) {
      const key = order.customerId;
      if (!byCustomer[key]) {
        byCustomer[key] = {
          customerId: order.customerId,
          customerName: order.customer.name,
          orderCount: 0,
          totalAmount: 0,
          vatAmount: 0,
        };
      }
      byCustomer[key].orderCount++;
      byCustomer[key].totalAmount += Number(order.totalAmount);
      byCustomer[key].vatAmount += Number(order.vatAmount);
    }

    // Group by product
    const byProduct: Record<string, any> = {};
    for (const order of orders) {
      for (const item of order.items) {
        const key = item.productId;
        if (!byProduct[key]) {
          byProduct[key] = {
            productId: item.productId,
            productName: item.product.nameZh,
            sku: item.product.sku,
            quantity: 0,
            amount: 0,
          };
        }
        byProduct[key].quantity += item.quantity;
        byProduct[key].amount += Number(item.amount);
      }
    }

    return {
      summary: {
        totalSales,
        totalVat,
        totalSubtotal,
        orderCount,
        avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      },
      byDate,
      byCustomer: Object.values(byCustomer).sort((a, b) => b.totalAmount - a.totalAmount),
      byProduct: Object.values(byProduct).sort((a, b) => b.amount - a.amount).slice(0, 20),
      period: {
        startDate,
        endDate,
      },
    };
  }

  async getPurchaseSummary(tenantId: string, query: PurchaseReportQueryDto) {
    const startDate = query.startDate ? new Date(query.startDate) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const endDate = query.endDate ? new Date(query.endDate) : new Date();

    const orders = await this.prisma.purchaseOrder.findMany({
      where: {
        tenantId,
        orderDate: {
          gte: startDate,
          lte: endDate,
        },
        status: { not: 'CANCELLED' },
      },
      include: {
        supplier: true,
        items: {
          include: { product: true },
        },
      },
      orderBy: { orderDate: 'desc' },
    });

    // Calculate totals
    const totalPurchase = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const totalCny = orders.reduce((sum, o) => sum + Number(o.subtotalCny || 0), 0);
    const totalAed = orders.reduce((sum, o) => sum + Number(o.subtotalAed || 0), 0);
    const orderCount = orders.length;
    const avgOrderValue = orderCount > 0 ? totalPurchase / orderCount : 0;

    // Group by date
    const byDate = this.groupByPurchaseDate(orders, query.groupBy || 'day');

    // Group by supplier
    const bySupplier: Record<string, any> = {};
    for (const order of orders) {
      const key = order.supplierId;
      if (!bySupplier[key]) {
        bySupplier[key] = {
          supplierId: order.supplierId,
          supplierName: order.supplier.name,
          orderCount: 0,
          totalAmount: 0,
        };
      }
      bySupplier[key].orderCount++;
      bySupplier[key].totalAmount += Number(order.totalAmount);
    }

    // Group by product
    const byProduct: Record<string, any> = {};
    for (const order of orders) {
      for (const item of order.items) {
        const key = item.productId;
        if (!byProduct[key]) {
          byProduct[key] = {
            productId: item.productId,
            productName: item.product.nameZh,
            sku: item.product.sku,
            quantity: 0,
            amount: 0,
          };
        }
        byProduct[key].quantity += item.quantity;
        byProduct[key].amount += Number(item.amount);
      }
    }

    return {
      summary: {
        totalPurchase,
        totalCny,
        totalAed,
        orderCount,
        avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      },
      byDate,
      bySupplier: Object.values(bySupplier).sort((a, b) => b.totalAmount - a.totalAmount),
      byProduct: Object.values(byProduct).sort((a, b) => b.amount - a.amount).slice(0, 20),
      period: {
        startDate,
        endDate,
      },
    };
  }

  async getProfitAnalysis(tenantId: string, query: ProfitReportQueryDto) {
    const startDate = query.startDate ? new Date(query.startDate) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const endDate = query.endDate ? new Date(query.endDate) : new Date();

    // Get sales and purchases for the period
    const salesOrders = await this.prisma.salesOrder.findMany({
      where: {
        tenantId,
        orderDate: { gte: startDate, lte: endDate },
        status: { not: 'CANCELLED' },
      },
      include: {
        items: { include: { product: true } },
      },
    });

    const purchaseOrders = await this.prisma.purchaseOrder.findMany({
      where: {
        tenantId,
        orderDate: { gte: startDate, lte: endDate },
        status: { not: 'CANCELLED' },
      },
      include: {
        items: { include: { product: true } },
      },
    });

    // Calculate profit by product
    const productProfit: Record<string, any> = {};
    
    for (const order of salesOrders) {
      for (const item of order.items) {
        const productId = item.productId;
        if (!productProfit[productId]) {
          productProfit[productId] = {
            productId,
            productName: item.product.nameZh,
            sku: item.product.sku,
            salesQty: 0,
            salesAmount: 0,
            purchaseQty: 0,
            purchaseAmount: 0,
            grossProfit: 0,
            profitMargin: 0,
          };
        }
        productProfit[productId].salesQty += item.quantity;
        productProfit[productId].salesAmount += Number(item.amount);
      }
    }

    // Get purchase costs (simplified - using current cost price)
    for (const order of purchaseOrders) {
      for (const item of order.items) {
        const productId = item.productId;
        if (!productProfit[productId]) {
          productProfit[productId] = {
            productId,
            productName: item.product.nameZh,
            sku: item.product.sku,
            salesQty: 0,
            salesAmount: 0,
            purchaseQty: 0,
            purchaseAmount: 0,
            grossProfit: 0,
            profitMargin: 0,
          };
        }
        productProfit[productId].purchaseQty += item.quantity;
        productProfit[productId].purchaseAmount += Number(item.amount);
      }
    }

    // Calculate gross profit and margin
    for (const product of Object.values(productProfit) as any[]) {
      // For products with only sales, estimate cost from current cost price
      if (product.purchaseAmount === 0 && product.salesQty > 0) {
        const productData = await this.prisma.product.findUnique({
          where: { id: product.productId },
        });
        if (productData) {
          product.purchaseAmount = Number(productData.costPrice) * product.salesQty;
        }
      }
      product.grossProfit = product.salesAmount - product.purchaseAmount;
      product.profitMargin = product.salesAmount > 0 
        ? Math.round((product.grossProfit / product.salesAmount) * 10000) / 100 
        : 0;
    }

    // Totals
    const totalSales = salesOrders.reduce((sum, o) => sum + Number(o.subtotal), 0);
    const totalPurchase = purchaseOrders.reduce((sum, o) => sum + Number(o.subtotalCny || o.totalAmount), 0);
    const totalVat = salesOrders.reduce((sum, o) => sum + Number(o.vatAmount), 0);
    const grossProfit = Object.values(productProfit).reduce((sum: number, p: any) => sum + p.grossProfit, 0);
    const profitMargin = totalSales > 0 ? Math.round((grossProfit / totalSales) * 10000) / 100 : 0;

    return {
      summary: {
        totalSales,
        totalPurchase,
        totalVat,
        grossProfit: Math.round(grossProfit * 100) / 100,
        profitMargin,
      },
      byProduct: Object.values(productProfit)
        .filter((p: any) => p.salesQty > 0)
        .sort((a: any, b: any) => b.grossProfit - a.grossProfit)
        .slice(0, 50),
      period: { startDate, endDate },
    };
  }

  async getInventoryReport(tenantId: string, query: InventoryReportQueryDto) {
    const where: Prisma.StockWhereInput = {
      tenantId,
    };

    if (query.warehouseId) {
      where.warehouseId = query.warehouseId;
    }

    const stocks = await this.prisma.stock.findMany({
      where,
      include: {
        product: true,
        warehouse: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Group by warehouse
    const byWarehouse: Record<string, any> = {};
    let totalValue = 0;

    for (const stock of stocks) {
      if (!byWarehouse[stock.warehouseId]) {
        byWarehouse[stock.warehouseId] = {
          warehouseId: stock.warehouseId,
          warehouseName: stock.warehouse.name,
          itemCount: 0,
          totalQuantity: 0,
          totalValue: 0,
        };
      }
      const itemValue = Number(stock.costPrice || stock.product.costPrice) * stock.quantity;
      byWarehouse[stock.warehouseId].itemCount++;
      byWarehouse[stock.warehouseId].totalQuantity += stock.quantity;
      byWarehouse[stock.warehouseId].totalValue += itemValue;
      totalValue += itemValue;
    }

    // Low stock items
    const products = await this.prisma.product.findMany({
      where: { tenantId, isActive: true, minStock: { gt: 0 } },
      include: { stocks: true },
    });

    const lowStockItems = [];
    for (const product of products) {
      const totalQty = product.stocks.reduce((sum, s) => sum + s.quantity, 0);
      if (totalQty < product.minStock) {
        lowStockItems.push({
          productId: product.id,
          sku: product.sku,
          nameZh: product.nameZh,
          nameEn: product.nameEn,
          currentStock: totalQty,
          minStock: product.minStock,
          deficit: product.minStock - totalQty,
        });
      }
    }

    // All inventory items with value
    const inventoryItems = stocks.map((stock) => ({
      productId: stock.productId,
      sku: stock.product.sku,
      nameZh: stock.product.nameZh,
      nameEn: stock.product.nameEn,
      warehouseId: stock.warehouseId,
      warehouseName: stock.warehouse.name,
      quantity: stock.quantity,
      costPrice: Number(stock.costPrice || stock.product.costPrice),
      value: Number(stock.costPrice || stock.product.costPrice) * stock.quantity,
      batchNo: stock.batchNo,
      expiryDate: stock.expiryDate,
    }));

    return {
      summary: {
        totalItems: stocks.length,
        totalQuantity: stocks.reduce((sum, s) => sum + s.quantity, 0),
        totalValue: Math.round(totalValue * 100) / 100,
        lowStockCount: lowStockItems.length,
      },
      byWarehouse: Object.values(byWarehouse),
      lowStockItems: lowStockItems.sort((a, b) => a.deficit - b.deficit),
      inventoryItems: inventoryItems.sort((a, b) => b.value - a.value),
    };
  }

  private groupByDate(orders: any[], groupBy: string) {
    const grouped: Record<string, any> = {};

    for (const order of orders) {
      let key: string;
      const date = new Date(order.orderDate);

      switch (groupBy) {
        case 'day':
          key = date.toISOString().split('T')[0];
          break;
        case 'week':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toISOString().split('T')[0];
          break;
        case 'month':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        default:
          key = date.toISOString().split('T')[0];
      }

      if (!grouped[key]) {
        grouped[key] = {
          period: key,
          orderCount: 0,
          totalAmount: 0,
          vatAmount: 0,
        };
      }
      grouped[key].orderCount++;
      grouped[key].totalAmount += Number(order.totalAmount);
      grouped[key].vatAmount += Number(order.vatAmount);
    }

    return Object.values(grouped).sort((a: any, b: any) => a.period.localeCompare(b.period));
  }

  private groupByPurchaseDate(orders: any[], groupBy: string) {
    const grouped: Record<string, any> = {};

    for (const order of orders) {
      let key: string;
      const date = new Date(order.orderDate);

      switch (groupBy) {
        case 'day':
          key = date.toISOString().split('T')[0];
          break;
        case 'week':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toISOString().split('T')[0];
          break;
        case 'month':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        default:
          key = date.toISOString().split('T')[0];
      }

      if (!grouped[key]) {
        grouped[key] = {
          period: key,
          orderCount: 0,
          totalAmount: 0,
          subtotalCny: 0,
          subtotalAed: 0,
        };
      }
      grouped[key].orderCount++;
      grouped[key].totalAmount += Number(order.totalAmount);
      grouped[key].subtotalCny += Number(order.subtotalCny || 0);
      grouped[key].subtotalAed += Number(order.subtotalAed || 0);
    }

    return Object.values(grouped).sort((a: any, b: any) => a.period.localeCompare(b.period));
  }
}
