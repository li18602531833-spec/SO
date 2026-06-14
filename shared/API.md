# BazaarFlow REST API Documentation

> Middle East Multi-language ERP System API Reference
> Version: 1.0.0

## Table of Contents

1. [Authentication](#authentication)
2. [Products](#products)
3. [Purchase Orders](#purchase-orders)
4. [Sales Orders](#sales-orders)
5. [Inventory/Stock](#inventorystock)
6. [Invoices](#invoices)
7. [Customers](#customers)
8. [Suppliers](#suppliers)
9. [Warehouses](#warehouses)
10. [Exchange Rates](#exchange-rates)
11. [Reports](#reports)

---

## Base URL

```
Production: https://api.bazaarflow.com/v1
Staging: https://api-staging.bazaarflow.com/v1
Development: http://localhost:3000/api/v1
```

## Authentication

All endpoints (except auth endpoints) require Bearer token authentication.

### Headers

```
Authorization: Bearer {access_token}
X-Timezone: Asia/Dubai
X-Locale: en
X-Currency: AED
```

---

## 1. Authentication

### POST /auth/login

Login to the system.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "deviceId": "device-uuid",
  "deviceName": "Chrome Browser"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 3600,
    "tokenType": "Bearer",
    "user": {
      "id": "usr_123456",
      "email": "user@example.com",
      "firstName": "Ahmed",
      "lastName": "Al-Maktoum",
      "locale": "en",
      "role": "company_admin",
      "companyId": "cmp_789",
      "permissions": [
        { "resource": "products", "actions": ["create", "read", "update", "delete"] }
      ]
    }
  },
  "timestamp": "2024-01-15T10:30:00Z",
  "requestId": "req_abc123"
}
```

**Error Responses:**

- `401 Unauthorized` - Invalid credentials
- `403 Forbidden` - Account disabled
- `429 Too Many Requests` - Rate limit exceeded

---

### POST /auth/register

Register a new user.

**Request Body:**

```json
{
  "email": "newuser@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "firstName": "John",
  "lastName": "Smith",
  "phone": "+971501234567",
  "locale": "en",
  "companyName": "ABC Trading LLC",
  "vatNumber": "123456789000001"
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "userId": "usr_new123",
    "companyId": "cmp_new456",
    "email": "newuser@example.com"
  }
}
```

**Error Responses:**

- `400 Bad Request` - Validation errors
- `409 Conflict` - Email already exists

---

### POST /auth/refresh

Refresh access token.

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 3600
  }
}
```

---

### POST /auth/logout

Logout and invalidate tokens.

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 2. Products

### GET /products

Get paginated list of products.

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page (max 100) |
| search | string | - | Search in name, SKU, barcode |
| categoryId | string | - | Filter by category |
| isActive | boolean | - | Filter by active status |
| trackInventory | boolean | - | Filter by inventory tracking |
| sortBy | string | createdAt | Sort field |
| sortOrder | asc/desc | desc | Sort direction |

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "prd_123",
        "sku": "LAPTOP-001",
        "name": "MacBook Pro 14",
        "nameAr": "ماك بوك برو 14",
        "category": {
          "id": "cat_electronics",
          "name": "Electronics",
          "nameAr": "إلكترونيات"
        },
        "unit": "piece",
        "costPrice": { "amount": 8000, "currency": "AED" },
        "sellingPrice": { "amount": 10999, "currency": "AED" },
        "trackInventory": true,
        "isActive": true,
        "createdAt": "2024-01-10T08:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

---

### GET /products/:id

Get single product by ID.

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "prd_123",
    "sku": "LAPTOP-001",
    "name": "MacBook Pro 14",
    "nameAr": "ماك بوك برو 14",
    "description": "Apple MacBook Pro 14-inch M3 Pro",
    "descriptionAr": "أبل ماك بوك برو 14 بوصة M3 برو",
    "category": { "id": "cat_electronics", "name": "Electronics" },
    "brand": "Apple",
    "barcode": "194253291873",
    "images": [
      "https://cdn.bazaarflow.com/products/prd_123/img1.jpg",
      "https://cdn.bazaarflow.com/products/prd_123/img2.jpg"
    ],
    "unit": "piece",
    "costPrice": { "amount": 8000, "currency": "AED" },
    "sellingPrice": { "amount": 10999, "currency": "AED" },
    "wholesalePrice": { "amount": 9500, "currency": "AED" },
    "minStockLevel": 5,
    "maxStockLevel": 50,
    "weight": 1.55,
    "dimensions": { "length": 31, "width": 22, "height": 1.5, "unit": "cm" },
    "attributes": [
      { "name": "Color", "nameAr": "اللون", "value": "Space Gray", "valueAr": "رمادي فلكي" },
      { "name": "Storage", "nameAr": "التخزين", "value": "512GB" }
    ],
    "isActive": true,
    "trackInventory": true,
    "taxCode": "VAT-STD",
    "createdAt": "2024-01-10T08:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### POST /products

Create a new product.

**Request Body:**

```json
{
  "sku": "LAPTOP-002",
  "name": "MacBook Air 15",
  "nameAr": "ماك بوك اير 15",
  "description": "Apple MacBook Air 15-inch M3",
  "categoryId": "cat_electronics",
  "brand": "Apple",
  "barcode": "194253291880",
  "images": ["base64encodedimage..."],
  "unit": "piece",
  "costPrice": { "amount": 6500, "currency": "AED" },
  "sellingPrice": { "amount": 8999, "currency": "AED" },
  "minStockLevel": 5,
  "maxStockLevel": 40,
  "weight": 1.51,
  "trackInventory": true,
  "taxCode": "VAT-STD"
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": "prd_456",
    "sku": "LAPTOP-002",
    "createdAt": "2024-01-15T12:00:00Z"
  }
}
```

**Error Responses:**

- `400 Bad Request` - Validation errors
- `409 Conflict` - SKU already exists

---

### PUT /products/:id

Update a product.

**Request Body:** (all fields optional)

```json
{
  "name": "MacBook Air 15 (Updated)",
  "sellingPrice": { "amount": 8499, "currency": "AED" },
  "minStockLevel": 10
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "id": "prd_456",
    "updatedAt": "2024-01-15T14:00:00Z"
  }
}
```

---

### DELETE /products/:id

Soft delete a product.

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

### GET /products/categories

Get all product categories.

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": "cat_electronics",
      "name": "Electronics",
      "nameAr": "إلكترونيات",
      "parentId": null,
      "level": 0,
      "path": "electronics",
      "isActive": true,
      "children": [
        {
          "id": "cat_laptops",
          "name": "Laptops",
          "nameAr": "أجهزة الكمبيوتر المحمولة",
          "parentId": "cat_electronics",
          "level": 1,
          "path": "electronics/laptops"
        }
      ]
    }
  ]
}
```

---

## 3. Purchase Orders

### GET /purchase-orders

Get paginated list of purchase orders.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| status | string | Filter by status |
| supplierId | string | Filter by supplier |
| warehouseId | string | Filter by warehouse |
| startDate | string | Filter start date (ISO) |
| endDate | string | Filter end date (ISO) |
| search | string | Search order number |

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "po_789",
        "orderNumber": "PO-2024-0001",
        "supplier": {
          "id": "sup_001",
          "name": "Tech Distributors LLC",
          "nameAr": "موزعو التقنية"
        },
        "status": "received",
        "total": { "amount": 50000, "currency": "AED" },
        "expectedDeliveryDate": "2024-01-20",
        "warehouse": { "id": "wh_main", "name": "Main Warehouse" },
        "createdAt": "2024-01-15T09:00:00Z"
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 45, "totalPages": 3 }
  }
}
```

---

### GET /purchase-orders/:id

Get single purchase order with items.

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "po_789",
    "orderNumber": "PO-2024-0001",
    "supplier": {
      "id": "sup_001",
      "name": "Tech Distributors LLC",
      "vatNumber": "123456789000001"
    },
    "status": "received",
    "items": [
      {
        "id": "poi_001",
        "product": {
          "id": "prd_123",
          "sku": "LAPTOP-001",
          "name": "MacBook Pro 14"
        },
        "quantity": 5,
        "receivedQuantity": 5,
        "unitCost": { "amount": 8000, "currency": "AED" },
        "discountPercent": 10,
        "discountAmount": { "amount": 4000, "currency": "AED" },
        "subtotal": { "amount": 36000, "currency": "AED" },
        "vatAmount": { "amount": 1800, "currency": "AED" },
        "vatRate": 5,
        "total": { "amount": 37800, "currency": "AED" }
      }
    ],
    "subtotal": { "amount": 36000, "currency": "AED" },
    "discountPercent": 10,
    "discountAmount": { "amount": 4000, "currency": "AED" },
    "vatAmount": { "amount": 1800, "currency": "AED" },
    "vatRate": 5,
    "total": { "amount": 37800, "currency": "AED" },
    "exchangeRate": 1,
    "baseCurrency": "AED",
    "notes": "Rush delivery requested",
    "expectedDeliveryDate": "2024-01-20",
    "warehouse": { "id": "wh_main", "name": "Main Warehouse" },
    "createdBy": { "id": "usr_123", "firstName": "Ahmed" },
    "createdAt": "2024-01-15T09:00:00Z"
  }
}
```

---

### POST /purchase-orders

Create a new purchase order.

**Request Body:**

```json
{
  "supplierId": "sup_001",
  "warehouseId": "wh_main",
  "expectedDeliveryDate": "2024-01-25",
  "notes": "Please include warranty cards",
  "baseCurrency": "AED",
  "secondaryCurrency": "CNY",
  "vatRate": 5,
  "discountPercent": 5,
  "items": [
    {
      "productId": "prd_123",
      "quantity": 10,
      "unitCost": { "amount": 7800, "currency": "AED" },
      "secondaryUnitCost": { "amount": 14500, "currency": "CNY" },
      "discountPercent": 5,
      "vatRate": 5
    },
    {
      "productId": "prd_456",
      "quantity": 20,
      "unitCost": { "amount": 1200, "currency": "AED" },
      "vatRate": 5
    }
  ]
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Purchase order created successfully",
  "data": {
    "id": "po_790",
    "orderNumber": "PO-2024-0002",
    "total": { "amount": 102900, "currency": "AED" },
    "secondaryTotal": { "amount": 191500, "currency": "CNY" }
  }
}
```

---

### PUT /purchase-orders/:id

Update purchase order (only draft/pending status).

**Request Body:** (partial update)

```json
{
  "expectedDeliveryDate": "2024-01-30",
  "notes": "Updated delivery date",
  "items": [
    { "productId": "prd_123", "quantity": 12 }
  ]
}
```

---

### POST /purchase-orders/:id/approve

Approve a purchase order.

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Purchase order approved",
  "data": {
    "id": "po_790",
    "status": "approved",
    "approvedAt": "2024-01-16T10:00:00Z"
  }
}
```

---

### POST /purchase-orders/:id/receive

Receive goods against a purchase order.

**Request Body:**

```json
{
  "items": [
    { "itemId": "poi_001", "receivedQuantity": 10 },
    { "itemId": "poi_002", "receivedQuantity": 18 }
  ],
  "notes": "2 items backordered"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Goods received successfully",
  "data": {
    "purchaseOrderId": "po_790",
    "status": "partially_received",
    "stockMovements": [
      { "id": "sm_123", "productId": "prd_123", "quantity": 10 },
      { "id": "sm_124", "productId": "prd_456", "quantity": 18 }
    ]
  }
}
```

---

### POST /purchase-orders/:id/cancel

Cancel a purchase order.

**Request Body:**

```json
{
  "reason": "Supplier unable to fulfill order"
}
```

---

## 4. Sales Orders

### GET /sales-orders

Get paginated list of sales orders.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| status | string | Filter by status |
| customerId | string | Filter by customer |
| warehouseId | string | Filter by warehouse |
| paymentStatus | string | Filter by payment status |
| startDate | string | Filter start date |
| endDate | string | Filter end date |

---

### GET /sales-orders/:id

Get single sales order with items.

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "so_456",
    "orderNumber": "SO-2024-0001",
    "customer": {
      "id": "cust_001",
      "name": "Dubai Electronics",
      "nameAr": "إلكترونيات دبي",
      "vatNumber": "123456789000002"
    },
    "status": "confirmed",
    "paymentStatus": "pending",
    "items": [
      {
        "id": "soi_001",
        "product": {
          "id": "prd_123",
          "sku": "LAPTOP-001",
          "name": "MacBook Pro 14"
        },
        "quantity": 2,
        "unitPrice": { "amount": 10999, "currency": "AED" },
        "discountPercent": 5,
        "discountAmount": { "amount": 1099.9, "currency": "AED" },
        "subtotal": { "amount": 19898.1, "currency": "AED" },
        "vatAmount": { "amount": 994.905, "currency": "AED" },
        "vatRate": 5,
        "total": { "amount": 20893.005, "currency": "AED" }
      }
    ],
    "subtotal": { "amount": 19898.1, "currency": "AED" },
    "discountAmount": { "amount": 1099.9, "currency": "AED" },
    "vatAmount": { "amount": 994.905, "currency": "AED" },
    "total": { "amount": 20893.005, "currency": "AED" },
    "paidAmount": { "amount": 0, "currency": "AED" },
    "dueAmount": { "amount": 20893.005, "currency": "AED" },
    "paymentMethod": "bank_transfer",
    "deliveryAddress": {
      "street": "123 Business Bay",
      "city": "Dubai",
      "country": "UAE"
    },
    "warehouse": { "id": "wh_main", "name": "Main Warehouse" },
    "createdAt": "2024-01-15T14:00:00Z"
  }
}
```

---

### POST /sales-orders

Create a new sales order.

**Request Body:**

```json
{
  "customerId": "cust_001",
  "warehouseId": "wh_main",
  "paymentMethod": "bank_transfer",
  "vatRate": 5,
  "discountPercent": 5,
  "notes": "Delivery before 5 PM",
  "deliveryAddress": {
    "street": "456 Sheikh Zayed Road",
    "city": "Dubai",
    "cityAr": "دبي",
    "state": "Dubai",
    "country": "UAE",
    "countryCode": "AE"
  },
  "items": [
    {
      "productId": "prd_123",
      "quantity": 3,
      "unitPrice": { "amount": 10999, "currency": "AED" },
      "vatRate": 5
    }
  ]
}
```

---

### POST /sales-orders/:id/confirm

Confirm a sales order (reserves stock).

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Sales order confirmed",
  "data": {
    "id": "so_456",
    "status": "confirmed",
    "reservedItems": [
      { "productId": "prd_123", "reservedQuantity": 3 }
    ]
  }
}
```

---

### POST /sales-orders/:id/deliver

Mark order as delivered.

**Request Body:**

```json
{
  "deliveredItems": [
    { "itemId": "soi_001", "deliveredQuantity": 3 }
  ],
  "notes": "Signed by reception"
}
```

---

### POST /sales-orders/:id/invoice

Generate invoice for sales order.

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Invoice generated",
  "data": {
    "invoiceId": "inv_789",
    "invoiceNumber": "INV-2024-0001"
  }
}
```

---

### POST /sales-orders/:id/payment

Record payment for sales order.

**Request Body:**

```json
{
  "amount": { "amount": 10000, "currency": "AED" },
  "paymentMethod": "bank_transfer",
  "referenceNumber": "TXN-123456",
  "notes": "Partial payment"
}
```

---

## 5. Inventory/Stock

### GET /inventory

Get stock levels for products.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| warehouseId | string | Filter by warehouse |
| productId | string | Filter by product |
| status | string | Filter by status |
| includeZeroStock | boolean | Include zero stock items |

---

### GET /inventory/summary

Get inventory summary statistics.

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "totalProducts": 500,
    "totalValue": { "amount": 2500000, "currency": "AED" },
    "lowStockCount": 25,
    "outOfStockCount": 10,
    "overstockCount": 5,
    "topMovingProducts": [
      { "productId": "prd_001", "movementCount": 150 }
    ]
  }
}
```

---

### GET /inventory/stock-movements

Get stock movement history.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| productId | string | Filter by product |
| warehouseId | string | Filter by warehouse |
| type | string | Filter by movement type |
| startDate | string | Start date |
| endDate | string | End date |

---

### POST /inventory/transfer

Transfer stock between warehouses.

**Request Body:**

```json
{
  "fromWarehouseId": "wh_main",
  "toWarehouseId": "wh_branch",
  "items": [
    { "productId": "prd_123", "quantity": 5 },
    { "productId": "prd_456", "quantity": 10 }
  ],
  "notes": "Branch restocking"
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Transfer completed",
  "data": {
    "transferId": "tr_001",
    "movements": [
      { "id": "sm_001", "type": "transfer", "from": "wh_main", "to": "wh_branch", "quantity": 5 }
    ]
  }
}
```

---

### POST /inventory/adjustment

Adjust stock levels (stock opname).

**Request Body:**

```json
{
  "warehouseId": "wh_main",
  "adjustmentType": "stock_opname",
  "notes": "Quarterly inventory count",
  "items": [
    {
      "productId": "prd_123",
      "countedQuantity": 48,
      "systemQuantity": 50,
      "reason": "Found 2 damaged units"
    }
  ]
}
```

---

### GET /inventory/alerts

Get stock alerts (low/out of stock).

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| warehouseId | string | Filter by warehouse |
| type | string | Alert type |

---

## 6. Invoices

### GET /invoices

Get paginated list of invoices.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| type | string | Invoice type |
| status | string | Invoice status |
| customerId | string | Filter by customer |
| startDate | string | Filter start date |
| endDate | string | Filter end date |

---

### GET /invoices/:id

Get single invoice.

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "inv_789",
    "invoiceNumber": "INV-2024-0001",
    "invoiceType": "standard",
    "status": "issued",
    "customer": {
      "id": "cust_001",
      "name": "Dubai Electronics",
      "vatNumber": "123456789000002",
      "address": {
        "street": "123 Business Bay",
        "city": "Dubai",
        "country": "UAE"
      }
    },
    "company": {
      "name": "BazaarFlow Trading LLC",
      "vatNumber": "123456789000001"
    },
    "items": [
      {
        "id": "inv_001",
        "product": { "id": "prd_123", "name": "MacBook Pro 14" },
        "description": "MacBook Pro 14-inch M3 Pro",
        "quantity": 2,
        "unitPrice": { "amount": 10499.05, "currency": "AED" },
        "discountPercent": 5,
        "discountAmount": { "amount": 1049.91, "currency": "AED" },
        "subtotal": { "amount": 19948.19, "currency": "AED" },
        "vatRate": 5,
        "vatAmount": { "amount": 997.41, "currency": "AED" },
        "total": { "amount": 20945.60, "currency": "AED" }
      }
    ],
    "subtotal": { "amount": 19948.19, "currency": "AED" },
    "discountAmount": { "amount": 1049.91, "currency": "AED" },
    "vatAmount": { "amount": 997.41, "currency": "AED" },
    "vatBreakdown": [
      {
        "rate": 5,
        "taxableAmount": { "amount": 19948.19, "currency": "AED" },
        "taxAmount": { "amount": 997.41, "currency": "AED" }
      }
    ],
    "total": { "amount": 20945.60, "currency": "AED" },
    "amountInWords": "Twenty Thousand Nine Hundred Forty-Five AED and 60 fils",
    "currency": "AED",
    "paymentStatus": "pending",
    "dueDate": "2024-02-15",
    "qrCode": "data:image/png;base64,...",
    "pdfUrl": "https://cdn.bazaarflow.com/invoices/inv_789.pdf",
    "createdAt": "2024-01-15T14:30:00Z"
  }
}
```

---

### POST /invoices

Create a new invoice.

**Request Body:**

```json
{
  "invoiceType": "standard",
  "relatedDocumentType": "sales_order",
  "relatedDocumentId": "so_456",
  "customerId": "cust_001",
  "vatRate": 5,
  "paymentMethod": "bank_transfer",
  "dueDate": "2024-02-15",
  "notes": "Thank you for your business",
  "items": [
    {
      "productId": "prd_123",
      "quantity": 2,
      "unitPrice": { "amount": 10499.05, "currency": "AED" },
      "discountPercent": 5,
      "vatRate": 5
    }
  ]
}
```

---

### POST /invoices/:id/zatca/submit

Submit invoice to ZATCA (Saudi Arabia).

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Invoice submitted to ZATCA",
  "data": {
    "invoiceHash": "abc123...",
    "clearanceStatus": "CLEARED",
    "clearanceRequestId": "CLR-20240115-001",
    "qrCode": "data:image/png;base64,...",
    "clearedAt": "2024-01-15T14:35:00Z"
  }
}
```

---

### POST /invoices/:id/void

Void an invoice.

**Request Body:**

```json
{
  "reason": "Customer requested cancellation"
}
```

---

### GET /invoices/:id/pdf

Get invoice PDF.

**Response:** Binary PDF file

---

## 7. Customers

### GET /customers

Get paginated list of customers.

---

### GET /customers/:id

Get single customer with balance.

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "cust_001",
    "customerNumber": "CUST-001",
    "type": "company",
    "name": "Dubai Electronics",
    "nameAr": "إلكترونيات دبي",
    "email": "sales@dubai-electronics.com",
    "phone": "+97142345678",
    "vatNumber": "123456789000002",
    "creditLimit": { "amount": 100000, "currency": "AED" },
    "currentBalance": { "amount": 25000, "currency": "AED" },
    "paymentTerms": 30,
    "priceLevel": "wholesale",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### POST /customers

Create a new customer.

**Request Body:**

```json
{
  "type": "company",
  "name": "Abu Dhabi Tech",
  "nameAr": "تقنية أبوظبي",
  "email": "info@adt.ae",
  "phone": "+97126543210",
  "vatNumber": "123456789000003",
  "creditLimit": { "amount": 50000, "currency": "AED" },
  "paymentTerms": 30,
  "priceLevel": "wholesale",
  "address": {
    "street": "Khalifa Street",
    "city": "Abu Dhabi",
    "country": "UAE",
    "countryCode": "AE"
  }
}
```

---

## 8. Suppliers

### GET /suppliers

Get paginated list of suppliers.

---

### GET /suppliers/:id

Get single supplier.

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": "sup_001",
    "supplierNumber": "SUP-001",
    "name": "Tech Distributors LLC",
    "nameAr": "موزعو التقنية",
    "contactPerson": "Ali Hassan",
    "email": "orders@techdist.ae",
    "phone": "+97142345679",
    "vatNumber": "123456789000004",
    "crNumber": "1234567",
    "currentBalance": { "amount": -75000, "currency": "AED" },
    "paymentTerms": 45,
    "bankDetails": {
      "bankName": "Emirates NBD",
      "accountName": "Tech Distributors LLC",
      "accountNumber": "1234567890",
      "iban": "AE123456789012345678901"
    },
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### POST /suppliers

Create a new supplier.

**Request Body:**

```json
{
  "name": "China Electronics Direct",
  "nameAr": "إلكترونيات الصين مباشرة",
  "contactPerson": "Li Wei",
  "email": "export@ced.cn",
  "phone": "+861234567890",
  "vatNumber": "CN123456789",
  "crNumber": "91440300MA5XXXXXXX",
  "paymentTerms": 60,
  "bankDetails": {
    "bankName": "Bank of China",
    "accountName": "China Electronics Direct Ltd",
    "accountNumber": "1234567890",
    "swiftCode": "BKCHCNBJ",
    "iban": "CN123456789012345678"
  }
}
```

---

## 9. Warehouses

### GET /warehouses

Get all warehouses.

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": "wh_main",
      "code": "MAIN",
      "name": "Main Warehouse",
      "nameAr": "المستودع الرئيسي",
      "type": "main",
      "isDefault": true,
      "isActive": true,
      "address": {
        "street": "Industrial Area 5",
        "city": "Dubai",
        "country": "UAE"
      }
    }
  ]
}
```

---

### POST /warehouses

Create a new warehouse.

**Request Body:**

```json
{
  "code": "DIFC",
  "name": "DIFC Showroom",
  "nameAr": "عرض DIFC",
  "type": "branch",
  "address": {
    "street": "Gate Village",
    "city": "Dubai",
    "country": "UAE"
  },
  "isDefault": false
}
```

---

## 10. Exchange Rates

### GET /exchange-rates

Get current exchange rates.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| base | string | Base currency (default: AED) |

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "base": "AED",
    "rates": {
      "AED": 1,
      "SAR": 1.021,
      "USD": 0.272,
      "CNY": 1.98
    },
    "lastUpdate": "2024-01-15T10:00:00Z",
    "source": "Central Bank of UAE"
  }
}
```

---

### GET /exchange-rates/history

Get historical exchange rates.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| base | string | Base currency |
| target | string | Target currency |
| startDate | string | Start date |
| endDate | string | End date |

---

### POST /exchange-rates/refresh

Force refresh exchange rates from provider.

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Exchange rates updated",
  "data": {
    "updatedCount": 3,
    "timestamp": "2024-01-15T10:05:00Z"
  }
}
```

---

## 11. Reports

### GET /reports/sales

Get sales report.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| startDate | string | Report start date |
| endDate | string | Report end date |
| customerId | string | Filter by customer |
| warehouseId | string | Filter by warehouse |
| groupBy | string | Group by: day, week, month, product, customer |

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "period": {
      "startDate": "2024-01-01",
      "endDate": "2024-01-31"
    },
    "summary": {
      "totalSales": { "amount": 1500000, "currency": "AED" },
      "totalOrders": 245,
      "totalItems": 892,
      "averageOrderValue": { "amount": 6122.45, "currency": "AED" },
      "vatCollected": { "amount": 71428.57, "currency": "AED" }
    },
    "byPaymentMethod": {
      "cash": { "amount": 450000, "currency": "AED" },
      "bank_transfer": { "amount": 800000, "currency": "AED" },
      "credit_card": { "amount": 250000, "currency": "AED" }
    },
    "topProducts": [
      {
        "product": { "id": "prd_001", "name": "MacBook Pro" },
        "quantity": 50,
        "revenue": { "amount": 549950, "currency": "AED" }
      }
    ],
    "dailyTrend": [
      { "date": "2024-01-01", "total": { "amount": 50000, "currency": "AED" }, "orderCount": 10 }
    ]
  }
}
```

---

### GET /reports/inventory

Get inventory report.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| warehouseId | string | Filter by warehouse |
| categoryId | string | Filter by category |
| stockStatus | string | Filter by status |

---

### GET /reports/profit-loss

Get profit and loss report.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| startDate | string | Report start date |
| endDate | string | Report end date |

---

### GET /reports/vat-summary

Get VAT summary for filing.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| periodStart | string | Period start date |
| periodEnd | string | Period end date |

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "period": {
      "startDate": "2024-01-01",
      "endDate": "2024-01-31"
    },
    "region": "UAE",
    "outputVat": { "amount": 71428.57, "currency": "AED" },
    "inputVat": { "amount": 32142.86, "currency": "AED" },
    "netVat": { "amount": 39285.71, "currency": "AED" },
    "liabilityStatus": "payable",
    "salesTotal": { "amount": 1500000, "currency": "AED" },
    "purchasesTotal": { "amount": 675000, "currency": "AED" },
    "adjustments": []
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Human readable error message",
  "errors": [
    {
      "field": "email",
      "code": "VALIDATION_ERROR",
      "message": "Invalid email format"
    }
  ],
  "timestamp": "2024-01-15T10:30:00Z",
  "requestId": "req_abc123"
}
```

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Unprocessable Entity |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## Rate Limiting

- **Authenticated requests:** 1000 requests per minute
- **Login attempts:** 5 attempts per 15 minutes
- Rate limit headers returned:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`
