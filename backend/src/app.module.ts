import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProductModule } from './product/product.module';
import { PurchaseModule } from './purchase/purchase.module';
import { SalesModule } from './sales/sales.module';
import { StockModule } from './stock/stock.module';
import { InvoiceModule } from './invoice/invoice.module';
import { TenantModule } from './tenant/tenant.module';
import { UserModule } from './user/user.module';
import { ReportModule } from './report/report.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    ProductModule,
    PurchaseModule,
    SalesModule,
    StockModule,
    InvoiceModule,
    TenantModule,
    UserModule,
    ReportModule,
  ],
})
export class AppModule {}
