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
import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto, ProductQueryDto, CreateCategoryDto, UpdateCategoryDto } from './dto/product.dto';
import { CurrentUser } from '../common/decorators';

@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  // Product endpoints
  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateProductDto) {
    return this.productService.create(tenantId, dto);
  }

  @Get('products')
  async findAll(@CurrentUser('tenantId') tenantId: string, @Query() query: ProductQueryDto) {
    return this.productService.findAll(tenantId, query);
  }

  @Get('products/:id')
  async findOne(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.productService.findOne(tenantId, id);
  }

  @Put('products/:id')
  async update(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productService.update(tenantId, id, dto);
  }

  @Delete('products/:id')
  async remove(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.productService.remove(tenantId, id);
  }

  // Category endpoints
  @Post('categories')
  @HttpCode(HttpStatus.CREATED)
  async createCategory(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateCategoryDto) {
    return this.productService.createCategory(tenantId, dto);
  }

  @Get('categories')
  async findAllCategories(@CurrentUser('tenantId') tenantId: string) {
    return this.productService.findAllCategories(tenantId);
  }

  @Put('categories/:id')
  async updateCategory(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.productService.updateCategory(tenantId, id, dto);
  }

  @Delete('categories/:id')
  async deleteCategory(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.productService.deleteCategory(tenantId, id);
  }
}
