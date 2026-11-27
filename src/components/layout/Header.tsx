import { useEffect, useRef, useState } from 'react';
import { Bell, LogOut, Menu, PanelLeft } from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

export function Header({ onOpenMobileMenu, onToggleSidebar, sidebarCollapsed }: HeaderProps) {
  const { activity, showToast, requestConfirm } = useDashboard();
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowNotifs(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setShowNotifs(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur border-b border-slate-200/80 pl-2 pr-3 sm:pl-2.5 sm:pr-4 lg:pl-3 lg:pr-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={onToggleSidebar}
          className="hidden lg:inline-flex p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <PanelLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Go to Website */}
        <button
          type="button"
          onClick={() => showToast('info', 'Public Website', 'Opening North Shore Cleaning public website...')}
          className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-xs font-semibold text-slate-700 transition cursor-pointer whitespace-nowrap"
        >
          Go to Website
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs((v) => !v)}
            className="relative w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-slate-600 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white" />
          </button>

          {showNotifs && (
            <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-auto sm:mt-2 sm:w-80 bg-white rounded-xl border border-slate-200 shadow-xl py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">Notifications</span>
                <span className="text-[11px] text-blue-600 font-medium">3 unread</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {activity.slice(0, 4).map((item) => (
                  <div key={item.id} className="px-4 py-2.5 hover:bg-slate-50">
                    <p className="text-xs text-slate-800">{item.message}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.timeAgo}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Logout Icon */}
        <button
          type="button"
          onClick={() =>
            requestConfirm({
              title: 'Log out of Admin Dashboard?',
              message: 'You are about to sign out of the North Shore Cleaning admin session.',
              confirmLabel: 'Log Out',
              onConfirm: () => showToast('info', 'Signed Out', 'Demo session logged out.'),
            })
          }
          className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-500 hover:text-rose-600 flex items-center justify-center transition cursor-pointer"
          aria-label="Log out"
          title="Log out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
