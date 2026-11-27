import React, { useState } from 'react';
import { Camera, CheckSquare, Plus, ShieldCheck, Square } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import type { ChecklistItem, Inspection } from '../types';

const defaultChecklist: ChecklistItem[] = [
  { id: 'chk-1', label: 'Workstations dusted & sanitized', passed: true },
  { id: 'chk-2', label: 'Restrooms disinfected & restocked', passed: true },
  { id: 'chk-3', label: 'Glass & mirrors streak-free', passed: true },
  { id: 'chk-4', label: 'Floors vacuumed & damp mopped', passed: true },
  { id: 'chk-5', label: 'Trash & recycling liners replaced', passed: true },
];

export function InspectionsPage() {
  const { inspections, setInspections, jobs, staff, showToast } = useDashboard();
  const [selected, setSelected] = useState<Inspection | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [form, setForm] = useState({
    jobId: jobs[0]?.id ?? '',
    inspectorName: staff[1]?.name ?? 'Sarah Wilson',
    notes: '',
    checklist: defaultChecklist,
  });

  const toggleCheck = (id: string) => {
    setForm((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) => (item.id === id ? { ...item, passed: !item.passed } : item)),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const job = jobs.find((j) => j.id === form.jobId) ?? jobs[0];
    const passedCount = form.checklist.filter((c) => c.passed).length;
    const score = Math.round((passedCount / form.checklist.length) * 100);

    const newInspection: Inspection = {
      id: `INS-${302 + inspections.length}`,
      jobId: job.id,
      propertyName: `${job.propertyName} — ${job.clientName}`,
      clientName: job.clientName,
      inspectorName: form.inspectorName,
      date: '2026-11-27',
      score,
      status: score >= 90 ? 'Passed' : 'Needs Attention',
      checklist: form.checklist,
      notes: form.notes || 'Inspection logged via Quality Portal.',
      photoCount: 3,
    };

    setInspections((prev) => [newInspection, ...prev]);
    showToast('success', 'Inspection Logged', `Quality score: ${score}% (${newInspection.status})`);
    setIsCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inspections & Quality</h1>
          <p className="text-sm text-slate-500 mt-0.5">Audit completed cleaning jobs with standardized quality checklists.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Inspection
        </button>
      </div>

      {/* Inspection Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {inspections.map((ins) => (
          <div
            key={ins.id}
            onClick={() => setSelected(ins)}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition cursor-pointer space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{ins.propertyName}</h3>
                  <p className="text-xs text-slate-500">
                    {ins.id} • Job #{ins.jobId} • Inspector: {ins.inspectorName}
                  </p>
                </div>
              </div>
              <StatusBadge status={ins.status} />
            </div>

            <div className="flex items-center justify-between bg-slate-50 rounded-xl p-3.5">
              <div>
                <p className="text-[11px] text-slate-500">Quality Score</p>
                <p className={`text-2xl font-bold ${ins.score >= 90 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {ins.score}%
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span>{ins.checklist.filter((c) => c.passed).length}/{ins.checklist.length} checks passed</span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Camera className="w-3.5 h-3.5" /> {ins.photoCount} photos
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 italic">"{ins.notes}"</p>
          </div>
        ))}
      </div>

      {/* Inspection Details Modal */}
      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Inspection ${selected.id}` : ''}
        subtitle={selected?.propertyName}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-slate-800">Checklist Results</p>
              {selected.checklist.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                  <span className="text-slate-700">{item.label}</span>
                  <span className={`font-semibold ${item.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {item.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              ))}
            </div>

            <div>
              <p className="font-semibold text-slate-800 mb-2">Site Photo Verification</p>
              <div className="grid grid-cols-3 gap-2.5">
                {Array.from({ length: selected.photoCount }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-20 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400"
                  >
                    <Camera className="w-4 h-4 mb-1" />
                    <span className="text-[10px]">Photo #{idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* New Inspection Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Log Quality Inspection">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Cleaning Job</label>
              <Select value={form.jobId} onValueChange={(v) => setForm({ ...form, jobId: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {jobs.map((j) => (
                    <SelectItem key={j.id} value={j.id}>#{j.id} — {j.clientName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Inspector</label>
              <Select value={form.inspectorName} onValueChange={(v) => setForm({ ...form, inspectorName: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {staff.map((s) => (
                    <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Cleaning Checklist</label>
            <div className="space-y-2">
              {form.checklist.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className="w-full flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left text-xs cursor-pointer"
                >
                  {item.passed ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                  <span className={item.passed ? 'text-slate-800 font-medium' : 'text-slate-500'}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Inspector Notes</label>
            <Textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl cursor-pointer">
              Submit Inspection
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
