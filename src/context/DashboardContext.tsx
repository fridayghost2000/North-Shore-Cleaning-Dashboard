import React, { createContext, useContext, useState } from 'react';
import type {
  ActivityItem,
  BusinessSettings,
  CleaningJob,
  CleaningService,
  Client,
  Inspection,
  InventoryItem,
  Invoice,
  ModuleId,
  Property,
  StaffMember,
  Team,
  ToastMessage,
} from '../types';
import {
  initialActivity,
  initialClients,
  initialInspections,
  initialInventory,
  initialInvoices,
  initialJobs,
  initialProperties,
  initialServices,
  initialSettings,
  initialStaff,
  initialTeams,
} from '../data/mockData';

interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

interface DashboardContextType {
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  // Data states
  jobs: CleaningJob[];
  setJobs: React.Dispatch<React.SetStateAction<CleaningJob[]>>;
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  properties: Property[];
  setProperties: React.Dispatch<React.SetStateAction<Property[]>>;
  services: CleaningService[];
  setServices: React.Dispatch<React.SetStateAction<CleaningService[]>>;
  staff: StaffMember[];
  setStaff: React.Dispatch<React.SetStateAction<StaffMember[]>>;
  teams: Team[];
  setTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  inspections: Inspection[];
  setInspections: React.Dispatch<React.SetStateAction<Inspection[]>>;
  inventory: InventoryItem[];
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  activity: ActivityItem[];
  addActivity: (type: ActivityItem['type'], message: string) => void;
  settings: BusinessSettings;
  setSettings: React.Dispatch<React.SetStateAction<BusinessSettings>>;

  // Toasts
  toasts: ToastMessage[];
  showToast: (type: ToastMessage['type'], title: string, description?: string) => void;
  dismissToast: (id: string) => void;

  // Confirmation Dialog
  confirmState: ConfirmState;
  requestConfirm: (options: Omit<ConfirmState, 'isOpen'>) => void;
  closeConfirm: () => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');

  const [jobs, setJobs] = useState<CleaningJob[]>(initialJobs);
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [services, setServices] = useState<CleaningService[]>(initialServices);
  const [staff, setStaff] = useState<StaffMember[]>(initialStaff);
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [inspections, setInspections] = useState<Inspection[]>(initialInspections);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [activity, setActivity] = useState<ActivityItem[]>(initialActivity);
  const [settings, setSettings] = useState<BusinessSettings>(initialSettings);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const showToast = (type: ToastMessage['type'], title: string, description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addActivity = (type: ActivityItem['type'], message: string) => {
    setActivity((prev) => [
      { id: `act-${Date.now()}`, type, message, timeAgo: 'Just now' },
      ...prev.slice(0, 7),
    ]);
  };

  const requestConfirm = (options: Omit<ConfirmState, 'isOpen'>) => {
    setConfirmState({ ...options, isOpen: true });
  };

  const closeConfirm = () => {
    setConfirmState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <DashboardContext.Provider
      value={{
        activeModule,
        setActiveModule,
        globalSearch,
        setGlobalSearch,
        jobs,
        setJobs,
        clients,
        setClients,
        properties,
        setProperties,
        services,
        setServices,
        staff,
        setStaff,
        teams,
        setTeams,
        inspections,
        setInspections,
        inventory,
        setInventory,
        invoices,
        setInvoices,
        activity,
        addActivity,
        settings,
        setSettings,
        toasts,
        showToast,
        dismissToast,
        confirmState,
        requestConfirm,
        closeConfirm,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
