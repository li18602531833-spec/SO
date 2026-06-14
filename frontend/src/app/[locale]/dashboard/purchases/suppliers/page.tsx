/**
 * Supplier Management Page
 * CRUD for suppliers with create/edit dialog
 */

'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Plus, Search, Building2, Edit2, Phone, Mail, Globe } from 'lucide-react';
import type { Supplier, CurrencyCode } from '../../../../../../../shared/types/api';

// Mock data
const MOCK_SUPPLIERS: Supplier[] = [
  {
    id: 'sup_001',
    supplierNumber: 'SUP-001',
    name: 'Tech Distributors LLC',
    nameAr: 'موزعو التقنية',
    contactPerson: 'Ali Hassan',
    email: 'orders@techdist.ae',
    phone: '+97142345679',
    vatNumber: '123456789000004',
    crNumber: '1234567',
    currentBalance: { amount: -75000, currency: 'AED' },
    paymentTerms: 45,
    bankDetails: {
      bankName: 'Emirates NBD',
      accountName: 'Tech Distributors LLC',
      accountNumber: '1234567890',
      iban: 'AE123456789012345678901',
    },
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-15',
  },
  {
    id: 'sup_002',
    supplierNumber: 'SUP-002',
    name: 'China Electronics Direct',
    nameAr: 'إلكترونيات الصين مباشرة',
    contactPerson: 'Li Wei',
    email: 'export@ced.cn',
    phone: '+861234567890',
    vatNumber: 'CN123456789',
    crNumber: '91440300MA5XXXXXXX',
    currentBalance: { amount: -500000, currency: 'CNY' },
    paymentTerms: 60,
    bankDetails: {
      bankName: 'Bank of China',
      accountName: 'China Electronics Direct Ltd',
      accountNumber: '1234567890',
      swiftCode: 'BKCHCNBJ',
    },
    isActive: true,
    createdAt: '2024-01-05',
    updatedAt: '2024-01-05',
  },
  {
    id: 'sup_003',
    supplierNumber: 'SUP-003',
    name: 'Gulf Mobile Accessories',
    nameAr: 'إكسسوارات الخليج للهواتف',
    contactPerson: 'Mohammed Al-Rashid',
    email: 'info@gulfmobile.ae',
    phone: '+971501234567',
    currentBalance: { amount: -25000, currency: 'AED' },
    paymentTerms: 30,
    isActive: true,
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10',
  },
  {
    id: 'sup_004',
    supplierNumber: 'SUP-004',
    name: 'Shenzhen Wholesale Co.',
    nameAr: 'شنتشن للجملة',
    contactPerson: 'Zhang Min',
    email: 'sales@szwholesale.cn',
    phone: '+867551234567',
    currentBalance: { amount: 0, currency: 'CNY' },
    paymentTerms: 90,
    isActive: true,
    createdAt: '2024-01-02',
    updatedAt: '2024-01-02',
  },
];

interface SupplierFormData {
  name: string;
  nameAr: string;
  contactPerson: string;
  email: string;
  phone: string;
  vatNumber: string;
  crNumber: string;
  paymentTerms: number;
  preferredCurrency: CurrencyCode;
  bankName: string;
  accountName: string;
  accountNumber: string;
  iban: string;
  swiftCode: string;
  notes: string;
}

const EMPTY_FORM: SupplierFormData = {
  name: '',
  nameAr: '',
  contactPerson: '',
  email: '',
  phone: '',
  vatNumber: '',
  crNumber: '',
  paymentTerms: 30,
  preferredCurrency: 'AED',
  bankName: '',
  accountName: '',
  accountNumber: '',
  iban: '',
  swiftCode: '',
  notes: '',
};

export default function SuppliersPage() {
  const t = useTranslations('purchases.suppliers');
  const locale = useLocale();

  const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState<SupplierFormData>(EMPTY_FORM);

  const filteredSuppliers = useMemo(() => {
    if (!search) return suppliers;
    const q = search.toLowerCase();
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.nameAr && s.nameAr.includes(q)) ||
        s.supplierNumber.toLowerCase().includes(q) ||
        (s.contactPerson && s.contactPerson.toLowerCase().includes(q))
    );
  }, [suppliers, search]);

  const openCreate = () => {
    setEditingSupplier(null);
    setFormData(EMPTY_FORM);
    setShowDialog(true);
  };

  const openEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      nameAr: supplier.nameAr || '',
      contactPerson: supplier.contactPerson || '',
      email: supplier.email || '',
      phone: supplier.phone,
      vatNumber: supplier.vatNumber || '',
      crNumber: supplier.crNumber || '',
      paymentTerms: supplier.paymentTerms || 30,
      preferredCurrency: supplier.currentBalance.currency as CurrencyCode,
      bankName: supplier.bankDetails?.bankName || '',
      accountName: supplier.bankDetails?.accountName || '',
      accountNumber: supplier.bankDetails?.accountNumber || '',
      iban: supplier.bankDetails?.iban || '',
      swiftCode: supplier.bankDetails?.swiftCode || '',
      notes: supplier.notes || '',
    });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (editingSupplier) {
      // Update
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === editingSupplier.id
            ? {
                ...s,
                name: formData.name,
                nameAr: formData.nameAr || undefined,
                contactPerson: formData.contactPerson || undefined,
                email: formData.email || undefined,
                phone: formData.phone,
                vatNumber: formData.vatNumber || undefined,
                crNumber: formData.crNumber || undefined,
                paymentTerms: formData.paymentTerms,
                bankDetails: formData.bankName
                  ? {
                      bankName: formData.bankName,
                      accountName: formData.accountName,
                      accountNumber: formData.accountNumber,
                      iban: formData.iban || undefined,
                      swiftCode: formData.swiftCode || undefined,
                    }
                  : undefined,
              }
            : s
        )
      );
    } else {
      // Create
      const newSupplier: Supplier = {
        id: `sup_${Date.now()}`,
        supplierNumber: `SUP-${String(suppliers.length + 1).padStart(3, '0')}`,
        name: formData.name,
        nameAr: formData.nameAr || undefined,
        contactPerson: formData.contactPerson || undefined,
        email: formData.email || undefined,
        phone: formData.phone,
        vatNumber: formData.vatNumber || undefined,
        crNumber: formData.crNumber || undefined,
        currentBalance: { amount: 0, currency: formData.preferredCurrency },
        paymentTerms: formData.paymentTerms,
        bankDetails: formData.bankName
          ? {
              bankName: formData.bankName,
              accountName: formData.accountName,
              accountNumber: formData.accountNumber,
              iban: formData.iban || undefined,
              swiftCode: formData.swiftCode || undefined,
            }
          : undefined,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setSuppliers((prev) => [...prev, newSupplier]);
    }
    setShowDialog(false);
  };

  const getSupplierName = (supplier: Supplier) => {
    if (locale === 'ar' && supplier.nameAr) return supplier.nameAr;
    return supplier.name;
  };

  const updateForm = (field: keyof SupplierFormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground mt-1">{t('subtitle')}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 me-2" />
          {t('addSupplier')}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('number')}</TableHead>
                <TableHead>{t('name')}</TableHead>
                <TableHead>{t('contact')}</TableHead>
                <TableHead>{t('phone')}</TableHead>
                <TableHead className="text-end">{t('balance')}</TableHead>
                <TableHead>{t('preferredCurrency')}</TableHead>
                <TableHead>{t('paymentTerms')}</TableHead>
                <TableHead className="text-end">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuppliers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                    <Building2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>{t('noSuppliers')}</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id}>
                    <TableCell className="font-mono text-sm">{supplier.supplierNumber}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{getSupplierName(supplier)}</p>
                        {supplier.vatNumber && (
                          <p className="text-xs text-muted-foreground">VAT: {supplier.vatNumber}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        {supplier.contactPerson && (
                          <p className="text-sm">{supplier.contactPerson}</p>
                        )}
                        {supplier.email && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {supplier.email}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1 text-sm">
                        <Phone className="w-3 h-3" />
                        {supplier.phone}
                      </span>
                    </TableCell>
                    <TableCell className="text-end">
                      <span
                        className={
                          supplier.currentBalance.amount < 0 ? 'text-destructive' : 'text-green-600'
                        }
                      >
                        {formatCurrency(
                          Math.abs(supplier.currentBalance.amount),
                          supplier.currentBalance.currency as 'CNY' | 'AED'
                        )}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{supplier.currentBalance.currency}</Badge>
                    </TableCell>
                    <TableCell>
                      {supplier.paymentTerms
                        ? `${supplier.paymentTerms} ${t('days')}`
                        : '-'}
                    </TableCell>
                    <TableCell className="text-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(supplier)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingSupplier ? t('editSupplier') : t('addSupplier')}
            </DialogTitle>
            <DialogDescription>
              {editingSupplier ? t('editSupplierDesc') : t('addSupplierDesc')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                {t('basicInfo')}
              </h4>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t('name')} *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => updateForm('name', e.target.value)}
                    placeholder={t('namePlaceholder')}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('nameAr')}</Label>
                  <Input
                    value={formData.nameAr}
                    onChange={(e) => updateForm('nameAr', e.target.value)}
                    placeholder={t('nameArPlaceholder')}
                    dir="rtl"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('contactPerson')}</Label>
                  <Input
                    value={formData.contactPerson}
                    onChange={(e) => updateForm('contactPerson', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('phone')} *</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => updateForm('phone', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('email')}</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateForm('email', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('vatNumber')}</Label>
                  <Input
                    value={formData.vatNumber}
                    onChange={(e) => updateForm('vatNumber', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Payment & Currency */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                {t('paymentInfo')}
              </h4>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t('preferredCurrency')}</Label>
                  <Select
                    value={formData.preferredCurrency}
                    onValueChange={(v) => updateForm('preferredCurrency', v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AED">AED - UAE Dirham</SelectItem>
                      <SelectItem value="CNY">CNY - Chinese Yuan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('paymentTermsDays')}</Label>
                  <Input
                    type="number"
                    value={formData.paymentTerms}
                    onChange={(e) => updateForm('paymentTerms', Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            {/* Bank Details */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                {t('bankDetails')}
              </h4>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t('bankName')}</Label>
                  <Input
                    value={formData.bankName}
                    onChange={(e) => updateForm('bankName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('accountName')}</Label>
                  <Input
                    value={formData.accountName}
                    onChange={(e) => updateForm('accountName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('accountNumber')}</Label>
                  <Input
                    value={formData.accountNumber}
                    onChange={(e) => updateForm('accountNumber', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('iban')}</Label>
                  <Input
                    value={formData.iban}
                    onChange={(e) => updateForm('iban', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('swiftCode')}</Label>
                  <Input
                    value={formData.swiftCode}
                    onChange={(e) => updateForm('swiftCode', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleSave} disabled={!formData.name || !formData.phone}>
              {editingSupplier ? t('update') : t('create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
