'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Warehouse, Plus, Edit2, Building2 } from 'lucide-react';
import { useWarehouses } from '@/hooks/useInventory';
import type { WarehouseCreateDTO, WarehouseType } from '@/hooks/useInventory';

interface WarehouseFormData {
  code: string;
  name: string;
  nameAr: string;
  type: WarehouseType;
  street: string;
  city: string;
  country: string;
  capacity: number;
}

const initialFormData: WarehouseFormData = {
  code: '',
  name: '',
  nameAr: '',
  type: 'main',
  street: '',
  city: '',
  country: 'AE',
  capacity: 0,
};

export default function WarehousesPage() {
  const t = useTranslations();
  const locale = useLocale();
  const { warehouses, add, update } = useWarehouses();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<WarehouseFormData>(initialFormData);

  const getWarehouseName = (wh: { name: string; nameAr: string }) => {
    return locale === 'ar' ? wh.nameAr : wh.name;
  };

  const warehouseTypeLabel = (type: WarehouseType) => {
    const map: Record<WarehouseType, string> = {
      main: t('inventory.warehouseTypes.main'),
      branch: t('inventory.warehouseTypes.branch'),
      transit: t('inventory.warehouseTypes.transit'),
      consignment: t('inventory.warehouseTypes.consignment'),
      virtual: t('inventory.warehouseTypes.virtual'),
    };
    return map[type] || type;
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData(initialFormData);
    setDialogOpen(true);
  };

  const handleOpenEdit = (warehouse: typeof warehouses[0]) => {
    setEditingId(warehouse.id);
    setFormData({
      code: warehouse.code,
      name: warehouse.name,
      nameAr: warehouse.nameAr,
      type: warehouse.type,
      street: warehouse.address?.street || '',
      city: warehouse.address?.city || '',
      country: warehouse.address?.countryCode || 'AE',
      capacity: warehouse.capacity || 0,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    const address = {
      street: formData.street,
      city: formData.city,
      state: formData.city,
      country: formData.country === 'AE' ? 'United Arab Emirates' : formData.country,
      countryCode: formData.country,
    };

    if (editingId) {
      await update(editingId, {
        name: formData.name,
        nameAr: formData.nameAr,
        type: formData.type,
        address,
        capacity: formData.capacity || undefined,
      });
    } else {
      await add({
        code: formData.code,
        name: formData.name,
        nameAr: formData.nameAr,
        type: formData.type,
        address,
        capacity: formData.capacity || undefined,
      });
    }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Building2 className="w-8 h-8" />
            {t('inventory.warehouses')}
          </h1>
          <p className="text-muted-foreground mt-1">{t('inventory.warehousesDesc')}</p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4 me-2" />
          {t('inventory.newWarehouse')}
        </Button>
      </div>

      {/* Warehouse List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {warehouses.map((wh) => (
          <Card key={wh.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{getWarehouseName(wh)}</CardTitle>
                  <p className="text-sm text-muted-foreground font-mono mt-1">{wh.code}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={wh.isActive ? 'success' : 'secondary'}>
                    {wh.isActive ? t('inventory.active') : t('inventory.inactive')}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleOpenEdit(wh)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Warehouse className="h-4 w-4 text-muted-foreground" />
                <span>{warehouseTypeLabel(wh.type)}</span>
              </div>
              {wh.address && (
                <p className="text-sm text-muted-foreground">
                  {wh.address.city}, {wh.address.countryCode}
                </p>
              )}
              {wh.capacity && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{t('inventory.capacity')}</span>
                    <span>{wh.utilizationPercent ?? 0}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary rounded-full h-2 transition-all"
                      style={{ width: `${Math.min(wh.utilizationPercent ?? 0, 100)}%` }}
                    />
                  </div>
                </div>
              )}
              {wh.isDefault && (
                <Badge variant="info" className="text-xs">
                  {t('inventory.defaultWarehouse')}
                </Badge>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Warehouse Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t('inventory.warehouseList')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('inventory.warehouseCode')}</TableHead>
                <TableHead>{t('inventory.warehouseName')}</TableHead>
                <TableHead>{t('inventory.warehouseType')}</TableHead>
                <TableHead>{t('inventory.location')}</TableHead>
                <TableHead>{t('inventory.capacity')}</TableHead>
                <TableHead>{t('inventory.status.label')}</TableHead>
                <TableHead>{t('common.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {warehouses.map((wh) => (
                <TableRow key={wh.id}>
                  <TableCell className="font-mono">{wh.code}</TableCell>
                  <TableCell className="font-medium">{getWarehouseName(wh)}</TableCell>
                  <TableCell>{warehouseTypeLabel(wh.type)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {wh.address ? `${wh.address.city}, ${wh.address.countryCode}` : '-'}
                  </TableCell>
                  <TableCell>
                    {wh.capacity ? (
                      <span>{wh.utilizationPercent ?? 0}% / {wh.capacity}</span>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={wh.isActive ? 'success' : 'secondary'}>
                      {wh.isActive ? t('inventory.active') : t('inventory.inactive')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(wh)}
                    >
                      <Edit2 className="h-4 w-4 me-1" />
                      {t('common.edit')}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingId ? t('inventory.editWarehouse') : t('inventory.newWarehouse')}
            </DialogTitle>
            <DialogDescription>
              {editingId ? t('inventory.editWarehouseDesc') : t('inventory.newWarehouseDesc')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('inventory.warehouseCode')}</Label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="WH-XXX"
                  disabled={!!editingId}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('inventory.warehouseType')}</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) => setFormData({ ...formData, type: v as WarehouseType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="main">{t('inventory.warehouseTypes.main')}</SelectItem>
                    <SelectItem value="branch">{t('inventory.warehouseTypes.branch')}</SelectItem>
                    <SelectItem value="transit">{t('inventory.warehouseTypes.transit')}</SelectItem>
                    <SelectItem value="consignment">{t('inventory.warehouseTypes.consignment')}</SelectItem>
                    <SelectItem value="virtual">{t('inventory.warehouseTypes.virtual')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('inventory.nameEn')}</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Warehouse Name"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('inventory.nameAr')}</Label>
                <Input
                  value={formData.nameAr}
                  onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                  placeholder="اسم المستودع"
                  dir="rtl"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('inventory.street')}</Label>
                <Input
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('inventory.city')}</Label>
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('inventory.country')}</Label>
                <Select
                  value={formData.country}
                  onValueChange={(v) => setFormData({ ...formData, country: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AE">UAE</SelectItem>
                    <SelectItem value="SA">Saudi Arabia</SelectItem>
                    <SelectItem value="CN">China</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t('inventory.capacity')}</Label>
                <Input
                  type="number"
                  min={0}
                  value={formData.capacity || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? t('common.save') : t('common.add')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
