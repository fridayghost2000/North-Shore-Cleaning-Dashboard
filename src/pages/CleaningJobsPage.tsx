import React, { useMemo, useState } from 'react';
import { Edit2, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { DataTable, type Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { DatePicker } from '../components/ui/calendar';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Button } from '../components/ui/button';
import type { CleaningJob, JobStatus, RecurrenceType } from '../types';

export function CleaningJobsPage() {
  const { jobs, setJobs, clients, properties, services, staff, showToast, requestConfirm, addActivity } = useDashboard();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');

  const [selectedJob, setSelectedJob] = useState<CleaningJob | null>(null);
  const [editingJob, setEditingJob] = useState<CleaningJob | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [form, setForm] = useState({
    clientId: clients[0]?.id ?? '',
    propertyId: properties[0]?.id ?? '',
    serviceId: services[0]?.id ?? '',
    staffId: staff[0]?.id ?? '',
    date: '2026-11-27',
    time: '09:00 AM',
    status: 'Scheduled' as JobStatus,
    recurrence: 'One-time' as RecurrenceType,
    amount: 280,
    notes: '',
  });
  const [formError, setFormError] = useState('');

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const q = search.toLowerCase();
      const matchesSearch =
        job.id.toLowerCase().includes(q) ||
        job.clientName.toLowerCase().includes(q) ||
        job.propertyName.toLowerCase().includes(q) ||
        job.assignedTo.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const matchesService = serviceFilter === 'All' || job.serviceName === serviceFilter;
      return matchesSearch && matchesStatus && matchesService;
    });
  }, [jobs, search, statusFilter, serviceFilter]);

  const openCreate = () => {
    setEditingJob(null);
    setForm({
      clientId: clients[0]?.id ?? '',
      propertyId: properties[0]?.id ?? '',
      serviceId: services[0]?.id ?? '',
      staffId: staff[0]?.id ?? '',
      date: '2026-11-27',
      time: '09:00 AM',
      status: 'Scheduled',
      recurrence: 'One-time',
      amount: services[0]?.basePrice ?? 250,
      notes: '',
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const openEdit = (job: CleaningJob) => {
    setEditingJob(job);
    setForm({
      clientId: job.clientId,
      propertyId: job.propertyId,
      serviceId: job.serviceId,
      staffId: job.assignedStaffId,
      date: job.date,
      time: job.time,
      status: job.status,
      recurrence: job.recurrence,
      amount: job.amount,
      notes: job.notes ?? '',
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date || form.amount <= 0) {
      setFormError('Please provide a valid date and amount greater than 0.');
      return;
    }

    const client = clients.find((c) => c.id === form.clientId)!;
    const property = properties.find((p) => p.id === form.propertyId)!;
    const service = services.find((s) => s.id === form.serviceId)!;
    const member = staff.find((s) => s.id === form.staffId)!;

    if (editingJob) {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === editingJob.id
            ? {
                ...j,
                clientId: client.id,
                clientName: client.name,
                propertyId: property.id,
                propertyName: property.name,
                address: property.address,
                serviceId: service.id,
                serviceName: service.name,
                date: form.date,
                time: form.time,
                status: form.status,
                assignedStaffId: member.id,
                assignedTo: member.name,
                amount: Number(form.amount),
                recurrence: form.recurrence,
                notes: form.notes,
              }
            : j
        )
      );
      showToast('success', `Job #${editingJob.id} Updated`, 'Changes saved successfully.');
    } else {
      const newJob: CleaningJob = {
        id: `NSC-${1049 + jobs.length}`,
        clientId: client.id,
        clientName: client.name,
        propertyId: property.id,
        propertyName: property.name,
        address: property.address,
        serviceId: service.id,
        serviceName: service.name,
        date: form.date,
        time: form.time,
        duration: service.duration,
        status: form.status,
        assignedStaffId: member.id,
        assignedTo: member.name,
        amount: Number(form.amount),
        recurrence: form.recurrence,
        notes: form.notes,
      };
      setJobs((prev) => [newJob, ...prev]);
      addActivity('scheduled', `New job #${newJob.id} created for ${client.name}`);
      showToast('success', 'Cleaning Job Created', `Job #${newJob.id} added to schedule.`);
    }
    setIsFormOpen(false);
  };

  const handleDelete = (job: CleaningJob) => {
    requestConfirm({
      title: `Delete Job #${job.id}?`,
      message: `Are you sure you want to remove the cleaning job for ${job.clientName}? This action cannot be undone.`,
      confirmLabel: 'Delete Job',
      onConfirm: () => {
        setJobs((prev) => prev.filter((j) => j.id !== job.id));
        showToast('info', `Job #${job.id} Deleted`);
      },
    });
  };

  const columns: Column<CleaningJob>[] = [
    {
      key: 'id',
      header: 'Job ID',
      sortable: true,
      sortValue: (j) => j.id,
      render: (j) => <span className="font-mono text-xs font-semibold text-slate-700">#{j.id}</span>,
    },
    {
      key: 'client',
      header: 'Client & Property',
      sortable: true,
      sortValue: (j) => j.clientName,
      render: (j) => (
        <div>
          <p className="font-semibold text-slate-900">{j.clientName}</p>
          <p className="text-xs text-slate-500">{j.propertyName}</p>
        </div>
      ),
    },
    {
      key: 'service',
      header: 'Service',
      sortable: true,
      sortValue: (j) => j.serviceName,
      render: (j) => <span className="text-xs text-slate-700 font-medium">{j.serviceName}</span>,
    },
    {
      key: 'date',
      header: 'Date & Time',
      sortable: true,
      sortValue: (j) => j.date,
      render: (j) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">{j.date}</p>
          <p className="text-slate-400">{j.time}</p>
        </div>
      ),
    },
    {
      key: 'assigned',
      header: 'Assigned To',
      sortable: true,
      sortValue: (j) => j.assignedTo,
      render: (j) => <span className="text-xs font-medium text-slate-700">{j.assignedTo}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (j) => j.status,
      render: (j) => <StatusBadge status={j.status} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortable: true,
      sortValue: (j) => j.amount,
      render: (j) => <span className="font-semibold text-slate-900">${j.amount}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (j) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setSelectedJob(j)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
            title="View details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEdit(j)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
            title="Edit job"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(j)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
            title="Delete job"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Cleaning Jobs</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage, filter, and track all cleaning operations.</p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Job
        </button>
      </div>

      {/* Filters & Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Job ID, client, property, or staff..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px] bg-slate-50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger className="w-[160px] bg-slate-50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Services</SelectItem>
                {services.map((s) => (
                  <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DataTable
          data={filteredJobs}
          columns={columns}
          keyExtractor={(j) => j.id}
          onRowClick={(j) => setSelectedJob(j)}
        />
      </div>

      {/* Job Details Modal */}
      <Modal
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        title={selectedJob ? `Job Details — #${selectedJob.id}` : ''}
        subtitle={selectedJob?.clientName}
      >
        {selectedJob && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Current Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedJob.status} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Total Amount</p>
                <p className="text-lg font-bold text-slate-900">${selectedJob.amount}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400">Property</p>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedJob.propertyName}</p>
              </div>
              <div>
                <p className="text-slate-400">Address</p>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedJob.address}</p>
              </div>
              <div>
                <p className="text-slate-400">Service Type</p>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedJob.serviceName}</p>
              </div>
              <div>
                <p className="text-slate-400">Assigned Staff</p>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedJob.assignedTo}</p>
              </div>
              <div>
                <p className="text-slate-400">Date & Time</p>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedJob.date} at {selectedJob.time}</p>
              </div>
              <div>
                <p className="text-slate-400">Recurrence</p>
                <p className="font-semibold text-slate-800 mt-0.5">{selectedJob.recurrence}</p>
              </div>
            </div>

            {selectedJob.notes && (
              <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-xs text-slate-700">
                <span className="font-semibold text-blue-900 block mb-0.5">Notes:</span>
                {selectedJob.notes}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  const j = selectedJob;
                  setSelectedJob(null);
                  openEdit(j);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
              >
                Edit Job
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingJob ? `Edit Job #${editingJob.id}` : 'Create Cleaning Job'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg">{formError}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <label className="block text-xs font-medium text-slate-700 mb-1">Property</label>
              <Select value={form.propertyId} onValueChange={(v) => setForm({ ...form, propertyId: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Service</label>
              <Select
                value={form.serviceId}
                onValueChange={(v) => {
                  const svc = services.find((s) => s.id === v);
                  setForm({ ...form, serviceId: v, amount: svc?.basePrice ?? form.amount });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Assigned Staff</label>
              <Select value={form.staffId} onValueChange={(v) => setForm({ ...form, staffId: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {staff.map((st) => (
                    <SelectItem key={st.id} value={st.id}>{st.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
              <DatePicker value={form.date} onChange={(v) => setForm({ ...form, date: v })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Time</label>
              <Input
                type="text"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as JobStatus })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Amount ($)</label>
              <Input
                type="number"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
            <Textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingJob ? 'Save Changes' : 'Create Job'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
