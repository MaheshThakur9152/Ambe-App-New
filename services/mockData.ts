
import { Employee, Invoice, Site, AttendanceRecord, DashboardStats, InvoiceItem } from '../types';

export const MOCK_SITES: Site[] = [
  { 
    id: 's1', 
    name: 'Ajmera Manhattan', 
    location: 'Bhakti Park wadala Mumbai-40037', 
    activeWorkers: 8,
    latitude: 19.0269, 
    longitude: 72.8777,
    geofenceRadius: 200,
    clientName: 'M/S. AJMERA REALTY & INFRA INDIA LTD',
    clientGstin: '27AAACS7866F1Z2',
    clientContact: '+91 99875 23683',
    clientEmail: 'akash@ajmera.com'
  },
  { 
    id: 's2', 
    name: 'Bhakti Park', 
    location: 'Wadala', 
    activeWorkers: 5,
    latitude: 19.0237,
    longitude: 72.8804,
    geofenceRadius: 200,
    clientName: 'M/S. BHAKTI PARK RESIDENCY',
    clientContact: '+91 98765 43210',
    clientGstin: '27ABCDE1234F1Z5'
  },
  { 
    id: 's3', 
    name: 'Lodha Park', 
    location: 'Lower Parel', 
    activeWorkers: 12,
    latitude: 19.0028,
    longitude: 72.8306,
    geofenceRadius: 300,
    clientName: 'M/S. LODHA GROUP',
    clientContact: '+91 11223 34455'
  },
];

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'e1', biometricCode: '3762', name: 'Mohit Yadav', role: 'Key Supervisor', siteId: 's1', photoUrl: 'https://picsum.photos/100/100?random=1', weeklyOff: 'Sunday', status: 'Active', joiningDate: '2025-01-15' },
  { id: 'e2', biometricCode: '3763', name: 'Rajesh Kumar', role: 'Janitor', siteId: 's1', photoUrl: 'https://picsum.photos/100/100?random=2', weeklyOff: 'Monday', status: 'Active', joiningDate: '2025-01-20' },
  { id: 'e3', biometricCode: '3764', name: 'Anita Singh', role: 'Janitor', siteId: 's1', photoUrl: 'https://picsum.photos/100/100?random=3', weeklyOff: 'Tuesday', status: 'Active', joiningDate: '2025-02-01' },
  { id: 'e4', biometricCode: '3765', name: 'Vikram Malhotra', role: 'Security', siteId: 's2', photoUrl: 'https://picsum.photos/100/100?random=4', weeklyOff: 'Sunday', status: 'Active', joiningDate: '2025-01-10' },
  { id: 'e5', biometricCode: '3680', name: 'Bala Ram', role: 'Janitor', siteId: 's1', photoUrl: 'https://picsum.photos/100/100?random=5', weeklyOff: 'Sunday', status: 'Active', joiningDate: '2024-11-01' },
];

export const MOCK_INVOICES: Invoice[] = [
  { 
    id: 'inv1', 
    invoiceNo: 'ASF/P/25-26/026', 
    siteId: 's1', 
    siteName: 'Ajmera Manhattan', 
    billingPeriod: 'Oct 2025', 
    amount: 59000, 
    subTotal: 50000,
    managementRate: 7,
    managementAmount: 3500, 
    materialCharges: 0,
    taxableAmount: 50000, 
    cgst: 4500,
    sgst: 4500,
    status: 'Unpaid', 
    dueDate: '2025-11-15', 
    generatedDate: '2025-11-01',
    items: [
      { id: '1', description: 'Key Supervisor', hsn: '9985', rate: 25000, days: 62, persons: 2, amount: 50000 },
      { id: '2', description: 'Overtime in hours (Key Supervisor)', hsn: '9985', rate: 0, days: 0, persons: 0, amount: 0 }
    ]
  },
  { 
    id: 'inv2', 
    invoiceNo: 'ASF/P/25-26/025', 
    siteId: 's2', 
    siteName: 'Bhakti Park', 
    billingPeriod: 'Oct 2025', 
    amount: 42500, 
    subTotal: 36016.95,
    managementRate: 7,
    materialCharges: 0,
    taxableAmount: 36016.95,
    cgst: 3241.52,
    sgst: 3241.52,
    status: 'Paid', 
    dueDate: '2025-11-15', 
    generatedDate: '2025-11-01',
    items: [
       { id: '1', description: 'Housekeeping Services', hsn: '9985', rate: 18000, days: 30, persons: 2, amount: 36016.95 }
    ]
  },
];

export const MOCK_STATS: DashboardStats = {
  totalUnpaid: 184000,
  activeSites: 12,
  totalWorkers: 87,
  revenue: 1850000
};

export const CHART_DATA = [
  { name: 'Jul', revenue: 120000 },
  { name: 'Aug', revenue: 150000 },
  { name: 'Sep', revenue: 180000 },
  { name: 'Oct', revenue: 140000 },
  { name: 'Nov', revenue: 185000 },
];

// --- Simulated Backend Logic using LocalStorage ---
const ATTENDANCE_KEY = 'server_attendance_db';
const INVOICES_KEY = 'server_invoices_db';
const EMPLOYEES_KEY = 'server_employees_db';
const SITES_KEY = 'server_sites_db';

export const getSharedAttendanceData = (): AttendanceRecord[] => {
  try {
    const data = localStorage.getItem(ATTENDANCE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const syncAttendanceData = (localRecords: AttendanceRecord[]): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const currentServerData = getSharedAttendanceData();
      const mergedMap = new Map<string, AttendanceRecord>();
      
      currentServerData.forEach(rec => mergedMap.set(`${rec.employeeId}_${rec.date}`, rec));
      
      localRecords.forEach(rec => {
        const syncedRec = { ...rec, isSynced: true, isLocked: true };
        mergedMap.set(`${rec.employeeId}_${rec.date}`, syncedRec);
      });

      const newServerData = Array.from(mergedMap.values());
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(newServerData));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};

// Allows Admin to manually set attendance
export const updateAttendanceRecord = (record: AttendanceRecord): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const currentData = getSharedAttendanceData();
      // Remove existing record for this day/person if exists
      const filtered = currentData.filter(r => !(r.employeeId === record.employeeId && r.date === record.date));
      // Add the new/updated record
      filtered.push(record);
      
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(filtered));
      resolve(true);
    } catch (e) {
      console.error(e);
      resolve(false);
    }
  });
};

// --- INVOICES ---
export const getInvoices = (): Invoice[] => {
  try {
    const data = localStorage.getItem(INVOICES_KEY);
    if (!data) {
      localStorage.setItem(INVOICES_KEY, JSON.stringify(MOCK_INVOICES));
      return MOCK_INVOICES;
    }
    return JSON.parse(data);
  } catch (e) {
    return MOCK_INVOICES;
  }
};

export const addInvoice = (invoice: Invoice): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const current = getInvoices();
      current.unshift(invoice);
      localStorage.setItem(INVOICES_KEY, JSON.stringify(current));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};

export const updateInvoice = (updatedInvoice: Invoice): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const currentInvoices = getInvoices();
      const updatedList = currentInvoices.map(inv => 
        inv.id === updatedInvoice.id ? updatedInvoice : inv
      );
      localStorage.setItem(INVOICES_KEY, JSON.stringify(updatedList));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};

// --- EMPLOYEES ---
export const getEmployees = (): Employee[] => {
  try {
    const data = localStorage.getItem(EMPLOYEES_KEY);
    if (!data) {
      localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(MOCK_EMPLOYEES));
      return MOCK_EMPLOYEES;
    }
    return JSON.parse(data);
  } catch (e) {
    return MOCK_EMPLOYEES;
  }
};

export const addEmployee = (employee: Employee): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const current = getEmployees();
      current.push(employee);
      localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(current));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};

export const updateEmployee = (employee: Employee): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const current = getEmployees();
      const updated = current.map(e => e.id === employee.id ? employee : e);
      localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(updated));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};

export const deleteEmployee = (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const current = getEmployees();
      const updated = current.filter(e => e.id !== id);
      localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(updated));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};

// --- SITES ---
export const getSites = (): Site[] => {
  try {
    const data = localStorage.getItem(SITES_KEY);
    if (!data) {
      localStorage.setItem(SITES_KEY, JSON.stringify(MOCK_SITES));
      return MOCK_SITES;
    }
    return JSON.parse(data);
  } catch (e) {
    return MOCK_SITES;
  }
};

export const addSite = (site: Site): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const current = getSites();
      current.push(site);
      localStorage.setItem(SITES_KEY, JSON.stringify(current));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};

export const updateSite = (site: Site): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const current = getSites();
      const updated = current.map(s => s.id === site.id ? site : s);
      localStorage.setItem(SITES_KEY, JSON.stringify(updated));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};

export const deleteSite = (id: string): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const current = getSites();
      const updated = current.filter(s => s.id !== id);
      localStorage.setItem(SITES_KEY, JSON.stringify(updated));
      resolve(true);
    } catch (e) {
      resolve(false);
    }
  });
};
