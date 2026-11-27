import { useState } from 'react';
import {
  ArrowRight,
  BarChart2,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  MapPin,
  MoreVertical,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { StatusBadge } from '../components/ui/Badge';
import { JobStatusDonutChart, RevenueAreaChart } from '../components/ui/Charts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const revenueDatasets: Record<string, { label: string; value: number }[]> = {
  '7D': [
    { label: 'Mon', value: 11200 },
    { label: 'Tue', value: 13400 },
    { label: 'Wed', value: 12100 },
    { label: 'Thu', value: 15800 },
    { label: 'Fri', value: 16400 },
    { label: 'Sat', value: 14900 },
    { label: 'Sun', value: 18450 },
  ],
  '30D': [
    { label: 'Oct 1', value: 6800 },
    { label: 'Oct 3', value: 9400 },
    { label: 'Oct 5', value: 8200 },
    { label: 'Oct 7', value: 10500 },
    { label: 'Oct 9', value: 11800 },
    { label: 'Oct 11', value: 13900 },
    { label: 'Oct 14', value: 10200 },
    { label: 'Oct 17', value: 13400 },
    { label: 'Oct 19', value: 12100 },
    { label: 'Oct 21', value: 10400 },
    { label: 'Oct 24', value: 12200 },
    { label: 'Oct 27', value: 15100 },
    { label: 'Oct 30', value: 18450 },
  ],
  '3M': [
    { label: 'Sep W1', value: 12400 },
    { label: 'Sep W3', value: 14200 },
    { label: 'Oct W1', value: 15100 },
    { label: 'Oct W3', value: 16800 },
    { label: 'Nov W1', value: 17300 },
    { label: 'Nov W4', value: 18450 },
  ],
  '1Y': [
    { label: 'Jan', value: 9200 },
    { label: 'Mar', value: 11400 },
    { label: 'May', value: 13800 },
    { label: 'Jul', value: 15200 },
    { label: 'Sep', value: 16900 },
    { label: 'Nov', value: 18450 },
  ],
};

export function DashboardPage() {
  const { jobs, clients, properties, activity, setActiveModule, setJobs, showToast, addActivity } = useDashboard();
  const [chartRange, setChartRange] = useState<'7D' | '30D' | '3M' | '1Y'>('30D');
  const [datePeriod, setDatePeriod] = useState('This Month');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const completedCount = jobs.filter((j) => j.status === 'Completed').length;
  const inProgressCount = jobs.filter((j) => j.status === 'In Progress').length;
  const scheduledCount = jobs.filter((j) => j.status === 'Scheduled').length;
  const todayJobs = jobs.filter((j) => j.date === '2026-11-27');
  const upcomingJobs = jobs.filter((j) => j.date > '2026-11-27').slice(0, 3);

  const kpiCards = [
    {
      label: 'Total Clients',
      value: 248 + (clients.length - 7),
      change: '↑ 12%',
      icon: Users,
      iconBg: 'bg-blue-50 text-blue-600',
      cardTint: 'bg-white',
      sparkColor: '#3B82F6',
      points: [12, 16, 14, 21, 19, 25, 29],
    },
    {
      label: 'Properties',
      value: 312 + (properties.length - 5),
      change: '↑ 8%',
      icon: Building2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      cardTint: 'bg-white',
      sparkColor: '#10B981',
      points: [18, 19, 22, 21, 26, 28, 32],
    },
    {
      label: "Today's Jobs",
      value: 36 + (todayJobs.length - 4),
      change: '↑ 5%',
      icon: Calendar,
      iconBg: 'bg-indigo-50 text-indigo-600',
      cardTint: 'bg-white',
      sparkColor: '#6366F1',
      points: [15, 18, 17, 20, 22, 24, 26],
    },
    {
      label: 'In Progress',
      value: 28 + (inProgressCount - 1),
      change: '↑ 3%',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600',
      cardTint: 'bg-amber-50/35',
      sparkColor: '#F59E0B',
      points: [14, 15, 18, 16, 19, 21, 23],
    },
    {
      label: 'Completed',
      value: 142 + (completedCount - 2),
      change: '↑ 10%',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      cardTint: 'bg-emerald-50/30',
      sparkColor: '#10B981',
      points: [20, 24, 23, 29, 31, 36, 40],
    },
    {
      label: 'Monthly Revenue',
      value: '$18,450',
      change: '↑ 15%',
      icon: DollarSign,
      iconBg: 'bg-purple-50 text-purple-600',
      cardTint: 'bg-purple-50/30',
      sparkColor: '#8B5CF6',
      points: [16, 18, 22, 21, 28, 32, 39],
    },
  ];

  const handleMarkComplete = (jobId: string) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status: 'Completed' } : j)));
    addActivity('completed', `Job #${jobId} marked as completed`);
    showToast('success', `Job #${jobId} Completed`, 'Status updated across dashboard.');
    setOpenMenuId(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Welcome back, Admin! Here's what's happening with your cleaning operations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select value={datePeriod} onValueChange={setDatePeriod}>
            <SelectTrigger className="w-[145px]">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="This Month">This Month</SelectItem>
              <SelectItem value="This Week">This Week</SelectItem>
              <SelectItem value="Today">Today</SelectItem>
              <SelectItem value="This Quarter">This Quarter</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`${kpi.cardTint} rounded-2xl border border-slate-200/75 p-3.5 sm:p-4 shadow-2xs hover:shadow-md transition-shadow`}
            >
              <div className="flex items-start gap-2.5 sm:gap-3">
                <div className={`p-2 sm:p-2.5 rounded-xl ${kpi.iconBg} flex-shrink-0`}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">{kpi.value}</p>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5 truncate">{kpi.label}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-emerald-600">{kpi.change}</span>
                <span className="text-[11px] text-slate-400">vs last month</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Row 1: Revenue Overview + Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Revenue Overview */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/75 p-5 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">Revenue Overview</h2>
            </div>

            <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start">
              {(['7D', '30D', '3M', '1Y'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setChartRange(range)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    chartRange === range
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          <RevenueAreaChart data={revenueDatasets[chartRange]} />
        </div>

        {/* Today's Schedule */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/75 p-5 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">Today's Schedule</h2>
            </div>
            <button
              onClick={() => setActiveModule('scheduling')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 flex-1">
            {todayJobs.slice(0, 4).map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100 last:border-b-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-semibold text-slate-500 w-16 flex-shrink-0">{job.time}</span>
                  <div className="w-px h-8 bg-slate-200 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{job.clientName}</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1 truncate mt-0.5">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      {job.address}
                    </p>
                  </div>
                </div>
                <StatusBadge status={job.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Middle Row 2: Recent Activity + Job Status Overview + Upcoming Jobs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
        {/* Recent Activity */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/75 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
            </div>
            <button
              onClick={() => setActiveModule('jobs')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {activity.slice(0, 4).map((act) => {
              const iconConfig = {
                completed: { icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-600' },
                scheduled: { icon: Calendar, cls: 'bg-blue-50 text-blue-600' },
                paid: { icon: CreditCard, cls: 'bg-purple-50 text-purple-600' },
                client: { icon: UserPlus, cls: 'bg-amber-50 text-amber-600' },
              }[act.type];
              const ActIcon = iconConfig.icon;
              return (
                <div key={act.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-1.5 rounded-full ${iconConfig.cls} flex-shrink-0`}>
                      <ActIcon className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-xs text-slate-700 truncate">{act.message}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">{act.timeAgo}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Job Status Overview */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/75 p-5 shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Job Status Overview</h2>
          <JobStatusDonutChart
            totalLabel={312 + (jobs.length - 7)}
            segments={[
              { label: 'Completed', value: 48, color: '#3B82F6' },
              { label: 'In Progress', value: 32, color: '#F59E0B' },
              { label: 'Scheduled', value: 15 + Math.max(0, scheduledCount - 3), color: '#8B5CF6' },
              { label: 'Cancelled', value: 5, color: '#CBD5E1' },
            ]}
          />
        </div>

        {/* Upcoming Jobs */}
        <div className="md:col-span-2 xl:col-span-4 bg-white rounded-2xl border border-slate-200/75 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">Upcoming Jobs</h2>
            </div>
            <button
              onClick={() => setActiveModule('scheduling')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              View Calendar <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {upcomingJobs.map((job) => {
              const d = new Date(job.date + 'T00:00:00');
              const mon = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
              const day = d.getDate();
              return (
                <div key={job.id} className="flex items-center justify-between gap-3 py-1.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-[10px] font-bold text-slate-400 leading-none">{mon}</span>
                      <span className="text-sm font-bold text-slate-800 leading-tight">{day}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{job.clientName}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {job.serviceName} • {job.time}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={job.status} showIcon={false} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Cleaning Jobs Table + Promo Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-9 bg-white rounded-2xl border border-slate-200/75 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">Recent Cleaning Jobs</h2>
            </div>
            <button
              onClick={() => setActiveModule('jobs')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Job ID</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Property</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Assigned To</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {jobs.slice(0, 4).map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-semibold text-slate-600">#{job.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{job.clientName}</td>
                    <td className="py-3 px-4 text-slate-600">{job.propertyName}</td>
                    <td className="py-3 px-4 text-slate-600">{job.serviceName}</td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {job.date} • {job.time}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                          {job.assignedTo
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <span className="text-slate-700 font-medium whitespace-nowrap">{job.assignedTo}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right relative">
                      <button
                        onClick={() => setOpenMenuId(openMenuId === job.id ? null : job.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                        aria-label="Job actions"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenuId === job.id && (
                        <div className="absolute right-4 mt-1 w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-20 text-left">
                          <button
                            onClick={() => {
                              setActiveModule('jobs');
                              setOpenMenuId(null);
                            }}
                            className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            View Details
                          </button>
                          {job.status !== 'Completed' && (
                            <button
                              onClick={() => handleMarkComplete(job.id)}
                              className="w-full px-3 py-1.5 text-xs text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                            >
                              Mark Completed
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Clean Spaces. Productive Teams. Promo Card */}
        <div className="xl:col-span-3 relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white p-6 flex flex-col justify-between shadow-md shadow-blue-500/20">
          <div className="relative z-10">
            <h3 className="text-lg font-bold leading-snug">
              Clean Spaces.
              <br />
              Productive Teams.
            </h3>
            <p className="text-xs text-blue-50/90 mt-2.5 leading-relaxed">
              Your trusted cleaning partner for a healthier workplace.
            </p>
          </div>
          <button
            onClick={() => setActiveModule('reports')}
            className="relative z-10 mt-6 inline-flex items-center justify-center gap-2 px-4 py-2 bg-white text-blue-600 hover:bg-blue-50 text-xs font-semibold rounded-xl shadow-sm transition self-start cursor-pointer"
          >
            View Reports <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
