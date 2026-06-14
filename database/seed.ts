import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...\n');

  // ============================================
  // 1. Create Demo Tenant
  // ============================================
  const tenant = await prisma.tenant.create({
    data: {
      id: 'tenant-demo-001',
      name: 'BazaarFlow Demo Company',
      plan: 'PROFESSIONAL',
      currency: 'AED',
      address: 'Dubai Silicon Oasis, DDP Building A',
      phone: '+971-4-123-4567',
      email: 'info@bazaarflow.com',
      isActive: true,
    },
  });
  console.log(`✅ Created tenant: ${tenant.name}`);

  // ============================================
  // 2. Create Admin User
  // ============================================
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      id: 'user-admin-001',
      email: 'admin@bazaarflow.com',
      password: hashedPassword,
      name: 'System Admin',
      role: 'ADMIN',
      language: 'zh',
      tenantId: tenant.id,
      isActive: true,
    },
  });
  console.log(`✅ Created admin user: ${admin.email}`);

  // Create a staff user for testing
  const staffPassword = await bcrypt.hash('staff123', 10);
  const staff = await prisma.user.create({
    data: {
      id: 'user-staff-001',
      email: 'staff@bazaarflow.com',
      password: staffPassword,
      name: '张小明',
      role: 'STAFF',
      language: 'zh',
      tenantId: tenant.id,
      isActive: true,
    },
  });
  console.log(`✅ Created staff user: ${staff.email}`);

  // ============================================
  // 3. Create Default Warehouse
  // ============================================
  const warehouse = await prisma.warehouse.create({
    data: {
      id: 'warehouse-default-001',
      name: 'Dubai Main Warehouse',
      nameAr: 'المستودع الرئيسي دبي',
      address: 'Dubai Investment Park, Warehouse Zone 1',
      city: 'Dubai',
      country: 'UAE',
      isDefault: true,
      isActive: true,
      tenantId: tenant.id,
    },
  });
  console.log(`✅ Created warehouse: ${warehouse.name}`);

  // Second warehouse
  const warehouse2 = await prisma.warehouse.create({
    data: {
      id: 'warehouse-sharjah-001',
      name: 'Sharjah Storage',
      nameAr: 'مخزن الشارقة',
      address: 'Sharjah Industrial Area 5',
      city: 'Sharjah',
      country: 'UAE',
      isDefault: false,
      isActive: true,
      tenantId: tenant.id,
    },
  });
  console.log(`✅ Created warehouse: ${warehouse2.name}`);

  // ============================================
  // 4. Create Categories
  // ============================================
  const categoryElectronics = await prisma.category.create({
    data: {
      id: 'cat-electronics-001',
      name: 'Electronics',
      nameAr: 'إلكترونيات',
      tenantId: tenant.id,
    },
  });

  const categoryAccessories = await prisma.category.create({
    data: {
      id: 'cat-accessories-001',
      name: 'Accessories',
      nameAr: 'إكسسوارات',
      parentId: categoryElectronics.id,
      tenantId: tenant.id,
    },
  });

  const categoryHousehold = await prisma.category.create({
    data: {
      id: 'cat-household-001',
      name: 'Household Items',
      nameAr: 'مواد منزلية',
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created categories: Electronics, Accessories, Household Items`);

  // ============================================
  // 5. Create Sample Products
  // ============================================
  const products = await Promise.all([
    prisma.product.create({
      data: {
        id: 'prod-001',
        sku: 'ELEC-001',
        barcode: '6281001000011',
        nameZh: '蓝牙耳机 Pro',
        nameEn: 'Bluetooth Earphone Pro',
        nameAr: 'سماعات بلوتوث برو',
        description: 'High quality Bluetooth earphone with noise cancellation',
        unit: 'PCS',
        costPrice: 35.00,
        sellPrice: 89.00,
        currency: 'AED',
        minStock: 50,
        maxStock: 500,
        categoryId: categoryAccessories.id,
        tenantId: tenant.id,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-002',
        sku: 'ELEC-002',
        barcode: '6281001000028',
        nameZh: '手机壳 透明',
        nameEn: 'Phone Case Clear',
        nameAr: 'غطاء هاتف شفاف',
        unit: 'PCS',
        costPrice: 5.00,
        sellPrice: 19.00,
        currency: 'AED',
        minStock: 100,
        maxStock: 1000,
        categoryId: categoryAccessories.id,
        tenantId: tenant.id,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-003',
        sku: 'ELEC-003',
        barcode: '6281001000035',
        nameZh: 'USB-C 充电线 1.5m',
        nameEn: 'USB-C Charging Cable 1.5m',
        nameAr: 'كابل شحن USB-C 1.5م',
        unit: 'PCS',
        costPrice: 8.00,
        sellPrice: 25.00,
        currency: 'AED',
        minStock: 200,
        categoryId: categoryAccessories.id,
        tenantId: tenant.id,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-004',
        sku: 'HOME-001',
        barcode: '6281001000042',
        nameZh: '保温杯 500ml',
        nameEn: 'Thermal Flask 500ml',
        nameAr: 'ترمس 500مل',
        unit: 'PCS',
        costPrice: 22.00,
        sellPrice: 55.00,
        currency: 'AED',
        minStock: 30,
        categoryId: categoryHousehold.id,
        tenantId: tenant.id,
      },
    }),
    prisma.product.create({
      data: {
        id: 'prod-005',
        sku: 'HOME-002',
        barcode: '6281001000059',
        nameZh: 'LED台灯 折叠式',
        nameEn: 'LED Desk Lamp Foldable',
        nameAr: 'مصباح مكتبي LED قابل للطي',
        unit: 'PCS',
        costPrice: 45.00,
        sellPrice: 119.00,
        currency: 'AED',
        minStock: 20,
        maxStock: 200,
        categoryId: categoryHousehold.id,
        tenantId: tenant.id,
      },
    }),
  ]);
  console.log(`✅ Created ${products.length} sample products`);

  // ============================================
  // 6. Create Initial Stock
  // ============================================
  const stocks = await Promise.all([
    prisma.stock.create({
      data: {
        productId: 'prod-001',
        warehouseId: warehouse.id,
        quantity: 200,
        reservedQty: 0,
        batchNo: 'BATCH-2024-001',
        costPrice: 35.00,
        tenantId: tenant.id,
      },
    }),
    prisma.stock.create({
      data: {
        productId: 'prod-002',
        warehouseId: warehouse.id,
        quantity: 500,
        reservedQty: 0,
        batchNo: 'BATCH-2024-002',
        costPrice: 5.00,
        tenantId: tenant.id,
      },
    }),
    prisma.stock.create({
      data: {
        productId: 'prod-003',
        warehouseId: warehouse.id,
        quantity: 300,
        reservedQty: 0,
        batchNo: 'BATCH-2024-003',
        costPrice: 8.00,
        tenantId: tenant.id,
      },
    }),
    prisma.stock.create({
      data: {
        productId: 'prod-004',
        warehouseId: warehouse.id,
        quantity: 80,
        reservedQty: 0,
        batchNo: 'BATCH-2024-004',
        costPrice: 22.00,
        tenantId: tenant.id,
      },
    }),
    prisma.stock.create({
      data: {
        productId: 'prod-005',
        warehouseId: warehouse.id,
        quantity: 50,
        reservedQty: 0,
        batchNo: 'BATCH-2024-005',
        costPrice: 45.00,
        tenantId: tenant.id,
      },
    }),
  ]);
  console.log(`✅ Created ${stocks.length} stock records`);

  // ============================================
  // 7. Create Sample Suppliers
  // ============================================
  const suppliers = await Promise.all([
    prisma.supplier.create({
      data: {
        id: 'supplier-001',
        name: '深圳华强电子有限公司',
        nameAr: 'شنتشن هواكيانغ للإلكترونيات',
        contactName: '李经理',
        phone: '+86-755-8888-9999',
        mobile: '+86-138-0000-1111',
        email: 'li@szhuaqiang.com',
        city: 'Shenzhen',
        country: 'China',
        preferredCurrency: 'CNY',
        taxNumber: '91440300MA5XXXXX',
        isActive: true,
        tenantId: tenant.id,
      },
    }),
    prisma.supplier.create({
      data: {
        id: 'supplier-002',
        name: '义乌小商品批发中心',
        nameAr: 'مركز ييوو للجملة',
        contactName: '王经理',
        phone: '+86-579-5555-6666',
        mobile: '+86-139-0000-2222',
        email: 'wang@yiwu-wholesale.com',
        city: 'Yiwu',
        country: 'China',
        preferredCurrency: 'CNY',
        isActive: true,
        tenantId: tenant.id,
      },
    }),
  ]);
  console.log(`✅ Created ${suppliers.length} sample suppliers`);

  // ============================================
  // 8. Create Sample Customers
  // ============================================
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        id: 'customer-001',
        name: 'Al Fahim Trading LLC',
        nameAr: 'الفهيم للتجارة ذ.م.م',
        contactName: 'Ahmed Al Fahim',
        phone: '+971-2-555-0001',
        mobile: '+971-50-111-2222',
        email: 'ahmed@alfahim.ae',
        address: 'Abu Dhabi Mall, Tower 2, Office 301',
        city: 'Abu Dhabi',
        country: 'UAE',
        customerType: 'WHOLESALE',
        currency: 'AED',
        creditLimit: 500000.00,
        vatNumber: '300000000000003',
        vatType: 'UAE_5',
        isActive: true,
        tenantId: tenant.id,
      },
    }),
    prisma.customer.create({
      data: {
        id: 'customer-002',
        name: '沙特国际贸易公司',
        nameAr: 'شركة التجارة الدولية السعودية',
        contactName: 'محمد السعيد',
        phone: '+966-11-234-5678',
        mobile: '+966-55-333-4444',
        email: 'msaeed@sauditrade.sa',
        address: 'King Fahd Road, Riyadh Business Center',
        city: 'Riyadh',
        country: 'Saudi Arabia',
        customerType: 'VIP',
        currency: 'AED',
        creditLimit: 1000000.00,
        vatNumber: '300000000000004',
        vatType: 'SA_15',
        isActive: true,
        tenantId: tenant.id,
      },
    }),
  ]);
  console.log(`✅ Created ${customers.length} sample customers`);

  // ============================================
  // 9. Create Exchange Rate
  // ============================================
  const exchangeRate = await prisma.exchangeRate.create({
    data: {
      id: 'rate-001',
      fromCurrency: 'CNY',
      toCurrency: 'AED',
      rate: 0.5075,
      source: 'MANUAL',
      date: new Date(),
      isActive: true,
    },
  });
  console.log(`✅ Created exchange rate: 1 CNY = ${exchangeRate.rate} AED`);

  // ============================================
  // Done!
  // ============================================
  console.log('\n🎉 Seeding completed successfully!');
  console.log('\n📋 Login Credentials:');
  console.log('   Admin: admin@bazaarflow.com / admin123');
  console.log('   Staff: staff@bazaarflow.com / staff123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
