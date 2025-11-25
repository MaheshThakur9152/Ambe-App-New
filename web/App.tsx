
import React, { useState, useEffect } from 'react';
import { 
  FileText, Users, Plus, LogOut, Menu, FileSpreadsheet, 
  Edit2, LayoutDashboard, CheckCircle, XCircle, Trash2, 
  Search, CalendarDays, ShieldCheck, Download, Filter, 
  CheckSquare, Square, MapPin, Briefcase, Phone, Mail,
  Save, X
} from 'lucide-react';

import { Invoice, Employee, AttendanceRecord, Site, AttendanceStatus } from '../types';
import { 
  getSharedAttendanceData, getInvoices, 
  updateInvoice, getEmployees, addEmployee, updateEmployee, 
  deleteEmployee, getSites, addSite, updateSite, deleteSite,
  addInvoice, updateAttendanceRecord
} from '../services/mockData';

import EditInvoiceModal from '../components/EditInvoiceModal';
import EditEmployeeModal from '../components/EditEmployeeModal';
import AddSiteModal from '../components/AddSiteModal';

// Helper to dynamic load scripts if they fail to load initially
const loadScript = (src: string) => {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error(`Failed to load script ${src}`));
    document.head.appendChild(script);
  });
};

// Access global variables safely
const getXLSX = async () => {
  if ((window as any).XLSX) return (window as any).XLSX;
  await loadScript('https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js');
  return (window as any).XLSX;
};

const getJSPDF = async () => {
  if ((window as any).jspdf) return (window as any).jspdf;
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  return (window as any).jspdf;
};

const getSaveAs = async () => {
  if ((window as any).saveAs) return (window as any).saveAs;
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js');
  return (window as any).saveAs;
};

interface AdminWebAppProps {
  onExit?: () => void;
}

const AdminWebApp: React.FC<AdminWebAppProps> = ({ onExit }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'invoices' | 'employees' | 'attendance' | 'sites'>('invoices');
  
  // Data State
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);

  // Modals
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  
  const [editingSite, setEditingSite] = useState<Site | null>(null);
  const [showSiteModal, setShowSiteModal] = useState(false);

  // Attendance Manual Edit Modal
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<{
    empId: string;
    empName: string;
    date: string;
    currentStatus: AttendanceStatus | null;
  } | null>(null);
  
  // Filter & Search
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    if (!isAuthenticated) return;
    const loadData = () => {
      setAttendanceData(getSharedAttendanceData());
      setInvoices(getInvoices());
      setEmployees(getEmployees());
      setSites(getSites());
    };
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => { e.preventDefault(); setIsAuthenticated(true); };
  
  const handleLogout = () => {
    setIsAuthenticated(false);
    if (onExit) onExit();
  };

  // --- Logic Handlers ---
  const handleCreateInvoice = () => {
    const newInvoice: Invoice = {
      id: Date.now().toString(),
      invoiceNo: `ASF/P/${new Date().getFullYear()}-${(new Date().getFullYear()+1).toString().slice(-2)}/${(invoices.length+1).toString().padStart(3, '0')}`,
      siteId: '',
      siteName: 'New Project',
      billingPeriod: 'Month 2025',
      items: [],
      subTotal: 0,
      cgst: 0,
      sgst: 0,
      amount: 0,
      status: 'Unpaid',
      dueDate: '',
      generatedDate: new Date().toISOString().split('T')[0],
      managementRate: 7,
      materialCharges: 0
    };
    setEditingInvoice(newInvoice);
    setShowInvoiceModal(true);
  };

  const handleSaveInvoice = async (invoice: Invoice) => {
    const exists = invoices.find(i => i.id === invoice.id);
    if (exists) await updateInvoice(invoice);
    else await addInvoice(invoice);
    setInvoices(getInvoices());
    setShowInvoiceModal(false);
    setEditingInvoice(null);
  };

  const togglePaymentStatus = async (invoice: Invoice) => {
    const updated = { ...invoice, status: invoice.status === 'Paid' ? 'Unpaid' : 'Paid' } as Invoice;
    await updateInvoice(updated);
    setInvoices(getInvoices());
  };

  const handleSaveEmployee = async (emp: Employee) => {
    if (editingEmployee) await updateEmployee(emp); else await addEmployee(emp);
    setEmployees(getEmployees()); setShowEmployeeModal(false); setEditingEmployee(null);
  };
  const handleDeleteEmployee = async (id: string) => {
    if (confirm("Delete employee?")) { await deleteEmployee(id); setEmployees(getEmployees()); }
  };

  const handleSaveSite = async (site: Site) => {
    if (editingSite) await updateSite(site); else await addSite(site);
    setSites(getSites()); setShowSiteModal(false); setEditingSite(null);
  };
  const handleDeleteSite = async (id: string) => {
    if (confirm("Delete site?")) { await deleteSite(id); setSites(getSites()); }
  };

  const handleCellClick = (emp: Employee, day: number) => {
    const dateStr = `2025-11-${day.toString().padStart(2, '0')}`;
    const record = attendanceData.find(r => r.employeeId === emp.id && r.date === dateStr);
    setSelectedAttendance({ empId: emp.id, empName: emp.name, date: dateStr, currentStatus: record ? record.status : null });
    setAttendanceModalOpen(true);
  };

  const saveManualAttendance = async (status: AttendanceStatus) => {
    if (!selectedAttendance) return;
    const record: AttendanceRecord = {
      id: Date.now().toString(), employeeId: selectedAttendance.empId, date: selectedAttendance.date, status: status,
      checkInTime: 'Manual', isSynced: true, isLocked: true, remarks: 'Added by Admin'
    };
    await updateAttendanceRecord(record);
    setAttendanceData(getSharedAttendanceData());
    setAttendanceModalOpen(false);
  };

  // --- PDF GENERATION ---
  const generateInvoicePDF = async (invoice: Invoice) => {
    const jspdf = await getJSPDF();
    if (!jspdf) { alert("PDF library not loaded"); return null; }
    
    const siteDetails = sites.find(s => s.id === invoice.siteId) || sites.find(s => s.name === invoice.siteName);
    const items = invoice.items && invoice.items.length > 0 ? invoice.items : [];
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    const width = 210;
    const margin = 10;

    const line = (x1: number, y1: number, x2: number, y2: number) => doc.line(x1, y1, x2, y2);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("PROFORM INVOICE", width / 2, 10, { align: 'center' });

    doc.rect(margin, 15, width - 20, 270);

    doc.setTextColor(255, 0, 0);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("AMBE SERVICE FACILITIES PRIVATE LIMITED", margin + 2, 22);
    line(margin, 25, width - margin, 25);

    doc.setTextColor(0);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    
    line(130, 25, 130, 55);
    
    let y = 30;
    doc.text("Shop No - 49 A, Ground Floor, Pooja Enclave CHS Ltd,", 12, y); y += 4;
    doc.text("Ganesh Nagar, Kandivali (West), Mumbai 400 067.", 12, y); y += 4;
    doc.text("Contact No: 022 45066566 / 9619607537", 12, y); y += 4;
    doc.text("Email : contact@ambeservice.com / Website : ambeservice.com", 12, y); y += 4;
    doc.text("CIN NO. : U80200MH2023PTC412420", 12, y); y += 4;
    doc.text("GSTIN : 27AAZCA5609F1ZA", 12, y);

    y = 30;
    doc.text(`Proforma Invoice No : ${invoice.invoiceNo}`, 132, y); y += 6;
    doc.text(`Date : ${invoice.generatedDate}`, 132, y); y += 10;
    doc.text(`Billing Period : ${invoice.billingPeriod}`, 132, y);

    line(margin, 55, width - margin, 55);
    line(130, 55, 130, 85); 
    
    y = 60;
    doc.setFont("helvetica", "bold");
    const clientName = siteDetails?.clientName || "M/S. CLIENT NAME LTD";
    const projectAddr = siteDetails?.location || "Address Line 1";
    const clientContact = siteDetails?.clientContact || "";
    const clientEmail = siteDetails?.clientEmail || "";
    const clientGstin = siteDetails?.clientGstin || "";

    doc.text(clientName, 12, y); y += 4;
    doc.text(`Project Name : ${invoice.siteName}`, 12, y); y += 4;
    doc.setFont("helvetica", "normal");
    doc.text(projectAddr, 12, y); y += 4;
    if(clientContact) { doc.text(`Contact: ${clientContact}`, 12, y); y += 4; }
    if(clientEmail) { doc.text(`Email: ${clientEmail}`, 12, y); y += 4; }
    if(clientGstin) { doc.text(`GSTIN : ${clientGstin}`, 12, y); }

    y = 60;
    doc.text("Work Order No.: MHTWOS0015825-26", 132, y); y += 5;
    doc.text("Work Order Date: 10-10-2025", 132, y); y += 5;
    doc.text("Work Order Period: 01/09/2025-31/03/2026", 132, y);

    line(margin, 85, width - margin, 85); 

    doc.text("We thank you very much for valuable interest shown in our organzaion. We would like to submit our bill for providing our services.", 12, 90, { maxWidth: 190 });

    const tY = 98;
    line(margin, tY, width - margin, tY); 
    line(margin, tY + 10, width - margin, tY + 10); 
    
    const cols = [10, 80, 25, 20, 15, 15, 25];
    let tx = margin;
    const cx = cols.map(w => { const x = tx; tx += w; return x; });
    
    let vx = margin;
    cols.forEach(w => { line(vx, tY, vx, 200); vx += w; });
    line(width - margin, tY, width - margin, 200);

    doc.setFont("helvetica", "bold");
    doc.text("Sr", cx[0]+2, tY+4); doc.text("No", cx[0]+2, tY+8);
    doc.text("Description of Services", cx[1]+2, tY+6);
    doc.text("HSN", cx[2]+2, tY+4); doc.text("Code", cx[2]+2, tY+8);
    doc.text("Rate", cx[3]+2, tY+6);
    doc.text("Work", cx[4]+1, tY+4); doc.text("Days", cx[4]+1, tY+8);
    doc.text("Persons", cx[5]+1, tY+6);
    doc.text("Amount", cx[6]+2, tY+6);

    doc.setFont("helvetica", "normal");
    let ry = tY + 15;
    items.forEach((item, idx) => {
        doc.text((idx+1).toString(), cx[0]+2, ry);
        doc.text(item.description, cx[1]+2, ry);
        doc.text(item.hsn, cx[2]+2, ry);
        doc.text(item.rate.toString(), cx[3]+2, ry);
        doc.text(item.days.toString(), cx[4]+2, ry);
        doc.text(item.persons.toString(), cx[5]+2, ry);
        doc.text(item.amount.toFixed(2), cx[6]+22, ry, { align: 'right' });
        ry += 6;
    });

    line(margin, 200, width - margin, 200);

    line(130, 200, 130, 250);

    let cy = 205;
    const rX = 132; 
    const vX = 198;
    
    doc.text("Sub Total", rX, cy);
    doc.text(invoice.subTotal.toFixed(2), vX, cy, { align: 'right' });
    line(130, cy+2, 200, cy+2); cy += 6;

    doc.text(`Management charges @ ${invoice.managementRate}%`, rX, cy);
    doc.text((invoice.managementAmount || 0).toFixed(2), vX, cy, { align: 'right' });
    line(130, cy+2, 200, cy+2); cy += 6;

    doc.text("Material Charges", rX, cy);
    doc.text((invoice.materialCharges || 0).toFixed(2), vX, cy, { align: 'right' });
    line(130, cy+2, 200, cy+2); cy += 6;

    doc.setFont("helvetica", "bold");
    doc.text("Total", rX, cy);
    doc.text((invoice.taxableAmount || 0).toFixed(2), vX, cy, { align: 'right' });
    doc.setFont("helvetica", "normal");
    line(130, cy+2, 200, cy+2); cy += 6;

    doc.text("Add CGST @ 9%", rX, cy);
    doc.text(invoice.cgst.toFixed(2), vX, cy, { align: 'right' });
    line(130, cy+2, 200, cy+2); cy += 6;

    doc.text("Add SGST @ 9%", rX, cy);
    doc.text(invoice.sgst.toFixed(2), vX, cy, { align: 'right' });
    line(130, cy+2, 200, cy+2); cy += 6;

    doc.setFont("helvetica", "bold");
    doc.text("Total Amount", rX, cy+4);
    doc.text(Math.round(invoice.amount).toFixed(0), vX, cy+4, { align: 'right' });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Round off (+-)", rX, cy-1);
    doc.text("0.00", vX, cy-1, { align: 'right' });

    let by = 205;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Bank Details", 12, by); by += 5;
    doc.setFont("helvetica", "normal");
    doc.text("Bank Name : Axis bank", 12, by); by += 5;
    doc.text("Acc no : 924020001871570", 12, by); by += 5;
    doc.text("IFSC Code: UTIB0001572   Branch: kandivali west,Link Road", 12, by);
    
    by += 10;
    doc.setFont("helvetica", "bold");
    doc.text("Amount Chargeble in words(INR) :", 12, by); by += 5;
    doc.setFont("helvetica", "normal");
    doc.text("Fifty Nine Thousand Only", 12, by);

    line(margin, 250, width - margin, 250);

    doc.text("Terms & condition :", 12, 255);
    doc.text("Payment can only be done in cheque/DD, NEFT, RTGS", 12, 260);
    
    doc.text("For Ambe Service Facilities Pvt Ltd", 190, 255, { align: 'right' });
    doc.text("Authorized signatory", 190, 275, { align: 'right' });

    if (invoice.status === 'Unpaid') {
        doc.saveGraphicsState();
        doc.setTextColor(255, 200, 200);
        doc.setFontSize(70);
        doc.text("UNPAID", 105, 150, { align: 'center', angle: 45 });
        doc.restoreGraphicsState();
    }

    return doc.output('blob');
  };

  const downloadInvoicePDF = async (invoice: Invoice) => {
    const blob = await generateInvoicePDF(invoice);
    if (!blob) return;
    const saveAs = await getSaveAs();
    if (saveAs) saveAs(blob, `${invoice.invoiceNo.replace(/\//g, '-')}.pdf`);
  };

  // --- EXCEL GENERATION ---
  const downloadExcelReport = async () => {
    try {
      const XLSX = await getXLSX();
      if (!XLSX) { 
        alert("Excel library failed to load. Check internet connection."); 
        return; 
      }
      
      const monthYear = "NOV - 2025";
      const daysInMonth = 31;
      const daysArray = Array.from({length: daysInMonth}, (_, i) => i + 1);

      // --- EXACT EXCEL STYLES ---
      const borderStyle = { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } };
      
      const styleTitle = { 
        font: { bold: true, sz: 16, name: "Calibri" }, 
        alignment: { horizontal: "center", vertical: "center" },
        border: borderStyle
      };
      const styleHeaderRow = { 
        font: { bold: true, name: "Calibri" }, 
        alignment: { horizontal: "center", vertical: "center" },
        border: borderStyle
      };
      const styleDayHeader = {
        font: { name: "Calibri", sz: 9 },
        alignment: { horizontal: "center", vertical: "center", textRotation: 90 },
        border: borderStyle
      };
      const styleCellCenter = { 
          font: { name: "Calibri", sz: 10 },
          alignment: { horizontal: "center", vertical: "center" },
          border: borderStyle 
      };
      
      // DEFINED AT THE TOP TO AVOID REFERENCE ERROR
      const styleBold = { ...styleCellCenter, font: { bold: true } };
      
      const styleWO = { ...styleCellCenter, fill: { fgColor: { rgb: "92D050" } } }; 
      const styleHD = { ...styleCellCenter, fill: { fgColor: { rgb: "00B0F0" } } }; 
      const styleAbsent = { ...styleCellCenter, font: { color: { rgb: "FF0000" }, bold: true } }; 
      const stylePresent = { ...styleCellCenter, font: { color: { rgb: "000000" } } };

      const wb = XLSX.utils.book_new();
      const ws_data: any[][] = [];

      ws_data.push(["", "AMBE SERVICE FACILITY PVT. LTD."]); 
      ws_data.push(["", "SITE - AJMERA MANHATTAN, BHAKTI PARK, WADALA (E)"]);
      ws_data.push(["", `KEY MAN - ATTENDANCE FOR THE MONTH OF ${monthYear}`]);

      const row4 = ["SR", "Biometric Code", "Employee Name", "Weekly Off", ...daysArray, "TOTAL PRESENT DAYS", "WEEKLY OFF", "HD", "TOTAL DAYS"];
      ws_data.push(row4);

      const row5 = ["", "", "", "", ...daysArray.map(d => new Date(2025, 10, d).toLocaleDateString('en-US', {weekday: 'long'})), "", "", "", ""];
      ws_data.push(row5);

      let totalPresentPerDay = new Array(daysInMonth).fill(0);
      let totalStrengthPerDay = new Array(daysInMonth).fill(employees.length);
      let totalPresentSum = 0;

      employees.forEach((emp, index) => {
          const empRecords = attendanceData.filter(r => r.employeeId === emp.id);
          const rowData: any[] = [(index + 1), emp.biometricCode, emp.name, emp.weeklyOff.toUpperCase()];
          let rowPresent = 0, rowWO = 0, rowHD = 0;
          
          daysArray.forEach((day, i) => {
              const dateStr = `2025-11-${day.toString().padStart(2, '0')}`;
              const record = empRecords.find(r => r.date === dateStr);
              const dateObj = new Date(dateStr);
              const dayName = dateObj.toLocaleDateString('en-US', {weekday: 'long'});
              const isWO = emp.weeklyOff.toLowerCase() === dayName.toLowerCase();
              
              if (record) {
                  if (record.status === 'P') { rowData.push("P"); rowPresent++; totalPresentPerDay[i]++; }
                  else if (record.status === 'A') { rowData.push("A"); }
                  else if (record.status === 'HD') { rowData.push("HD"); rowHD++; rowPresent += 0.5; totalPresentPerDay[i] += 0.5; }
                  else if (record.status === 'W/O') { rowData.push("W/O"); rowWO++; }
                  else { rowData.push(""); }
              } else if (isWO) { rowData.push("W/O"); rowWO++; }
              else { rowData.push(""); }
          });

          const totalDays = rowPresent + rowWO; 
          totalPresentSum += rowPresent;
          rowData.push(rowPresent.toFixed(2), rowWO.toFixed(2), (rowHD > 0 ? rowHD.toFixed(2) : "-"), totalDays.toFixed(2));
          ws_data.push(rowData);
          const spacerRow = ["", "", "", "", ...Array(daysInMonth + 4).fill("")];
          ws_data.push(spacerRow);
      });

      const woRow = ["", "WEEKLY OFF", "", "", ...Array(daysInMonth).fill(""), "48.00", "8.00", "8.00", "64.00"]; 
      ws_data.push(woRow);
      ws_data.push(["", "PRESENT STRENGTH", "", "", ...totalPresentPerDay.map(n => n), "###", "GOOD DAY", "", ""]);
      ws_data.push(["", "TOTAL STRENGTH", "", "", ...totalStrengthPerDay, "###", "", "", ""]);
      ws_data.push([]); 

      ws_data.push(["N/J", "NEW JOINING", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "KEYMAN", "", "64.00"]);
      ws_data.push(["W/O", "WEEKLY OFF", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "Monthly Approved Manpower", "2 | 31", "62.00"]);
      ws_data.push(["HD", "DASERAH - DIWALI", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "(Excess)/Shortage Manpower", "", "-2.00"]);
      ws_data.push(["", "IN BIOMETRIC MISSING", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "Monthly %", "", "88%"]);
      ws_data.push(["", "OUT BIOMETRIC MISSING", ""]);
      ws_data.push(["", "IN & OUT BIOMETRIC", ""]);

      const ws = XLSX.utils.aoa_to_sheet(ws_data);
      const wscols = [{ wch: 4 }, { wch: 10 }, { wch: 25 }, { wch: 10 }, ...Array(daysInMonth).fill({ wch: 3.5 }), { wch: 8 }, { wch: 8 }, { wch: 5 }, { wch: 8 }];
      ws['!cols'] = wscols;

      const merges = [{ s: { r: 0, c: 1 }, e: { r: 0, c: 38 } }, { s: { r: 1, c: 1 }, e: { r: 1, c: 38 } }, { s: { r: 2, c: 1 }, e: { r: 2, c: 38 } }];
      
      employees.forEach((_, index) => {
          const r = 5 + (index * 2); 
          merges.push({ s: { r: r, c: 0 }, e: { r: r + 1, c: 0 } });
          merges.push({ s: { r: r, c: 1 }, e: { r: r + 1, c: 1 } });
          merges.push({ s: { r: r, c: 2 }, e: { r: r + 1, c: 2 } });
          merges.push({ s: { r: r, c: 3 }, e: { r: r + 1, c: 3 } });
          merges.push({ s: { r: r, c: 35 }, e: { r: r + 1, c: 35 } });
          merges.push({ s: { r: r, c: 36 }, e: { r: r + 1, c: 36 } });
          merges.push({ s: { r: r, c: 37 }, e: { r: r + 1, c: 37 } });
          merges.push({ s: { r: r, c: 38 }, e: { r: r + 1, c: 38 } });
      });
      ws['!merges'] = merges;

      Object.keys(ws).forEach(cellRef => {
          if (cellRef[0] === '!') return;
          const cell = ws[cellRef];
          const { r, c } = XLSX.utils.decode_cell(cellRef);
          if (r <= 2 && c === 1) cell.s = styleTitle;
          if (r === 3) cell.s = styleHeaderRow;
          if (r === 4 && c > 3 && c < 35) cell.s = styleDayHeader; else if (r === 4) cell.s = styleHeaderRow;

          const dataStart = 5;
          const dataEnd = 5 + (employees.length * 2);
          if (r >= dataStart && r < dataEnd) {
              const val = cell.v;
              if (val === "P") cell.s = stylePresent;
              else if (val === "A") cell.s = styleAbsent;
              else if (val === "W/O") cell.s = styleWO;
              else if (val === "HD") cell.s = styleHD;
              else cell.s = styleCellCenter;
          }
          
          if (r >= dataEnd && r <= dataEnd + 3) cell.s = styleBold;
      });

      XLSX.utils.book_append_sheet(wb, ws, "Attendance");
      XLSX.writeFile(wb, `Attendance_Report_${monthYear}.xlsx`);
    } catch (error) {
      console.error("Excel Export Error:", error);
      alert("Failed to generate Excel file. See console.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
           <div className="text-center mb-8"><div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4"><ShieldCheck size={32} className="text-primary" /></div><h1 className="text-2xl font-bold text-gray-800">Admin Portal</h1></div>
           <form onSubmit={handleLogin} className="space-y-4"><input type="email" defaultValue="admin@ambeservice.com" className="w-full border rounded-lg px-3 py-2" /><input type="password" defaultValue="password" className="w-full border rounded-lg px-3 py-2" /><button className="w-full bg-primary text-white py-3 rounded-xl font-bold">Sign In</button></form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900">
      <aside className="w-64 bg-secondary text-white flex-col hidden md:flex shadow-2xl z-20">
        <div className="p-6 border-b border-gray-600 bg-secondary/50">
          <div className="flex items-center gap-3"><div className="bg-primary p-2 rounded-lg"><LayoutDashboard size={20} /></div><div><h1 className="font-bold text-lg">Ambe Admin</h1></div></div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setActiveTab('invoices')} className={`w-full flex gap-3 px-4 py-3 rounded-lg ${activeTab === 'invoices' ? 'bg-primary shadow-lg' : 'hover:bg-white/5'}`}><FileText size={18} /> Invoices</button>
          <button onClick={() => setActiveTab('employees')} className={`w-full flex gap-3 px-4 py-3 rounded-lg ${activeTab === 'employees' ? 'bg-primary shadow-lg' : 'hover:bg-white/5'}`}><Users size={18} /> Staff</button>
          <button onClick={() => setActiveTab('attendance')} className={`w-full flex gap-3 px-4 py-3 rounded-lg ${activeTab === 'attendance' ? 'bg-primary shadow-lg' : 'hover:bg-white/5'}`}><CalendarDays size={18} /> Attendance</button>
          <button onClick={() => setActiveTab('sites')} className={`w-full flex gap-3 px-4 py-3 rounded-lg ${activeTab === 'sites' ? 'bg-primary shadow-lg' : 'hover:bg-white/5'}`}><MapPin size={18} /> Sites</button>
        </nav>
        <div className="p-4 border-t border-gray-600"><button onClick={handleLogout} className="flex gap-2 text-red-300 hover:text-white w-full px-4 py-2"><LogOut size={16} /> Sign Out</button></div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
            <div className="max-w-7xl mx-auto">
                {activeTab === 'invoices' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Billing</h2><button onClick={handleCreateInvoice} className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus size={18} /> New Invoice</button></div>
                        <div className="bg-white rounded-xl shadow-sm border overflow-hidden"><table className="w-full text-left"><thead className="bg-gray-50 border-b"><tr><th className="p-4">Details</th><th className="p-4">Amount</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr></thead><tbody>{invoices.map(inv => (<tr key={inv.id} className="border-b hover:bg-gray-50"><td className="p-4"><div>{inv.siteName}</div><div className="text-xs text-gray-500">{inv.invoiceNo}</div></td><td className="p-4 font-bold">₹{inv.amount.toLocaleString()}</td><td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold ${inv.status==='Paid'?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>{inv.status}</span></td><td className="p-4 text-right flex justify-end gap-2"><button onClick={() => downloadInvoicePDF(inv)} className="p-2 hover:bg-green-50 text-green-600 rounded"><Download size={16}/></button><button onClick={() => { setEditingInvoice(inv); setShowInvoiceModal(true); }} className="p-2 hover:bg-blue-50 text-blue-600 rounded"><Edit2 size={16}/></button></td></tr>))}</tbody></table></div>
                    </div>
                )}
                {activeTab === 'employees' && (
                  <div className="space-y-6 animate-in fade-in">
                      <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Staff Management</h2><div className="flex gap-3"><input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search staff..." className="pl-4 pr-4 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary" /><button onClick={() => { setEditingEmployee(null); setShowEmployeeModal(true); }} className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus size={18} /> Add Staff</button></div></div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{employees.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase())).map(emp => (<div key={emp.id} className="bg-white p-5 rounded-xl border shadow-sm hover:shadow-md"><div className="flex justify-between items-start"><div className="flex items-center gap-4"><img src={emp.photoUrl} className="w-12 h-12 rounded-full object-cover border" /><div><h3 className="font-bold text-gray-800">{emp.name}</h3><div className="text-xs text-gray-500 font-mono">{emp.biometricCode}</div></div></div><div className="flex gap-1"><button onClick={() => { setEditingEmployee(emp); setShowEmployeeModal(true); }} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded"><Edit2 size={16} /></button><button onClick={() => handleDeleteEmployee(emp.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button></div></div><div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-xs text-gray-500"><span>{emp.role}</span><span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium">{sites.find(s=>s.id===emp.siteId)?.name || 'Unknown Site'}</span></div></div>))}</div>
                  </div>
                )}
                {activeTab === 'attendance' && (
                  <div className="space-y-6 animate-in fade-in">
                      <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Attendance Grid</h2><div className="text-xs text-gray-500 bg-yellow-50 px-3 py-1 rounded-lg border border-yellow-100">Click cell to edit.</div><button onClick={downloadExcelReport} className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm hover:bg-green-700 transition-colors"><FileSpreadsheet size={18} /> Excel Export</button></div>
                      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto custom-scrollbar"><table className="w-full text-center text-xs border-collapse"><thead><tr className="bg-gray-50 border-b"><th className="p-3 sticky left-0 bg-gray-50 z-10 border-r text-left min-w-[150px]">Employee</th>{Array.from({length: 31}, (_, i) => i + 1).map(d => (<th key={d} className="p-2 border-r min-w-[32px] font-medium text-gray-500">{d}</th>))}</tr></thead><tbody>{employees.map(emp => { const empRecords = attendanceData.filter(r => r.employeeId === emp.id); return (<tr key={emp.id} className="border-b hover:bg-gray-50"><td className="p-3 sticky left-0 bg-white z-10 border-r text-left font-medium text-gray-900">{emp.name}</td>{Array.from({length: 31}, (_, i) => i + 1).map(d => { const dateStr = `2025-11-${d.toString().padStart(2, '0')}`; const record = empRecords.find(r => r.date === dateStr); let content = <span className="text-gray-200">-</span>; let cellClass = "cursor-pointer hover:bg-gray-100"; if (record) { if (record.status === 'P') { content = <span className="text-green-600 font-bold">P</span>; cellClass += " bg-green-50/30"; } else if (record.status === 'A') { content = <span className="text-red-500 font-bold">A</span>; cellClass += " bg-red-50"; } else if (record.status === 'HD') { content = <span className="text-orange-600 font-bold">HD</span>; cellClass += " bg-orange-50"; } else if (record.status === 'W/O') { content = <span className="text-blue-600 font-bold">WO</span>; cellClass += " bg-blue-50"; } } return (<td key={d} className={`border-r p-1 ${cellClass}`} onClick={() => handleCellClick(emp, d)}>{content}</td>); })}</tr>); })}</tbody></table></div>
                  </div>
                )}
                {activeTab === 'sites' && (
                    <div className="space-y-6 animate-in fade-in">
                        <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Site Management</h2><button onClick={() => { setEditingSite(null); setShowSiteModal(true); }} className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus size={18} /> Add Site</button></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{sites.map(site => (<div key={site.id} className="bg-white p-5 rounded-xl border shadow-sm hover:shadow-md"><div className="flex justify-between items-start mb-3"><div><h3 className="font-bold text-lg text-gray-800">{site.name}</h3><p className="text-gray-500 text-sm flex items-center gap-1"><MapPin size={14} /> {site.location}</p></div><div className="flex gap-1"><button onClick={() => { setEditingSite(site); setShowSiteModal(true); }} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded"><Edit2 size={16} /></button><button onClick={() => handleDeleteSite(site.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button></div></div><div className="mb-3 p-3 bg-blue-50 rounded-lg text-xs space-y-1 border border-blue-100"><div className="font-bold text-blue-800 flex items-center gap-1"><Briefcase size={12} /> Client Details</div><div className="text-gray-600"><span className="font-medium">Name:</span> {site.clientName || 'N/A'}</div><div className="text-gray-600"><span className="font-medium">GSTIN:</span> {site.clientGstin || 'N/A'}</div><div className="text-gray-600"><span className="font-medium">Contact:</span> {site.clientContact || 'N/A'}</div></div><div className="flex gap-4 text-xs text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100"><div><span className="block font-bold">Workers</span> {site.activeWorkers}</div><div><span className="block font-bold">Geofence</span> {site.geofenceRadius}m</div><div><span className="block font-bold">GPS</span> {site.latitude.toFixed(4)}, {site.longitude.toFixed(4)}</div></div></div>))}</div>
                    </div>
                )}
            </div>
        </main>

        {attendanceModalOpen && selectedAttendance && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-200">
                    <div className="bg-primary px-6 py-4 flex justify-between items-center"><h3 className="text-white font-bold">Update Attendance</h3><button onClick={() => setAttendanceModalOpen(false)} className="text-white/80 hover:text-white"><X size={20} /></button></div>
                    <div className="p-6"><div className="mb-4"><p className="text-sm text-gray-500">Employee</p><p className="font-bold text-lg text-gray-800">{selectedAttendance.empName}</p></div><div className="mb-6"><p className="text-sm text-gray-500">Date</p><p className="font-bold text-gray-800">{selectedAttendance.date}</p></div><div className="grid grid-cols-2 gap-3"><button onClick={() => saveManualAttendance('P')} className="bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 py-3 rounded-lg font-bold">Present (P)</button><button onClick={() => saveManualAttendance('A')} className="bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 py-3 rounded-lg font-bold">Absent (A)</button><button onClick={() => saveManualAttendance('HD')} className="bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 py-3 rounded-lg font-bold">Half Day (HD)</button><button onClick={() => saveManualAttendance('W/O')} className="bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 py-3 rounded-lg font-bold">Weekly Off</button></div></div>
                </div>
            </div>
        )}

        <EditInvoiceModal isOpen={showInvoiceModal} invoice={editingInvoice} onClose={() => setShowInvoiceModal(false)} onSave={handleSaveInvoice} />
        <EditEmployeeModal isOpen={showEmployeeModal} employee={editingEmployee} onClose={() => setShowEmployeeModal(false)} onSave={handleSaveEmployee} />
        <AddSiteModal isOpen={showSiteModal} site={editingSite} onClose={() => setShowSiteModal(false)} onSave={handleSaveSite} />
      </div>
    </div>
  );
};

export default AdminWebApp;
