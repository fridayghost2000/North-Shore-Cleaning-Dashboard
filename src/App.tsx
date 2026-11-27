import { useState } from 'react';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ToastContainer } from './components/ui/ToastContainer';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { DashboardPage } from './pages/DashboardPage';
import { JobSchedulingPage } from './pages/JobSchedulingPage';
import { CleaningJobsPage } from './pages/CleaningJobsPage';
import { ClientsPage } from './pages/ClientsPage';
import { PropertiesPage } from './pages/PropertiesPage';
import { ServicesPage } from './pages/ServicesPage';
import { StaffTeamsPage } from './pages/StaffTeamsPage';
import { InspectionsPage } from './pages/InspectionsPage';
import { InventoryPage } from './pages/InventoryPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

function DashboardShell() {
  const { activeModule } = useDashboard();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderPage = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardPage />;
      case 'scheduling':
        return <JobSchedulingPage />;
      case 'jobs':
        return <CleaningJobsPage />;
      case 'clients':
        return <ClientsPage />;
      case 'properties':
        return <PropertiesPage />;
      case 'services':
        return <ServicesPage />;
      case 'staff':
        return <StaffTeamsPage />;
      case 'inspections':
        return <InspectionsPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'invoices':
        return <InvoicesPage />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-800 flex">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        collapsed={sidebarCollapsed}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        }`}
      >
        <Header
          onOpenMobileMenu={() => setMobileOpen(true)}
          onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
          sidebarCollapsed={sidebarCollapsed}
        />
        <main className="flex-1 pl-2 pr-3 py-3 sm:pl-2.5 sm:pr-4 sm:py-3.5 lg:pl-3 lg:pr-4 lg:py-4 w-full">
          {renderPage()}
        </main>
      </div>

      <ToastContainer />
      <ConfirmDialog />
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <DashboardShell />
    </DashboardProvider>
  );
}
