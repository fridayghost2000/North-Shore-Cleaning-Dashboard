import React, { useState } from 'react';
import { Mail, MapPin, Phone, Plus, Star, UsersRound } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import type { StaffMember } from '../types';

export function StaffTeamsPage() {
  const { staff, setStaff, teams, jobs, showToast } = useDashboard();
  const [tab, setTab] = useState<'staff' | 'teams'>('staff');
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    role: 'Cleaning Specialist' as StaffMember['role'],
    email: '',
    phone: '',
    teamId: teams[0]?.id ?? 'TM-01',
    hourlyRate: 25,
  });

  const handleAvailabilityChange = (id: string, availability: StaffMember['availability']) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, availability } : s)));
    showToast('success', 'Availability Updated');
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const team = teams.find((t) => t.id === form.teamId)!;
    const newMember: StaffMember = {
      id: `ST-0${staff.length + 1}`,
      name: form.name,
      role: form.role,
      email: form.email,
      phone: form.phone || '(415) 555-1099',
      teamId: team.id,
      teamName: team.name,
      availability: 'Available',
      rating: 5.0,
      completedJobs: 0,
      hourlyRate: Number(form.hourlyRate),
    };
    setStaff((prev) => [newMember, ...prev]);
    showToast('success', 'Staff Member Added', `${form.name} joined ${team.name}.`);
    setIsAddOpen(false);
    setForm({ name: '', role: 'Cleaning Specialist', email: '', phone: '', teamId: teams[0]?.id ?? 'TM-01', hourlyRate: 25 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Staff & Teams</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage employee availability, performance ratings, and crew zones.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
            <button
              onClick={() => setTab('staff')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                tab === 'staff' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Staff Directory ({staff.length})
            </button>
            <button
              onClick={() => setTab('teams')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                tab === 'teams' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Teams ({teams.length})
            </button>
          </div>
          <Button onClick={() => setIsAddOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Staff
          </Button>
        </div>
      </div>

      {tab === 'staff' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {staff.map((member) => (
            <Card
              key={member.id}
              onClick={() => setSelectedStaff(member)}
              className="p-5 hover:shadow-md hover:border-blue-200 transition cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center shadow-xs">
                    {member.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{member.name}</h3>
                    <p className="text-xs text-slate-500">{member.role} • {member.teamName}</p>
                  </div>
                </div>
                <StatusBadge status={member.availability} />
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /> {member.email}</p>
                <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> {member.phone}</p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {member.rating}
                </span>
                <span className="text-slate-500">{member.completedJobs} jobs completed</span>
                <span className="font-semibold text-slate-800">${member.hourlyRate}/hr</span>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {teams.map((team) => {
            const members = staff.filter((s) => s.teamId === team.id);
            return (
              <div key={team.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                      <UsersRound className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{team.name}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {team.zone}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
                    {team.activeJobs} active jobs
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase mb-2">Team Members ({members.length})</p>
                  <div className="space-y-2">
                    {members.map((m) => (
                      <div key={m.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                        <div>
                          <p className="font-semibold text-slate-800">{m.name}</p>
                          <p className="text-[11px] text-slate-500">{m.role}</p>
                        </div>
                        <StatusBadge status={m.availability} showIcon={false} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Employee Details Modal */}
      <Modal
        isOpen={!!selectedStaff}
        onClose={() => setSelectedStaff(null)}
        title={selectedStaff?.name ?? ''}
        subtitle={`${selectedStaff?.role} • ${selectedStaff?.teamName}`}
      >
        {selectedStaff && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50">
              <span className="font-medium text-slate-600">Availability Status</span>
              <Select
                value={selectedStaff.availability}
                onValueChange={(v) => {
                  const val = v as StaffMember['availability'];
                  handleAvailabilityChange(selectedStaff.id, val);
                  setSelectedStaff({ ...selectedStaff, availability: val });
                }}
              >
                <SelectTrigger className="w-[145px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="On Job">On Job</SelectItem>
                  <SelectItem value="Off Duty">Off Duty</SelectItem>
                  <SelectItem value="On Leave">On Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <p className="font-semibold text-slate-800 mb-2">Assigned Jobs</p>
              <div className="space-y-2">
                {jobs.filter((j) => j.assignedStaffId === selectedStaff.id).map((j) => (
                  <div key={j.id} className="p-3 rounded-xl border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">#{j.id} — {j.clientName}</p>
                      <p className="text-slate-500">{j.date} at {j.time}</p>
                    </div>
                    <StatusBadge status={j.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Staff Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Staff Member">
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as StaffMember['role'] })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cleaning Specialist">Cleaning Specialist</SelectItem>
                  <SelectItem value="Lead Cleaner">Lead Cleaner</SelectItem>
                  <SelectItem value="Supervisor">Supervisor</SelectItem>
                  <SelectItem value="Floor Technician">Floor Technician</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Team</label>
              <Select value={form.teamId} onValueChange={(v) => setForm({ ...form, teamId: v })}>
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
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl cursor-pointer">
              Add Member
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
