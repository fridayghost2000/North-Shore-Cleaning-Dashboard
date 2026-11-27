import React, { useMemo, useState } from 'react';
import {
  Building2,
  ClipboardCheck,
  Clock,
  DollarSign,
  Edit2,
  HardHat,
  Home,
  Layers,
  LayoutGrid,
  List,
  Plus,
  ShieldPlus,
  SprayCan,
  Trash2,
} from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { Button } from '../components/ui/button';
import type { CleaningService } from '../types';

export function ServicesPage() {
  const { services, setServices, showToast, requestConfirm } = useDashboard();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<CleaningService | null>(null);

  const [form, setForm] = useState({
    name: '',
    category: 'Commercial' as CleaningService['category'],
    description: '',
    basePrice: 200,
    pricingUnit: 'per visit' as CleaningService['pricingUnit'],
    duration: '3 hrs',
    active: true,
  });
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    return services.filter((s) => categoryFilter === 'All' || s.category === categoryFilter);
  }, [services, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      category: 'Commercial',
      description: '',
      basePrice: 200,
      pricingUnit: 'per visit',
      duration: '3 hrs',
      active: true,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEdit = (svc: CleaningService) => {
    setEditing(svc);
    setForm({
      name: svc.name,
      category: svc.category,
      description: svc.description,
      basePrice: svc.basePrice,
      pricingUnit: svc.pricingUnit,
      duration: svc.duration,
      active: svc.active,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || form.basePrice <= 0) {
      setFormError('Service name, description, and a valid price are required.');
      return;
    }

    if (editing) {
      setServices((prev) => prev.map((s) => (s.id === editing.id ? { ...s, ...form, basePrice: Number(form.basePrice) } : s)));
      showToast('success', 'Service Updated', `${form.name} pricing and details saved.`);
    } else {
      const newSvc: CleaningService = {
        id: `SV-0${services.length + 1}`,
        ...form,
        basePrice: Number(form.basePrice),
        popularity: 75,
      };
      setServices((prev) => [newSvc, ...prev]);
      showToast('success', 'Service Added', `${form.name} added to catalogue.`);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (svc: CleaningService) => {
    requestConfirm({
      title: `Delete "${svc.name}"?`,
      message: 'This service will be removed from your service catalogue.',
      onConfirm: () => {
        setServices((prev) => prev.filter((s) => s.id !== svc.id));
        showToast('info', 'Service Removed');
      },
    });
  };

  const getServiceIcon = (svc: CleaningService) => {
    const name = svc.name.toLowerCase();
    if (name.includes('office')) return { icon: Building2, cls: 'bg-blue-50 text-blue-600' };
    if (name.includes('deep')) return { icon: SprayCan, cls: 'bg-cyan-50 text-cyan-600' };
    if (name.includes('floor')) return { icon: Layers, cls: 'bg-indigo-50 text-indigo-600' };
    if (name.includes('medical') || svc.category === 'Sanitation')
      return { icon: ShieldPlus, cls: 'bg-emerald-50 text-emerald-600' };
    if (name.includes('construction')) return { icon: HardHat, cls: 'bg-amber-50 text-amber-600' };
    if (svc.category === 'Residential') return { icon: Home, cls: 'bg-purple-50 text-purple-600' };
    if (svc.category === 'Specialty') return { icon: SprayCan, cls: 'bg-cyan-50 text-cyan-600' };
    return { icon: ClipboardCheck, cls: 'bg-blue-50 text-blue-600' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Services Catalogue</h1>
          <p className="text-sm text-slate-500 mt-0.5">Configure cleaning packages, pricing tiers, and estimated durations.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer transition ${viewMode === 'grid' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg cursor-pointer transition ${viewMode === 'list' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Service
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Commercial', 'Specialty', 'Sanitation', 'Residential'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              categoryFilter === cat
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((svc) => {
            const { icon: ServiceIcon, cls } = getServiceIcon(svc);
            return (
              <div
                key={svc.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className={`p-2.5 rounded-xl ${cls}`}>
                      <ServiceIcon className="w-5 h-5" />
                    </div>
                    <StatusBadge status={svc.active ? 'Active' : 'Inactive'} />
                  </div>

                <h3 className="text-base font-bold text-slate-900 mt-4">{svc.name}</h3>
                <span className="inline-block text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md mt-1">
                  {svc.category}
                </span>
                <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">{svc.description}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                    {svc.basePrice} <span className="font-normal text-slate-400">{svc.pricingUnit}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="w-3.5 h-3.5" /> {svc.duration}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(svc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(svc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs divide-y divide-slate-100">
          {filtered.map((svc) => (
            <div key={svc.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-bold text-slate-900">{svc.name}</h3>
                  <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                    {svc.category}
                  </span>
                  <StatusBadge status={svc.active ? 'Active' : 'Inactive'} />
                </div>
                <p className="text-xs text-slate-500 max-w-2xl">{svc.description}</p>
              </div>
              <div className="flex items-center gap-5 flex-shrink-0">
                <div className="text-right text-xs">
                  <p className="font-bold text-slate-900 text-sm">${svc.basePrice}</p>
                  <p className="text-slate-400">{svc.pricingUnit} • {svc.duration}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(svc)} className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 cursor-pointer">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(svc)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Cleaning Service'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg">{formError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Service Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as CleaningService['category'] })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Commercial">Commercial</SelectItem>
                  <SelectItem value="Specialty">Specialty</SelectItem>
                  <SelectItem value="Sanitation">Sanitation</SelectItem>
                  <SelectItem value="Residential">Residential</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Base Price ($) *</label>
              <input
                type="number"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Pricing Unit</label>
              <Select value={form.pricingUnit} onValueChange={(v) => setForm({ ...form, pricingUnit: v as CleaningService['pricingUnit'] })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="per visit">per visit</SelectItem>
                  <SelectItem value="per hour">per hour</SelectItem>
                  <SelectItem value="per sq ft">per sq ft</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Description *</label>
              <Textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Save Service
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
