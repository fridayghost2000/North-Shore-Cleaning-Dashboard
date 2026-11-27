import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, MapPin, Plus, Repeat, User } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/button';
import { DatePicker } from '../components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import type { CleaningJob, RecurrenceType } from '../types';

const weekDays = [
  { date: '2026-11-23', label: 'Mon 23' },
  { date: '2026-11-24', label: 'Tue 24' },
  { date: '2026-11-25', label: 'Wed 25' },
  { date: '2026-11-26', label: 'Thu 26' },
  { date: '2026-11-27', label: 'Fri 27 (Today)' },
  { date: '2026-11-28', label: 'Sat 28' },
  { date: '2026-11-29', label: 'Sun 29' },
];
  
export function JobSchedulingPage() {
  const { jobs, setJobs, clients, properties, services, staff, showToast, addActivity } = useDashboard();
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [selectedDate, setSelectedDate] = useState('2026-11-27');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    clientId: clients[0]?.id ?? '',
    propertyId: properties[0]?.id ?? '',
    serviceId: services[0]?.id ?? '',
    staffId: staff[0]?.id ?? '',
    date: '2026-11-27',
    time: '10:00 AM',
    recurrence: 'Weekly' as RecurrenceType,
    notes: '',
  });
  const [error, setError] = useState('');

  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientId || !form.propertyId || !form.serviceId || !form.staffId || !form.date) {
      setError('Please fill in all required scheduling fields.');
      return;
    }

    const client = clients.find((c) => c.id === form.clientId)!;
    const property = properties.find((p) => p.id === form.propertyId)!;
    const service = services.find((s) => s.id === form.serviceId)!;
    const member = staff.find((s) => s.id === form.staffId)!;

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
      status: 'Scheduled',
      assignedStaffId: member.id,
      assignedTo: member.name,
      amount: service.basePrice,
      recurrence: form.recurrence,
      notes: form.notes,
    };

    setJobs((prev) => [newJob, ...prev]);
    addActivity('scheduled', `New job scheduled for ${client.name}`);
    showToast('success', 'Job Scheduled', `#${newJob.id} assigned to ${member.name} (${form.recurrence})`);
    setIsModalOpen(false);
    setError('');
  };

  const monthDays = Array.from({ length: 30 }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = `2026-11-${String(dayNum).padStart(2, '0')}`;
    return { dayNum, dateStr, jobs: jobs.filter((j) => j.date === dateStr) };
  });

  const dayJobs = jobs.filter((j) => j.date === selectedDate);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Job Scheduling</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Plan daily, weekly, and recurring cleaning assignments across teams.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 shadow-2xs">
            {(['day', 'week', 'month'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                  viewMode === mode ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Schedule Job
          </button>
        </div>
      </div>

      {/* Calendar Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">November 2026</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDate('2026-11-26')}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedDate('2026-11-27')}
              className="px-3 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Today
            </button>
            <button
              onClick={() => setSelectedDate('2026-11-28')}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* DAY VIEW */}
        {viewMode === 'day' && (
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-800">Schedule for {selectedDate}</h3>
              <div className="w-full sm:w-44">
                <DatePicker value={selectedDate} onChange={setSelectedDate} />
              </div>
            </div>

            {dayJobs.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">
                No cleaning jobs scheduled for {selectedDate}.
              </div>
            ) : (
              <div className="space-y-3">
                {dayJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white transition"
                  >
                    <div className="flex items-start gap-4">
                      <div className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold text-center min-w-[82px]">
                        {job.time}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{job.clientName}</span>
                          <span className="text-xs text-slate-400">#{job.id}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{job.serviceName} • {job.duration}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {job.address}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3 h-3" /> {job.assignedTo}
                          </span>
                          <span className="inline-flex items-center gap-1 text-blue-600 font-medium">
                            <Repeat className="w-3 h-3" /> {job.recurrence}
                          </span>
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* WEEK VIEW */}
        {viewMode === 'week' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            {weekDays.map((day) => {
              const items = jobs.filter((j) => j.date === day.date);
              const isToday = day.date === '2026-11-27';
              return (
                <div key={day.date} className={`min-h-[260px] p-3 ${isToday ? 'bg-blue-50/25' : ''}`}>
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                    <span className={`text-xs font-semibold ${isToday ? 'text-blue-600' : 'text-slate-700'}`}>
                      {day.label}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {items.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {items.map((job) => (
                      <div
                        key={job.id}
                        className="p-2.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:border-blue-300 transition"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-blue-600">{job.time}</span>
                          <span className="text-[10px] text-slate-400">#{job.id}</span>
                        </div>
                        <p className="text-xs font-semibold text-slate-900 mt-1 truncate">{job.clientName}</p>
                        <p className="text-[11px] text-slate-500 truncate">{job.serviceName}</p>
                        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                          <span className="truncate">{job.assignedTo}</span>
                          <span className="inline-flex items-center gap-0.5 text-slate-400">
                            <Clock className="w-2.5 h-2.5" /> {job.duration}
                          </span>
                        </div>
                      </div>
                    ))}
                    {items.length === 0 && (
                      <p className="text-[11px] text-slate-400 text-center py-6">No jobs</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MONTH VIEW */}
        {viewMode === 'month' && (
          <div className="p-3 sm:p-4 overflow-x-auto">
            <div className="grid grid-cols-7 gap-2 min-w-[640px]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="text-[11px] font-semibold text-slate-400 text-center py-1">
                  {d}
                </div>
              ))}
              {monthDays.map((d) => {
                const isToday = d.dateStr === '2026-11-27';
                return (
                  <button
                    key={d.dateStr}
                    onClick={() => {
                      setSelectedDate(d.dateStr);
                      setViewMode('day');
                    }}
                    className={`min-h-[84px] p-2 rounded-xl border text-left transition cursor-pointer ${
                      isToday
                        ? 'border-blue-500 bg-blue-50/40'
                        : 'border-slate-100 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span className={`text-xs font-semibold ${isToday ? 'text-blue-600' : 'text-slate-700'}`}>
                      {d.dayNum}
                    </span>
                    <div className="mt-1 space-y-1">
                      {d.jobs.slice(0, 2).map((j) => (
                        <div
                          key={j.id}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 truncate font-medium"
                        >
                          {j.time} {j.clientName}
                        </div>
                      ))}
                      {d.jobs.length > 2 && (
                        <span className="text-[10px] text-slate-400 font-medium">+{d.jobs.length - 2} more</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Create Schedule Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Schedule Cleaning Job"
        subtitle="Assign a team member and configure one-time or recurring schedule."
      >
        <form onSubmit={handleCreateSchedule} className="space-y-4">
          {error && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Client *</label>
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
              <label className="block text-xs font-medium text-slate-700 mb-1">Property *</label>
              <Select value={form.propertyId} onValueChange={(v) => setForm({ ...form, propertyId: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name} ({p.clientName})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Service *</label>
              <Select value={form.serviceId} onValueChange={(v) => setForm({ ...form, serviceId: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name} (${s.basePrice})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Assign Staff *</label>
              <Select value={form.staffId} onValueChange={(v) => setForm({ ...form, staffId: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {staff.map((st) => (
                    <SelectItem key={st.id} value={st.id}>{st.name} ({st.availability})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date *</label>
              <DatePicker value={form.date} onChange={(v) => setForm({ ...form, date: v })} />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Start Time *</label>
              <Select value={form.time} onValueChange={(v) => setForm({ ...form, time: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="08:00 AM">08:00 AM</SelectItem>
                  <SelectItem value="09:00 AM">09:00 AM</SelectItem>
                  <SelectItem value="10:00 AM">10:00 AM</SelectItem>
                  <SelectItem value="11:00 AM">11:00 AM</SelectItem>
                  <SelectItem value="01:00 PM">01:00 PM</SelectItem>
                  <SelectItem value="02:00 PM">02:00 PM</SelectItem>
                  <SelectItem value="04:00 PM">04:00 PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Recurring Frequency</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {(['One-time', 'Daily', 'Weekly', 'Bi-weekly', 'Monthly'] as RecurrenceType[]).map((rec) => (
                <button
                  type="button"
                  key={rec}
                  onClick={() => setForm({ ...form, recurrence: rec })}
                  className={`py-2 px-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                    form.recurrence === rec
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {rec}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Special Instructions</label>
            <Textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any access codes or priority areas..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Confirm Schedule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
