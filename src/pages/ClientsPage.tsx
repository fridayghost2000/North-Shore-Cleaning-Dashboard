import React, { useMemo, useState } from 'react';
import { ArrowLeft, Building2, Edit2, Mail, Phone, Plus, Search, Trash2 } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import type { Client } from '../types';

export function ClientsPage() {
  const { clients, setClients, properties, jobs, invoices, showToast, requestConfirm, addActivity } = useDashboard();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState<'overview' | 'properties' | 'jobs' | 'invoices' | 'notes'>('overview');
  const [newNote, setNewNote] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form, setForm] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    industry: 'Corporate Enterprise',
    status: 'Active' as 'Active' | 'Inactive',
  });
  const [formError, setFormError] = useState('');

  const selectedClient = clients.find((c) => c.id === selectedClientId) ?? null;

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const q = search.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.contactPerson.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [clients, search, statusFilter]);

  const openCreate = () => {
    setEditingClient(null);
    setForm({ name: '', contactPerson: '', email: '', phone: '', industry: 'Corporate Enterprise', status: 'Active' });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEdit = (client: Client) => {
    setEditingClient(client);
    setForm({
      name: client.name,
      contactPerson: client.contactPerson,
      email: client.email,
      phone: client.phone,
      industry: client.industry,
      status: client.status,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contactPerson.trim() || !form.email.trim()) {
      setFormError('Company name, contact person, and email are required.');
      return;
    }

    if (editingClient) {
      setClients((prev) => prev.map((c) => (c.id === editingClient.id ? { ...c, ...form } : c)));
      showToast('success', 'Client Updated', `${form.name} details saved.`);
    } else {
      const newClient: Client = {
        id: `CL-00${clients.length + 1}`,
        ...form,
        joinedDate: '2026-11-27',
        totalSpent: 0,
        notes: [],
      };
      setClients((prev) => [newClient, ...prev]);
      addActivity('client', `New client registered: ${form.name}`);
      showToast('success', 'Client Added', `${form.name} has been added to your directory.`);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (client: Client) => {
    requestConfirm({
      title: `Delete ${client.name}?`,
      message: 'This will permanently remove the client from your frontend directory.',
      confirmLabel: 'Delete Client',
      onConfirm: () => {
        setClients((prev) => prev.filter((c) => c.id !== client.id));
        if (selectedClientId === client.id) setSelectedClientId(null);
        showToast('info', 'Client Removed', `${client.name} deleted.`);
      },
    });
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedClient) return;
    setClients((prev) =>
      prev.map((c) =>
        c.id === selectedClient.id
          ? {
              ...c,
              notes: [
                { id: `note-${Date.now()}`, author: 'Admin', date: '2026-11-27', text: newNote.trim() },
                ...c.notes,
              ],
            }
          : c
      )
    );
    setNewNote('');
    showToast('success', 'Note Added');
  };

  // CLIENT PROFILE VIEW
  if (selectedClient) {
    const clientProps = properties.filter((p) => p.clientId === selectedClient.id);
    const clientJobs = jobs.filter((j) => j.clientId === selectedClient.id);
    const clientInvoices = invoices.filter((i) => i.clientId === selectedClient.id);

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedClientId(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Clients
          </button>

          <button
            onClick={() => openEdit(selectedClient)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 rounded-xl cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" /> Edit Client
          </button>
        </div>

        {/* Profile Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white text-lg font-bold flex items-center justify-center shadow-xs">
              {selectedClient.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-900">{selectedClient.name}</h1>
                <StatusBadge status={selectedClient.status} />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {selectedClient.industry} • Contact: <strong className="text-slate-700">{selectedClient.contactPerson}</strong>
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {selectedClient.email}</span>
                <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {selectedClient.phone}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
            <div>
              <p className="text-xs text-slate-400">Properties</p>
              <p className="text-lg font-bold text-slate-900">{clientProps.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Total Spent</p>
              <p className="text-lg font-bold text-emerald-600">${selectedClient.totalSpent.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="flex items-center gap-1 px-4 pt-3 border-b border-slate-100 overflow-x-auto">
            {(['overview', 'properties', 'jobs', 'invoices', 'notes'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setProfileTab(tab)}
                className={`px-4 py-2.5 text-xs font-semibold capitalize border-b-2 transition cursor-pointer whitespace-nowrap ${
                  profileTab === tab
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-6">
            {profileTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-slate-400">Client ID</p>
                  <p className="font-semibold text-slate-900 mt-1">{selectedClient.id}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-slate-400">Joined Date</p>
                  <p className="font-semibold text-slate-900 mt-1">{selectedClient.joinedDate}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-slate-400">Total Jobs</p>
                  <p className="font-semibold text-slate-900 mt-1">{clientJobs.length} recorded</p>
                </div>
              </div>
            )}

            {profileTab === 'properties' && (
              <div className="space-y-3">
                {clientProps.length === 0 ? (
                  <p className="text-xs text-slate-400">No properties linked to this client yet.</p>
                ) : (
                  clientProps.map((p) => (
                    <div key={p.id} className="p-4 rounded-xl border border-slate-200/80 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Building2 className="w-5 h-5 text-blue-600" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.address} • {p.sqft.toLocaleString()} sq ft</p>
                        </div>
                      </div>
                      <StatusBadge status={p.status} />
                    </div>
                  ))
                )}
              </div>
            )}

            {profileTab === 'jobs' && (
              <div className="space-y-2.5">
                {clientJobs.length === 0 ? (
                  <p className="text-xs text-slate-400">No cleaning jobs found for this client.</p>
                ) : (
                  clientJobs.map((j) => (
                    <div key={j.id} className="p-3.5 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">#{j.id} — {j.serviceName}</p>
                        <p className="text-slate-500 mt-0.5">{j.date} at {j.time} • Assigned to {j.assignedTo}</p>
                      </div>
                      <StatusBadge status={j.status} />
                    </div>
                  ))
                )}
              </div>
            )}

            {profileTab === 'invoices' && (
              <div className="space-y-2.5">
                {clientInvoices.length === 0 ? (
                  <p className="text-xs text-slate-400">No invoices generated for this client yet.</p>
                ) : (
                  clientInvoices.map((inv) => (
                    <div key={inv.id} className="p-3.5 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{inv.id}</p>
                        <p className="text-slate-500 mt-0.5">Issued {inv.issueDate} • Due {inv.dueDate}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-900">${inv.amount.toLocaleString()}</span>
                        <StatusBadge status={inv.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {profileTab === 'notes' && (
              <div className="space-y-4">
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add an internal note about client preferences..."
                    className="flex-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Add Note
                  </button>
                </form>

                <div className="space-y-2.5">
                  {selectedClient.notes.map((n) => (
                    <div key={n.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <p className="text-slate-800">{n.text}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{n.author} • {n.date}</p>
                    </div>
                  ))}
                  {selectedClient.notes.length === 0 && (
                    <p className="text-xs text-slate-400">No notes yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const columns: Column<Client>[] = [
    {
      key: 'name',
      header: 'Client Name',
      sortable: true,
      sortValue: (c) => c.name,
      render: (c) => (
        <div>
          <p className="font-semibold text-slate-900">{c.name}</p>
          <p className="text-xs text-slate-400">{c.industry}</p>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Primary Contact',
      sortable: true,
      sortValue: (c) => c.contactPerson,
      render: (c) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">{c.contactPerson}</p>
          <p className="text-slate-400">{c.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (c) => <span className="text-xs text-slate-600">{c.phone}</span>,
    },
    {
      key: 'spent',
      header: 'Total Spent',
      align: 'right',
      sortable: true,
      sortValue: (c) => c.totalSpent,
      render: (c) => <span className="font-semibold text-slate-900">${c.totalSpent.toLocaleString()}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (c) => c.status,
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => openEdit(c)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(c)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clients</h1>
          <p className="text-sm text-slate-500 mt-0.5">View client profiles, properties, job history, and invoices.</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Client
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clients by name, contact, or email..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as 'All' | 'Active' | 'Inactive')}
          >
            <SelectTrigger className="w-[140px] bg-slate-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable
          data={filteredClients}
          columns={columns}
          keyExtractor={(c) => c.id}
          onRowClick={(c) => {
            setSelectedClientId(c.id);
            setProfileTab('overview');
          }}
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClient ? `Edit ${editingClient.name}` : 'Add New Client'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg">{formError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Company Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Contact Person *</label>
              <input
                type="text"
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Industry</label>
              <input
                type="text"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as 'Active' | 'Inactive' })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
            >
              {editingClient ? 'Save Changes' : 'Add Client'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
