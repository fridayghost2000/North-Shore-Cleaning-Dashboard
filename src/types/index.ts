export type ModuleId =
  | 'dashboard'
  | 'scheduling'
  | 'jobs'
  | 'clients'
  | 'properties'
  | 'services'
  | 'staff'
  | 'inspections'
  | 'inventory'
  | 'invoices'
  | 'reports'
  | 'settings';

export type JobStatus = 'Completed' | 'In Progress' | 'Scheduled' | 'Pending' | 'Cancelled';

export type RecurrenceType = 'One-time' | 'Daily' | 'Weekly' | 'Bi-weekly' | 'Monthly';

export interface CleaningJob {
  id: string;
  clientId: string;
  clientName: string;
  propertyId: string;
  propertyName: string;
  address: string;
  serviceId: string;
  serviceName: string;
  date: string; // YYYY-MM-DD
  time: string;
  duration: string;
  status: JobStatus;
  assignedStaffId: string;
  assignedTo: string;
  amount: number;
  recurrence: RecurrenceType;
  notes?: string;
}

export interface ClientNote {
  id: string;
  author: string;
  date: string;
  text: string;
}

export interface Client {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  industry: string;
  status: 'Active' | 'Inactive';
  joinedDate: string;
  totalSpent: number;
  notes: ClientNote[];
}

export interface Property {
  id: string;
  clientId: string;
  clientName: string;
  name: string;
  address: string;
  buildingType: 'Office' | 'Commercial' | 'Medical' | 'Retail' | 'Industrial' | 'Residential';
  sqft: number;
  floors: number;
  assignedTeamId: string;
  assignedTeamName: string;
  cleaningRequirements: string[];
  accessInstructions: string;
  status: 'Active' | 'Maintenance';
}

export interface CleaningService {
  id: string;
  name: string;
  category: 'Commercial' | 'Specialty' | 'Sanitation' | 'Residential';
  description: string;
  basePrice: number;
  pricingUnit: 'per visit' | 'per hour' | 'per sq ft';
  duration: string;
  active: boolean;
  popularity: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Lead Cleaner' | 'Cleaning Specialist' | 'Supervisor' | 'Floor Technician';
  email: string;
  phone: string;
  teamId: string;
  teamName: string;
  availability: 'Available' | 'On Job' | 'Off Duty' | 'On Leave';
  rating: number;
  completedJobs: number;
  hourlyRate: number;
}

export interface Team {
  id: string;
  name: string;
  leadId: string;
  leadName: string;
  memberIds: string[];
  zone: string;
  activeJobs: number;
}

export interface ChecklistItem {
  id: string;
  label: string;
  passed: boolean;
}

export interface Inspection {
  id: string;
  jobId: string;
  propertyName: string;
  clientName: string;
  inspectorName: string;
  date: string;
  score: number;
  status: 'Passed' | 'Needs Attention' | 'Pending';
  checklist: ChecklistItem[];
  notes: string;
  photoCount: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: 'Chemicals' | 'Equipment' | 'Paper Goods' | 'Safety Gear';
  quantity: number;
  minThreshold: number;
  unit: string;
  unitCost: number;
  supplier: string;
  lastRestocked: string;
}

export interface InvoiceLineItem {
  description: string;
  qty: number;
  rate: number;
}

export interface Invoice {
  id: string;
  clientId: string;
  clientName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  paymentMethod?: string;
  items: InvoiceLineItem[];
}

export interface ActivityItem {
  id: string;
  type: 'completed' | 'scheduled' | 'paid' | 'client';
  message: string;
  timeAgo: string;
}

export interface BusinessSettings {
  businessName: string;
  email: string;
  phone: string;
  address: string;
  taxRate: number;
  currency: string;
  invoicePrefix: string;
  paymentTermsDays: number;
  workingHours: {
    day: string;
    open: string;
    close: string;
    enabled: boolean;
  }[];
  notifications: {
    jobAssigned: boolean;
    jobCompleted: boolean;
    lowStockAlert: boolean;
    invoiceOverdue: boolean;
    dailySummary: boolean;
  };
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
