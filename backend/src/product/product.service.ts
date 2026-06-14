import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto, ProductQueryDto } from './dto/product.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        sku: dto.sku,
        barcode: dto.barcode,
        nameZh: dto.nameZh,
        nameEn: dto.nameEn,
        nameAr: dto.nameAr,
        description: dto.description,
        unit: dto.unit,
        costPrice: dto.costPrice,
        sellPrice: dto.sellPrice,
        currency: dto.currency || 'AED',
        imageUrl: dto.imageUrl,
        categoryId: dto.categoryId,
        minStock: dto.minStock || 0,
        tenantId,
      },
      include: {
        category: true,
      },
    });
  }

  async findAll(tenantId: string, query: ProductQueryDto) {
    const where: Prisma.ProductWhereInput = {
      tenantId,
    };

    if (query.search) {
      where.OR = [
        { nameZh: { contains: query.search, mode: 'insensitive' } },
        { nameEn: { contains: query.search, mode: 'insensitive' } },
        { sku: { contains: query.search, mode: 'insensitive' } },
        { barcode: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.currency) {
      where.currency = query.currency;
    }

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: true,
          stocks: {
            select: {
              warehouseId: true,
              quantity: true,
              warehouse: { select: { name: true } },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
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
    const product = await this.prisma.product.findFirst({
      where: {
        id,
        tenantId,
      },
      include: {
        category: true,
        stocks: {
          include: {
            warehouse: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async update(tenantId: string, id: string, dto: UpdateProductDto) {
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.product.update({
      where: { id },
      data: dto,
      include: {
        category: true,
      },
    });
  }

  async remove(tenantId: string, id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.prisma.product.delete({
      where: { id },
    });

    return { success: true };
  }

  // Category methods
  async createCategory(tenantId: string, dto: { name: string; nameAr?: string; parentId?: string }) {
    return this.prisma.category.create({
      data: {
        name: dto.name,
        nameAr: dto.nameAr,
        parentId: dto.parentId,
        tenantId,
      },
    });
  }

  async findAllCategories(tenantId: string) {
    return this.prisma.category.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      include: {
        parent: true,
        children: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async updateCategory(tenantId: string, id: string, dto: { name?: string; nameAr?: string }) {
    const category = await this.prisma.category.findFirst({
      where: { id, tenantId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return this.prisma.category.update({
      where: { id },
      data: dto,
    });
  }

  async deleteCategory(tenantId: string, id: string) {
    const category = await this.prisma.category.findFirst({
      where: { id, tenantId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Check if category has products
    const productCount = await this.prisma.product.count({
      where: { categoryId: id },
    });

    if (productCount > 0) {
      throw new Error('Cannot delete category with existing products');
    }

    await this.prisma.category.delete({
      where: { id },
    });

    return { success: true };
  }
}
