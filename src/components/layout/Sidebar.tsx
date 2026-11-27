import {
  BarChart3,
  Building2,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  Home,
  LayoutGrid,
  Package,
  ShieldCheck,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';
import type { ModuleId } from '../../types';

interface NavItem {
  id: ModuleId;
  label: string;
  icon: typeof Home;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'scheduling', label: 'Job Scheduling', icon: CalendarDays },
  { id: 'jobs', label: 'Cleaning Jobs', icon: ClipboardCheck },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'properties', label: 'Properties & Sites', icon: Building2 },
  { id: 'services', label: 'Services', icon: LayoutGrid },
  { id: 'staff', label: 'Staff & Teams', icon: UsersRound },
  { id: 'inspections', label: 'Inspections & Quality', icon: ShieldCheck },
  { id: 'inventory', label: 'Inventory & Supplies', icon: Package },
  { id: 'invoices', label: 'Invoices & Payments', icon: CreditCard },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed?: boolean;
}

export function Sidebar({ mobileOpen, onCloseMobile, collapsed = false }: SidebarProps) {
  const { activeModule, setActiveModule } = useDashboard();

  const handleNav = (id: ModuleId) => {
    setActiveModule(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen bg-white border-r border-slate-200/80 text-slate-800 flex flex-col justify-between transition-all duration-200 ease-out lg:translate-x-0 ${
          collapsed ? 'w-64 lg:w-[72px]' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Top Brand + Nav */}
        <div className="flex flex-col flex-1 min-h-0">
          {/* Logo Header */}
          <div className={`pt-5 pb-4 border-b border-slate-100 ${collapsed ? 'px-2.5' : 'px-4'}`}>
            <div className="relative flex items-center justify-center py-1">
              <button
                onClick={onCloseMobile}
                className="lg:hidden absolute right-0 top-0 p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src="/logo.png"
                alt="North Shore Cleaning Systems Inc."
                className={`object-contain transition-all ${
                  collapsed ? 'lg:h-8 lg:w-10 w-full max-h-12' : 'w-full max-h-12'
                }`}
              />
            </div>
          </div>

          {/* Navigation List */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
                    collapsed ? 'lg:justify-center lg:px-0 px-3.5 py-2.5' : 'px-3.5 py-2.5'
                  } ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Pinned Admin Profile */}
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={() => handleNav('settings')}
            title={collapsed ? 'Admin (Settings)' : undefined}
            className={`w-full flex items-center gap-3 rounded-xl p-2 transition-all cursor-pointer ${
              collapsed ? 'lg:justify-center' : ''
            } ${
              activeModule === 'settings'
                ? 'bg-blue-50 ring-1 ring-blue-200'
                : 'hover:bg-slate-100/80'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 shadow-xs">
              AD
            </div>
            <div className={`min-w-0 text-left ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="text-xs font-semibold text-slate-900 truncate">Admin</p>
              <p className="text-[11px] text-slate-500 truncate">North Shore Cleaning</p>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
