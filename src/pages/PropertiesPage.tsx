import React, { useMemo, useState } from 'react';
import { Building2, Edit2, LayoutGrid, List, MapPin, Plus, Search, Trash2, Users } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import type { Property } from '../types';

export function PropertiesPage() {
  const { properties, setProperties, clients, teams, showToast, requestConfirm } = useDashboard();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const [form, setForm] = useState({
    name: '',
    clientId: clients[0]?.id ?? '',
    address: '',
    buildingType: 'Office' as Property['buildingType'],
    sqft: 5000,
    floors: 1,
    assignedTeamId: teams[0]?.id ?? '',
    requirementsText: 'HEPA Vacuuming, Restroom Sanitization',
    accessInstructions: '',
  });
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || p.buildingType === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [properties, search, typeFilter]);

  const openCreate = () => {
    setEditingProperty(null);
    setForm({
      name: '',
      clientId: clients[0]?.id ?? '',
      address: '',
      buildingType: 'Office',
      sqft: 5000,
      floors: 1,
      assignedTeamId: teams[0]?.id ?? '',
      requirementsText: 'HEPA Vacuuming, Restroom Sanitization',
      accessInstructions: '',
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const openEdit = (prop: Property) => {
    setEditingProperty(prop);
    setForm({
      name: prop.name,
      clientId: prop.clientId,
      address: prop.address,
      buildingType: prop.buildingType,
      sqft: prop.sqft,
      floors: prop.floors,
      assignedTeamId: prop.assignedTeamId,
      requirementsText: prop.cleaningRequirements.join(', '),
      accessInstructions: prop.accessInstructions,
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim()) {
      setFormError('Property name and address are required.');
      return;
    }
    const client = clients.find((c) => c.id === form.clientId)!;
    const team = teams.find((t) => t.id === form.assignedTeamId)!;
    const reqs = form.requirementsText.split(',').map((s) => s.trim()).filter(Boolean);

    if (editingProperty) {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === editingProperty.id
            ? {
                ...p,
                name: form.name,
                clientId: client.id,
                clientName: client.name,
                address: form.address,
                buildingType: form.buildingType,
                sqft: Number(form.sqft),
                floors: Number(form.floors),
                assignedTeamId: team.id,
                assignedTeamName: team.name,
                cleaningRequirements: reqs,
                accessInstructions: form.accessInstructions,
              }
            : p
        )
      );
      showToast('success', 'Property Updated', `${form.name} saved.`);
    } else {
      const newProp: Property = {
        id: `PR-${106 + properties.length}`,
        name: form.name,
        clientId: client.id,
        clientName: client.name,
        address: form.address,
        buildingType: form.buildingType,
        sqft: Number(form.sqft),
        floors: Number(form.floors),
        assignedTeamId: team.id,
        assignedTeamName: team.name,
        cleaningRequirements: reqs,
        accessInstructions: form.accessInstructions || 'Standard keycard access.',
        status: 'Active',
      };
      setProperties((prev) => [newProp, ...prev]);
      showToast('success', 'Property Added', `${form.name} added to sites.`);
    }
    setIsFormOpen(false);
  };

  const handleDelete = (prop: Property) => {
    requestConfirm({
      title: `Delete ${prop.name}?`,
      message: 'This will remove the property site and its cleaning requirements.',
      onConfirm: () => {
        setProperties((prev) => prev.filter((p) => p.id !== prop.id));
        if (selectedProperty?.id === prop.id) setSelectedProperty(null);
        showToast('info', 'Property Removed');
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Properties & Sites</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage building specifications, access instructions, and assigned teams.</p>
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
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Property
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search properties, clients, or addresses..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[165px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Building Types</SelectItem>
            <SelectItem value="Office">Office</SelectItem>
            <SelectItem value="Commercial">Commercial</SelectItem>
            <SelectItem value="Medical">Medical</SelectItem>
            <SelectItem value="Retail">Retail</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Property Cards / List View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((prop) => (
            <div
              key={prop.id}
              onClick={() => setSelectedProperty(prop)}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{prop.name}</h3>
                      <p className="text-xs text-slate-500">{prop.clientName}</p>
                    </div>
                  </div>
                  <StatusBadge status={prop.status} />
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{prop.address}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>Assigned Team: <strong className="text-slate-800">{prop.assignedTeamName}</strong></span>
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {prop.cleaningRequirements.slice(0, 3).map((req) => (
                    <span key={req} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[11px] font-medium">
                      {req}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{prop.buildingType} • {prop.sqft.toLocaleString()} sq ft</span>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => openEdit(prop)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(prop)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs divide-y divide-slate-100">
          {filtered.map((prop) => (
            <div
              key={prop.id}
              onClick={() => setSelectedProperty(prop)}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 flex-shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900">{prop.name}</h3>
                    <span className="text-xs text-slate-500">• {prop.clientName}</span>
                    <StatusBadge status={prop.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {prop.address}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" /> {prop.assignedTeamName}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-5 flex-shrink-0">
                <div className="text-right text-xs">
                  <p className="font-semibold text-slate-800">{prop.buildingType}</p>
                  <p className="text-slate-400">{prop.sqft.toLocaleString()} sq ft</p>
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => openEdit(prop)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(prop)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Property Details Modal */}
      <Modal
        isOpen={!!selectedProperty}
        onClose={() => setSelectedProperty(null)}
        title={selectedProperty?.name ?? ''}
        subtitle={selectedProperty?.clientName}
      >
        {selectedProperty && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div>
                <p className="text-slate-400">Building Type</p>
                <p className="font-semibold text-slate-900 mt-0.5">{selectedProperty.buildingType}</p>
              </div>
              <div>
                <p className="text-slate-400">Size & Floors</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {selectedProperty.sqft.toLocaleString()} sq ft • {selectedProperty.floors} Floors
                </p>
              </div>
              <div>
                <p className="text-slate-400">Address</p>
                <p className="font-semibold text-slate-900 mt-0.5">{selectedProperty.address}</p>
              </div>
              <div>
                <p className="text-slate-400">Assigned Team</p>
                <p className="font-semibold text-blue-600 mt-0.5">{selectedProperty.assignedTeamName}</p>
              </div>
            </div>

            <div>
              <p className="font-semibold text-slate-800 mb-2">Cleaning Requirements</p>
              <div className="flex flex-wrap gap-2">
                {selectedProperty.cleaningRequirements.map((r) => (
                  <span key={r} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-medium">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100">
              <p className="font-semibold text-amber-900">Access Instructions</p>
              <p className="text-amber-800 mt-1">{selectedProperty.accessInstructions}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Property Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingProperty ? 'Edit Property' : 'Add New Property'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg">{formError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Property Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Client</label>
              <Select value={form.clientId} onValueChange={(v) => setForm({ ...form, clientId: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Address *</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Building Type</label>
              <Select value={form.buildingType} onValueChange={(v) => setForm({ ...form, buildingType: v as Property['buildingType'] })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Office">Office</SelectItem>
                  <SelectItem value="Commercial">Commercial</SelectItem>
                  <SelectItem value="Medical">Medical</SelectItem>
                  <SelectItem value="Retail">Retail</SelectItem>
                  <SelectItem value="Industrial">Industrial</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Assigned Team</label>
              <Select value={form.assignedTeamId} onValueChange={(v) => setForm({ ...form, assignedTeamId: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Square Footage</label>
              <input
                type="number"
                value={form.sqft}
                onChange={(e) => setForm({ ...form, sqft: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Floors</label>
              <input
                type="number"
                value={form.floors}
                onChange={(e) => setForm({ ...form, floors: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Cleaning Requirements (comma separated)</label>
              <input
                type="text"
                value={form.requirementsText}
                onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Access Instructions</label>
              <input
                type="text"
                value={form.accessInstructions}
                onChange={(e) => setForm({ ...form, accessInstructions: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
            >
              Save Property
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
