'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Customer, CustomerType, PriceLevel } from '../../../../../../../shared/types/api';

// ============================================================================
// Mock Data
// ============================================================================

const mockCustomers: Customer[] = [
  {
    id: 'cust_001', customerNumber: 'CUST-001', type: 'company', name: 'Dubai Electronics', nameAr: 'إلكترونيات دبي',
    email: 'sales@dubai-electronics.com', phone: '+97142345678', vatNumber: '123456789000002',
    creditLimit: { amount: 100000, currency: 'AED' }, currentBalance: { amount: 25000, currency: 'AED' },
    paymentTerms: 30, priceLevel: 'wholesale', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'cust_002', customerNumber: 'CUST-002', type: 'company', name: 'Gulf Trading Co', nameAr: 'شركة الخليج التجارية',
    email: 'info@gulftrading.ae', phone: '+97143456789', creditLimit: { amount: 50000, currency: 'AED' },
    currentBalance: { amount: 15000, currency: 'AED' }, paymentTerms: 15, priceLevel: 'retail',
    isActive: true, createdAt: '2024-01-02T00:00:00Z', updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 'cust_003', customerNumber: 'CUST-003', type: 'individual', name: 'Mohammed Al-Rashid', nameAr: 'محمد الراشد',
    phone: '+966501234567', currentBalance: { amount: 0, currency: 'SAR' },
    isActive: true, createdAt: '2024-01-03T00:00:00Z', updatedAt: '2024-01-03T00:00:00Z',
  },
  {
    id: 'cust_004', customerNumber: 'CUST-004', type: 'government', name: 'Abu Dhabi Tech', nameAr: 'تقنية أبوظبي',
    email: 'info@adt.ae', phone: '+97126543210', vatNumber: '123456789000003',
    creditLimit: { amount: 200000, currency: 'AED' }, currentBalance: { amount: 0, currency: 'AED' },
    paymentTerms: 45, priceLevel: 'special',
    isActive: true, createdAt: '2024-01-05T00:00:00Z', updatedAt: '2024-01-05T00:00:00Z',
  },
  {
    id: 'cust_005', customerNumber: 'CUST-005', type: 'tax_free', name: 'Free Zone Imports', nameAr: 'واردات المنطقة الحرة',
    email: 'orders@fzimports.ae', phone: '+97145678901', vatNumber: '123456789000005',
    creditLimit: { amount: 150000, currency: 'AED' }, currentBalance: { amount: 35000, currency: 'AED' },
    paymentTerms: 60, priceLevel: 'wholesale',
    isActive: true, createdAt: '2024-01-06T00:00:00Z', updatedAt: '2024-01-06T00:00:00Z',
  },
];

// ============================================================================
// Customer Form Data
// ============================================================================

interface CustomerFormData {
  type: CustomerType;
  name: string;
  nameAr: string;
  email: string;
  phone: string;
  vatNumber: string;
  creditLimitAmount: string;
  creditLimitCurrency: string;
  paymentTerms: string;
  priceLevel: PriceLevel;
}

const emptyForm: CustomerFormData = {
  type: 'company',
  name: '',
  nameAr: '',
  email: '',
  phone: '',
  vatNumber: '',
  creditLimitAmount: '',
  creditLimitCurrency: 'AED',
  paymentTerms: '30',
  priceLevel: 'retail',
};

// ============================================================================
// Page Component
// ============================================================================

export default function CustomersPage() {
  const t = useTranslations('sales.customers');
  const tc = useTranslations('common');

  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerFormData>(emptyForm);

  // Filter
  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      !searchQuery ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.nameAr && c.nameAr.includes(searchQuery)) ||
      c.customerNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = typeFilter === 'all' || c.type === typeFilter;
    return matchesSearch && matchesType;
  });

  // Open dialog for new
  const handleNew = () => {
    setEditingCustomer(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  // Open dialog for edit
  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setForm({
      type: customer.type,
      name: customer.name,
      nameAr: customer.nameAr || '',
      email: customer.email || '',
      phone: customer.phone,
      vatNumber: customer.vatNumber || '',
      creditLimitAmount: customer.creditLimit ? String(customer.creditLimit.amount) : '',
      creditLimitCurrency: customer.creditLimit ? customer.creditLimit.currency : 'AED',
      paymentTerms: customer.paymentTerms ? String(customer.paymentTerms) : '30',
      priceLevel: customer.priceLevel || 'retail',
    });
    setDialogOpen(true);
  };

  // Save customer (create or update)
  const handleSave = () => {
    if (editingCustomer) {
      // Update
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === editingCustomer.id
            ? {
                ...c,
                type: form.type,
                name: form.name,
                nameAr: form.nameAr || undefined,
                email: form.email || undefined,
                phone: form.phone,
                vatNumber: form.vatNumber || undefined,
                creditLimit: form.creditLimitAmount
                  ? { amount: parseFloat(form.creditLimitAmount), currency: form.creditLimitCurrency as any }
                  : undefined,
                paymentTerms: parseInt(form.paymentTerms) || undefined,
                priceLevel: form.priceLevel || undefined,
                updatedAt: new Date().toISOString(),
              }
            : c
        )
      );
    } else {
      // Create
      const newCustomer: Customer = {
        id: `cust_${Date.now()}`,
        customerNumber: `CUST-${String(customers.length + 1).padStart(3, '0')}`,
        type: form.type,
        name: form.name,
        nameAr: form.nameAr || undefined,
        email: form.email || undefined,
        phone: form.phone,
        vatNumber: form.vatNumber || undefined,
        creditLimit: form.creditLimitAmount
          ? { amount: parseFloat(form.creditLimitAmount), currency: form.creditLimitCurrency as any }
          : undefined,
        currentBalance: { amount: 0, currency: (form.creditLimitCurrency as any) || 'AED' },
        paymentTerms: parseInt(form.paymentTerms) || undefined,
        priceLevel: form.priceLevel || undefined,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setCustomers((prev) => [...prev, newCustomer]);
    }
    setDialogOpen(false);
  };

  // Delete customer
  const handleDelete = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  // Type badge variant
  const typeBadgeVariant: Record<CustomerType, 'default' | 'secondary' | 'outline' | 'info' | 'purple'> = {
    company: 'info',
    individual: 'secondary',
    government: 'purple',
    tax_free: 'outline',
  };

  const priceLevelLabels: Record<PriceLevel, string> = {
    retail: t('priceRetail'),
    wholesale: t('priceWholesale'),
    special: t('priceSpecial'),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground mt-1">{t('subtitle')}</p>
        </div>
        <Button onClick={handleNew}>
          <Plus className="h-4 w-4 me-2" />
          {t('newCustomer')}
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="ps-9"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder={t('filterByType')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allTypes')}</SelectItem>
                <SelectItem value="company">{t('typeCompany')}</SelectItem>
                <SelectItem value="individual">{t('typeIndividual')}</SelectItem>
                <SelectItem value="government">{t('typeGovernment')}</SelectItem>
                <SelectItem value="tax_free">{t('typeTaxFree')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('customerNumber')}</TableHead>
                <TableHead>{t('name')}</TableHead>
                <TableHead>{t('type')}</TableHead>
                <TableHead>{t('vatNumber')}</TableHead>
                <TableHead className="text-end">{t('creditLimit')}</TableHead>
                <TableHead className="text-end">{t('balance')}</TableHead>
                <TableHead>{t('priceLevel')}</TableHead>
                <TableHead className="text-end">{tc('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {tc('noData')}
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.customerNumber}</TableCell>
                    <TableCell>
                      <div>
                        <p>{customer.name}</p>
                        {customer.nameAr && (
                          <p className="text-xs text-muted-foreground">{customer.nameAr}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={typeBadgeVariant[customer.type]}>
                        {customer.type === 'company' ? t('typeCompany') :
                         customer.type === 'individual' ? t('typeIndividual') :
                         customer.type === 'government' ? t('typeGovernment') :
                         t('typeTaxFree')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {customer.vatNumber || '-'}
                    </TableCell>
                    <TableCell className="text-end">
                      {customer.creditLimit
                        ? formatCurrency(customer.creditLimit.amount, customer.creditLimit.currency as 'CNY' | 'AED')
                        : '-'}
                    </TableCell>
                    <TableCell className="text-end">
                      {formatCurrency(customer.currentBalance.amount, customer.currentBalance.currency as 'CNY' | 'AED')}
                    </TableCell>
                    <TableCell>
                      {customer.priceLevel ? priceLevelLabels[customer.priceLevel] : '-'}
                    </TableCell>
                    <TableCell className="text-end">
                      <div className="flex gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(customer)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(customer.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingCustomer ? t('editCustomer') : t('newCustomer')}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Type */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{t('type')}</Label>
                <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v as CustomerType }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="company">{t('typeCompany')}</SelectItem>
                    <SelectItem value="individual">{t('typeIndividual')}</SelectItem>
                    <SelectItem value="government">{t('typeGovernment')}</SelectItem>
                    <SelectItem value="tax_free">{t('typeTaxFree')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t('priceLevel')}</Label>
                <Select value={form.priceLevel} onValueChange={(v) => setForm((f) => ({ ...f, priceLevel: v as PriceLevel }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="retail">{t('priceRetail')}</SelectItem>
                    <SelectItem value="wholesale">{t('priceWholesale')}</SelectItem>
                    <SelectItem value="special">{t('priceSpecial')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Name */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{t('name')} *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder={t('namePlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('nameAr')}</Label>
                <Input
                  dir="rtl"
                  value={form.nameAr}
                  onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))}
                  placeholder={t('nameArPlaceholder')}
                />
              </div>
            </div>

            {/* Contact */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{t('email')}</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="email@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('phone')} *</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+971..."
                />
              </div>
            </div>

            {/* VAT & Credit */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>{t('vatNumber')}</Label>
                <Input
                  value={form.vatNumber}
                  onChange={(e) => setForm((f) => ({ ...f, vatNumber: e.target.value }))}
                  placeholder={t('vatNumberPlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('creditLimit')}</Label>
                <Input
                  type="number"
                  value={form.creditLimitAmount}
                  onChange={(e) => setForm((f) => ({ ...f, creditLimitAmount: e.target.value }))}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('creditCurrency')}</Label>
                <Select value={form.creditLimitCurrency} onValueChange={(v) => setForm((f) => ({ ...f, creditLimitCurrency: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AED">AED</SelectItem>
                    <SelectItem value="SAR">SAR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="CNY">CNY</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Payment Terms */}
            <div className="space-y-2">
              <Label>{t('paymentTerms')}</Label>
              <Select value={form.paymentTerms} onValueChange={(v) => setForm((f) => ({ ...f, paymentTerms: v }))}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 {t('days')}</SelectItem>
                  <SelectItem value="30">30 {t('days')}</SelectItem>
                  <SelectItem value="45">45 {t('days')}</SelectItem>
                  <SelectItem value="60">60 {t('days')}</SelectItem>
                  <SelectItem value="90">90 {t('days')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              {tc('cancel')}
            </Button>
            <Button onClick={handleSave} disabled={!form.name || !form.phone}>
              {tc('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
