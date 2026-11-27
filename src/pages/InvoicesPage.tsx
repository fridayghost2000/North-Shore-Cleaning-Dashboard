import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Eye, Plus, Search } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import type { Invoice } from '../types';

export function InvoicesPage() {
  const { invoices, setInvoices, clients, settings, showToast, addActivity } = useDashboard();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [form, setForm] = useState({
    clientId: clients[0]?.id ?? '',
    description: 'Monthly Commercial Cleaning Retainer',
    qty: 1,
    rate: 1200,
  });

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      const q = search.toLowerCase();
      const matchesSearch = inv.id.toLowerCase().includes(q) || inv.clientName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, statusFilter]);

  const totalPaid = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const totalPending = invoices.filter((i) => i.status === 'Pending').reduce((s, i) => s + i.amount, 0);
  const totalOverdue = invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.amount, 0);

  const handleMarkPaid = (inv: Invoice) => {
    setInvoices((prev) =>
      prev.map((i) => (i.id === inv.id ? { ...i, status: 'Paid', paymentMethod: 'ACH Transfer' } : i))
    );
    addActivity('paid', `Invoice #${inv.id} paid`);
    showToast('success', 'Payment Recorded', `Invoice ${inv.id} marked as Paid.`);
    if (previewInvoice?.id === inv.id) {
      setPreviewInvoice({ ...inv, status: 'Paid', paymentMethod: 'ACH Transfer' });
    }
  };

  const handleDownloadPdf = (inv: Invoice) => {
    showToast('info', 'PDF Download Ready', `Generated ${inv.id}.pdf (UI demo preview).`);
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === form.clientId)!;
    const amount = Number(form.qty) * Number(form.rate);
    const newInv: Invoice = {
      id: `${settings.invoicePrefix}0${92 + invoices.length}`,
      clientId: client.id,
      clientName: client.name,
      issueDate: '2026-11-27',
      dueDate: '2026-12-12',
      amount,
      status: 'Pending',
      items: [{ description: form.description, qty: Number(form.qty), rate: Number(form.rate) }],
    };
    setInvoices((prev) => [newInv, ...prev]);
    showToast('success', 'Invoice Created', `${newInv.id} created for ${client.name}.`);
    setIsCreateOpen(false);
  };

  const columns: Column<Invoice>[] = [
    {
      key: 'id',
      header: 'Invoice #',
      sortable: true,
      sortValue: (i) => i.id,
      render: (i) => <span className="font-mono text-xs font-semibold text-slate-800">{i.id}</span>,
    },
    {
      key: 'client',
      header: 'Client',
      sortable: true,
      sortValue: (i) => i.clientName,
      render: (i) => <span className="font-semibold text-slate-900">{i.clientName}</span>,
    },
    {
      key: 'issueDate',
      header: 'Issue Date',
      sortable: true,
      sortValue: (i) => i.issueDate,
      render: (i) => <span className="text-xs text-slate-600">{i.issueDate}</span>,
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      sortable: true,
      sortValue: (i) => i.dueDate,
      render: (i) => <span className="text-xs text-slate-600">{i.dueDate}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (i) => i.status,
      render: (i) => <StatusBadge status={i.status} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortable: true,
      sortValue: (i) => i.amount,
      render: (i) => <span className="font-bold text-slate-900">${i.amount.toLocaleString()}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (i) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setPreviewInvoice(i)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
            title="Preview Invoice"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDownloadPdf(i)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            title="Download PDF"
          >
            <Download className="w-4 h-4" />
          </button>
          {i.status !== 'Paid' && (
            <button
              onClick={() => handleMarkPaid(i)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer"
              title="Mark as Paid"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Invoices & Payments</h1>
          <p className="text-sm text-slate-500 mt-0.5">Track client billing, payment status, and downloadable PDF statements.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Invoice
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs text-slate-500 font-medium">Collected (Paid)</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">${totalPaid.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs text-slate-500 font-medium">Awaiting Payment</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">${totalPending.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs text-slate-500 font-medium">Overdue Balance</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">${totalOverdue.toLocaleString()}</p>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoices by ID or client..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[145px] bg-slate-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable data={filtered} columns={columns} keyExtractor={(i) => i.id} onRowClick={(i) => setPreviewInvoice(i)} />
      </div>

      {/* Invoice Preview Modal */}
      <Modal
        isOpen={!!previewInvoice}
        onClose={() => setPreviewInvoice(null)}
        title="Invoice Preview"
        size="lg"
      >
        {previewInvoice && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <p className="text-lg font-bold text-[#0B1E3D]">{settings.businessName}</p>
                <p className="text-xs text-slate-500 mt-1">{settings.address}</p>
                <p className="text-xs text-slate-500">{settings.email} • {settings.phone}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-slate-400 uppercase font-semibold">Invoice</p>
                <p className="text-base font-bold text-slate-900">{previewInvoice.id}</p>
                <div className="mt-1.5">
                  <StatusBadge status={previewInvoice.status} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs">
              <div>
                <p className="text-slate-400">Bill To</p>
                <p className="font-bold text-slate-900 text-sm mt-0.5">{previewInvoice.clientName}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-slate-400">Issue Date: <span className="text-slate-800 font-medium">{previewInvoice.issueDate}</span></p>
                <p className="text-slate-400 mt-0.5">Due Date: <span className="text-slate-800 font-medium">{previewInvoice.dueDate}</span></p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs min-w-[420px]">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="py-2.5 px-4 text-left">Description</th>
                  <th className="py-2.5 px-4 text-right">Qty</th>
                  <th className="py-2.5 px-4 text-right">Rate</th>
                  <th className="py-2.5 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {previewInvoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.description}</td>
                    <td className="py-3 px-4 text-right text-slate-600">{item.qty}</td>
                    <td className="py-3 px-4 text-right text-slate-600">${item.rate}</td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">${item.qty * item.rate}</td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-500">
                {previewInvoice.paymentMethod ? `Paid via ${previewInvoice.paymentMethod}` : 'Payment due within 15 days'}
              </p>
              <div className="text-right">
                <span className="text-xs text-slate-500 mr-2">Total Due:</span>
                <span className="text-xl font-bold text-slate-900">${previewInvoice.amount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
              {previewInvoice.status !== 'Paid' && (
                <button
                  onClick={() => handleMarkPaid(previewInvoice)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer"
                >
                  Mark as Paid
                </button>
              )}
              <button
                onClick={() => handleDownloadPdf(previewInvoice)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download PDF
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Invoice Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Invoice">
        <form onSubmit={handleCreateInvoice} className="space-y-4">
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
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Line Item Description</label>
            <input
              type="text"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Quantity</label>
              <input
                type="number"
                min={1}
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Rate ($)</label>
              <input
                type="number"
                min={1}
                value={form.rate}
                onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl cursor-pointer">
              Generate Invoice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
