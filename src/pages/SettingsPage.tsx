import React, { useState } from 'react';
import { Bell, Building, Clock, CreditCard, Save, Sliders } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

export function SettingsPage() {
  const { settings, setSettings, showToast } = useDashboard();
  const [tab, setTab] = useState<'profile' | 'hours' | 'invoice' | 'notifications'>('profile');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('success', 'Settings Saved', 'Your business preferences have been updated locally.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage North Shore Cleaning profile, working hours, invoicing, and alerts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Nav */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-2 sm:p-3 shadow-2xs self-start flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1">
          {[
            { id: 'profile', label: 'Business Profile', icon: Building },
            { id: 'hours', label: 'Working Hours', icon: Clock },
            { id: 'invoice', label: 'Invoice Preferences', icon: CreditCard },
            { id: 'notifications', label: 'Notifications', icon: Bell },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex-shrink-0 lg:w-full flex items-center gap-2.5 lg:gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25'
                    : 'text-slate-600 hover:bg-blue-50/70 hover:text-blue-700'
                }`}
              >
                <Icon className={`w-4 h-4 ${tab === item.id ? 'text-white' : 'text-blue-500'}`} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Settings Panel */}
        <form onSubmit={handleSave} className="lg:col-span-9 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
          {tab === 'profile' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Sliders className="w-4 h-4 text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">Business Profile</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Business Name</label>
                  <input
                    type="text"
                    value={settings.businessName}
                    onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Currency</label>
                  <Select value={settings.currency} onValueChange={(v) => setSettings({ ...settings, currency: v })}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="CAD">CAD ($)</SelectItem>
                      <SelectItem value="AUD">AUD ($)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Office Address</label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'hours' && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">Operating Hours</h2>
              <div className="space-y-2.5">
                {settings.workingHours.map((wh, idx) => (
                  <div key={wh.day} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 text-xs">
                    <label className="flex items-center gap-2.5 font-semibold text-slate-800 w-32 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={wh.enabled}
                        onChange={(e) => {
                          const updated = [...settings.workingHours];
                          updated[idx] = { ...wh, enabled: e.target.checked };
                          setSettings({ ...settings, workingHours: updated });
                        }}
                        className="rounded text-blue-600"
                      />
                      {wh.day}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        disabled={!wh.enabled}
                        value={wh.open}
                        onChange={(e) => {
                          const updated = [...settings.workingHours];
                          updated[idx] = { ...wh, open: e.target.value };
                          setSettings({ ...settings, workingHours: updated });
                        }}
                        className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg disabled:opacity-40"
                      />
                      <span className="text-slate-400">to</span>
                      <input
                        type="time"
                        disabled={!wh.enabled}
                        value={wh.close}
                        onChange={(e) => {
                          const updated = [...settings.workingHours];
                          updated[idx] = { ...wh, close: e.target.value };
                          setSettings({ ...settings, workingHours: updated });
                        }}
                        className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg disabled:opacity-40"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'invoice' && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">Invoice Preferences</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Invoice Prefix</label>
                  <input
                    type="text"
                    value={settings.invoicePrefix}
                    onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.taxRate}
                    onChange={(e) => setSettings({ ...settings, taxRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Payment Terms (Days)</label>
                  <input
                    type="number"
                    value={settings.paymentTermsDays}
                    onChange={(e) => setSettings({ ...settings, paymentTermsDays: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">Notification Preferences</h2>
              <div className="space-y-3">
                {[
                  { key: 'jobAssigned', label: 'Notify staff when a new job is assigned' },
                  { key: 'jobCompleted', label: 'Send alert when a job is marked completed' },
                  { key: 'lowStockAlert', label: 'Low inventory threshold warnings' },
                  { key: 'invoiceOverdue', label: 'Overdue invoice reminders' },
                  { key: 'dailySummary', label: 'Daily operations email summary' },
                ].map((item) => {
                  const k = item.key as keyof typeof settings.notifications;
                  return (
                    <label
                      key={item.key}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 text-xs font-medium text-slate-800 cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={settings.notifications[k]}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, [k]: e.target.checked },
                          })
                        }
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
