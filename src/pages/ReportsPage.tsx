import { useState } from 'react';
import { Calendar, Download, Star, TrendingUp, Users } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { RevenueAreaChart, SimpleBarChart } from '../components/ui/Charts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

export function ReportsPage() {
  const { staff, services, showToast } = useDashboard();
  const [dateRange, setDateRange] = useState<'Last 30 Days' | 'Last Quarter' | 'Year to Date'>('Last 30 Days');

  const chartData =
    dateRange === 'Last 30 Days'
      ? [
          { label: 'Week 1', value: 11200 },
          { label: 'Week 2', value: 14100 },
          { label: 'Week 3', value: 15900 },
          { label: 'Week 4', value: 18450 },
        ]
      : dateRange === 'Last Quarter'
      ? [
          { label: 'Sep', value: 14800 },
          { label: 'Oct', value: 16900 },
          { label: 'Nov', value: 18450 },
        ]
      : [
          { label: 'Q1', value: 12100 },
          { label: 'Q2', value: 14500 },
          { label: 'Q3', value: 16800 },
          { label: 'Q4', value: 18450 },
        ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Reports & Analytics</h1>
          <p className="text-sm text-slate-500 mt-0.5">Analyze revenue trends, staff efficiency, and client growth.</p>
        </div>

        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={(v) => setDateRange(v as typeof dateRange)}>
            <SelectTrigger className="w-[155px]">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Last 30 Days">Last 30 Days</SelectItem>
              <SelectItem value="Last Quarter">Last Quarter</SelectItem>
              <SelectItem value="Year to Date">Year to Date</SelectItem>
            </SelectContent>
          </Select>
          <button
            onClick={() => showToast('info', 'Report Exported', `Downloaded NorthShore_${dateRange.replace(/\s+/g, '_')}.csv`)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Top KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Revenue Growth</p>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">+15.4%</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">$18,450 current period</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Jobs Completed</p>
            <Star className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">142</p>
          <p className="text-xs text-slate-500 mt-1">98.2% on-time completion</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Client Retention</p>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">96.5%</p>
          <p className="text-xs text-blue-600 font-medium mt-1">+14 new corporate clients</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Revenue Trajectory ({dateRange})</h2>
          <RevenueAreaChart data={chartData} />
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Revenue by Service Category</h2>
          <SimpleBarChart
            data={services.slice(0, 5).map((s, idx) => ({
              label: s.name,
              value: s.basePrice * (18 - idx * 2),
              color: ['#2563EB', '#3B82F6', '#0EA5E9', '#6366F1', '#8B5CF6'][idx],
            }))}
          />
        </div>
      </div>

      {/* Staff Performance Leaderboard */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Staff Performance & Quality Ratings</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.map((m) => (
            <div key={m.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">{m.name}</p>
                <p className="text-xs text-slate-500">{m.teamName} • {m.completedJobs} jobs</p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {m.rating}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
