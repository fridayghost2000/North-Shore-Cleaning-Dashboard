import React, { useMemo, useState } from 'react';
import { AlertTriangle, Edit2, PackagePlus, Plus, Search, Trash2 } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import type { InventoryItem } from '../types';

export function InventoryPage() {
  const { inventory, setInventory, showToast, requestConfirm } = useDashboard();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: 'Chemicals' as InventoryItem['category'],
    quantity: 20,
    minThreshold: 10,
    unit: 'Gallons',
    unitCost: 24,
    supplier: 'GreenClean Supply',
  });

  const lowStockCount = inventory.filter((i) => i.quantity <= i.minThreshold).length;

  const filtered = useMemo(() => {
    return inventory.filter((i) => {
      const q = search.toLowerCase();
      const matchesSearch = i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || i.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [inventory, search, categoryFilter]);

  const handleQuickRestock = (item: InventoryItem) => {
    setInventory((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 15, lastRestocked: '2026-11-27' } : i))
    );
    showToast('success', 'Restocked +15', `${item.name} updated.`);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', sku: '', category: 'Chemicals', quantity: 20, minThreshold: 10, unit: 'Gallons', unitCost: 24, supplier: 'GreenClean Supply' });
    setIsModalOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setForm({
      name: item.name,
      sku: item.sku,
      category: item.category,
      quantity: item.quantity,
      minThreshold: item.minThreshold,
      unit: item.unit,
      unitCost: item.unitCost,
      supplier: item.supplier,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      setInventory((prev) =>
        prev.map((i) => (i.id === editing.id ? { ...i, ...form, quantity: Number(form.quantity), minThreshold: Number(form.minThreshold), unitCost: Number(form.unitCost) } : i))
      );
      showToast('success', 'Supply Updated');
    } else {
      const newItem: InventoryItem = {
        id: `INV-0${inventory.length + 1}`,
        ...form,
        quantity: Number(form.quantity),
        minThreshold: Number(form.minThreshold),
        unitCost: Number(form.unitCost),
        lastRestocked: '2026-11-27',
      };
      setInventory((prev) => [newItem, ...prev]);
      showToast('success', 'Supply Item Added');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (item: InventoryItem) => {
    requestConfirm({
      title: `Remove ${item.name}?`,
      message: 'This item will be deleted from your inventory tracker.',
      onConfirm: () => {
        setInventory((prev) => prev.filter((i) => i.id !== item.id));
        showToast('info', 'Item Deleted');
      },
    });
  };

  const columns: Column<InventoryItem>[] = [
    {
      key: 'name',
      header: 'Supply Item',
      sortable: true,
      sortValue: (i) => i.name,
      render: (i) => (
        <div>
          <p className="font-semibold text-slate-900">{i.name}</p>
          <p className="text-xs text-slate-400">SKU: {i.sku} • {i.supplier}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      sortValue: (i) => i.category,
      render: (i) => <span className="text-xs text-slate-700 font-medium">{i.category}</span>,
    },
    {
      key: 'stock',
      header: 'Stock Level',
      sortable: true,
      sortValue: (i) => i.quantity,
      render: (i) => {
        const isLow = i.quantity <= i.minThreshold;
        const pct = Math.min(100, Math.round((i.quantity / (i.minThreshold * 3)) * 100));
        return (
          <div className="w-36 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-900">{i.quantity} {i.unit}</span>
              <span className="text-slate-400">Min {i.minThreshold}</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${isLow ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (i) => <StatusBadge status={i.quantity <= i.minThreshold ? 'Low Stock' : 'In Stock'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (i) => (
        <div className="inline-flex items-center gap-1">
          <button
            onClick={() => handleQuickRestock(i)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
          >
            <PackagePlus className="w-3.5 h-3.5" /> +15
          </button>
          <button onClick={() => openEdit(i)} className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 cursor-pointer">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={() => handleDelete(i)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inventory & Supplies</h1>
          <p className="text-sm text-slate-500 mt-0.5">Track cleaning chemicals, equipment, and low-stock reorder alerts.</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Supply
        </button>
      </div>

      {lowStockCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <span>
            <strong>{lowStockCount} supplies</strong> are at or below their minimum stock threshold. Click <strong>+15</strong> to restock quickly.
          </span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search supplies by name or SKU..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[155px] bg-slate-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              <SelectItem value="Chemicals">Chemicals</SelectItem>
              <SelectItem value="Equipment">Equipment</SelectItem>
              <SelectItem value="Paper Goods">Paper Goods</SelectItem>
              <SelectItem value="Safety Gear">Safety Gear</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable data={filtered} columns={columns} keyExtractor={(i) => i.id} />
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editing ? 'Edit Supply Item' : 'Add Supply Item'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Item Name *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SKU</label>
              <input type="text" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as InventoryItem['category'] })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Chemicals">Chemicals</SelectItem>
                  <SelectItem value="Equipment">Equipment</SelectItem>
                  <SelectItem value="Paper Goods">Paper Goods</SelectItem>
                  <SelectItem value="Safety Gear">Safety Gear</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Quantity</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Min Threshold</label>
              <input type="number" value={form.minThreshold} onChange={(e) => setForm({ ...form, minThreshold: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl cursor-pointer">Save Item</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
