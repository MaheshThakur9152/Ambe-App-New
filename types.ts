
export type Role = 'supervisor' | 'admin' | 'boss';

export interface User {
  userId: string;
  name: string;
  role: Role;
  assignedSites?: string[];
  email: string;
}

export interface Site {
  id: string;
  name: string; // Project Name
  location: string; // Address
  activeWorkers: number;
  latitude: number; // Geofence center
  longitude: number; // Geofence center
  geofenceRadius: number; // In meters
  
  // Detailed Client Info
  clientName?: string;
  clientGstin?: string;
  clientEmail?: string;
  clientContact?: string;
}

export interface Employee {
  id: string;
  biometricCode: string;
  name: string;
  role: 'Janitor' | 'Key Supervisor' | 'Security';
  siteId: string;
  photoUrl: string;
  weeklyOff: string;
  status: 'Active' | 'Inactive';
  joiningDate: string;
}

export type AttendanceStatus = 'P' | 'A' | 'W/O' | 'HD' | 'Leave';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  checkInTime?: string;
  photoUrl?: string; // Base64 string
  location?: { lat: number; lng: number };
  isSynced: boolean;
  isLocked: boolean; // Prevents editing after sync
  remarks?: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  hsn: string;
  rate: number;
  days: number;
  persons: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  siteId: string;
  siteName: string;
  billingPeriod: string;
  items: InvoiceItem[]; // Detailed line items
  
  // Calculation Fields
  subTotal: number;
  managementRate?: number; // Percentage (e.g., 7)
  managementAmount?: number; // Calculated
  materialCharges?: number; // Fixed amount
  taxableAmount?: number; // Base for Tax
  
  cgst: number;
  sgst: number;
  amount: number; // Grand Total
  
  status: 'Paid' | 'Unpaid';
  dueDate: string;
  generatedDate: string;
}

export interface DashboardStats {
  totalUnpaid: number;
  activeSites: number;
  totalWorkers: number;
  revenue: number;
}
