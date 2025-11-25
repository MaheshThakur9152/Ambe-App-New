
import React, { useState, useEffect } from 'react';
import { FileText, Users, Plus, Download, LogOut, Menu, FileSpreadsheet, Edit2, LayoutDashboard, CheckCircle, XCircle, Trash2, Search, Filter, CalendarDays } from 'lucide-react';
import { MOCK_EMPLOYEES, getSharedAttendanceData, getInvoices, updateInvoice, getEmployees, addEmployee, updateEmployee, deleteEmployee } from '../services/mockData';
import { Invoice, Employee, AttendanceRecord } from '../types';
import EditInvoiceModal from '../components/EditInvoiceModal';
import EditEmployeeModal from '../components/EditEmployeeModal';

// Access the global XLSX variable exposed by the script in index.html
declare const XLSX: any;

interface AdminScreenProps {
  onLogout: () => void;
}

const AdminScreen: React.FC<AdminScreenProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'invoices' | 'employees' | 'attendance'>('invoices');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  
  // Employee State
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);

  // Initial Load & Polling
  useEffect(() => {
    const loadData = () => {
      setAttendanceData(getSharedAttendanceData());
      setInvoices(getInvoices());
      setEmployees(getEmployees());
    };
    loadData();
    // Poll every 5s to check for new synced data from supervisors
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  // --- Invoice Logic ---
  const handleUpdateInvoice = async (updated: Invoice) => {
    setInvoices(prev => prev.map(inv => inv.id === updated.id ? updated : inv));
    await updateInvoice(updated);
    setEditingInvoice(null);
  };

  const togglePaymentStatus = async (invoice: Invoice) => {
    const updated = { ...invoice, status: invoice.status === 'Paid' ? 'Unpaid' : 'Paid' } as Invoice;
    await handleUpdateInvoice(updated);
  };

  // --- Employee Logic ---
  const handleSaveEmployee = async (emp: Employee) => {
    if (editingEmployee) {
        await updateEmployee(emp);
    } else {
        await addEmployee(emp);
    }
    setEmployees(getEmployees()); // Refresh list
    setEditingEmployee(null);
  };

  const handleDeleteEmployee = async (id: string) => {
    if (confirm("Are you sure you want to delete this employee?")) {
        await deleteEmployee(id);
        setEmployees(getEmployees());
    }
  };

  const openAddEmployee = () => {
    setEditingEmployee(null);
    setShowEmployeeModal(true);
  };

  const openEditEmployee = (emp: Employee) => {
    setEditingEmployee(emp);
    setShowEmployeeModal(true);
  };

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.biometricCode.includes(searchTerm)
  );

  /**
   * Generates Excel (.xlsx) with exact styling, colors, and layout.
   */
  const downloadExcelReport = () => {
    if (typeof XLSX === 'undefined') {
      alert("Excel library loading... please wait a moment.");
      return;
    }

    const monthYear = "NOV - 2025";
    const daysInMonth = 31;
    const daysArray = Array.from({length: daysInMonth}, (_, i) => i + 1);

    // --- STYLES DEFINITION ---
    const styleTitle = { font: { bold: true, sz: 14 }, alignment: { horizontal: "center" } };
    const styleHeader = { 
        font: { bold: true }, 
        fill: { fgColor: { rgb: "E0E0E0" } }, // Light Gray
        border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } },
        alignment: { horizontal: "center", vertical: "center", wrapText: true }
    };
    const styleCellNormal = { 
        border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } },
        alignment: { horizontal: "center" }
    };
    const styleWO = { ...styleCellNormal, fill: { fgColor: { rgb: "92D050" } } }; // Green
    const styleHD = { ...styleCellNormal, fill: { fgColor: { rgb: "FFFF00" } } }; // Yellow
    const styleAbsent = { ...styleCellNormal, font: { color: { rgb: "FF0000" } } }; // Red Text
    const styleLeft = { ...styleCellNormal, alignment: { horizontal: "left" } };
    const styleBold = { ...styleCellNormal, font: { bold: true } };

    // --- DATA PREPARATION ---
    const wb = XLSX.utils.book_new();
    const ws_data: any[][] = [];

    // Row 1: Empty Spacer
    ws_data.push([]); 

    // Row 2: Company Name (Merged)
    ws_data.push(["", "AMBE SERVICE FACILITY PVT. LTD."]); 

    // Row 3: Site Name (Merged)
    ws_data.push(["", "SITE - AJMERA MANHATTAN, BHAKTI PARK, WADALA (E)"]);

    // Row 4: Month (Merged)
    ws_data.push(["", `ATTENDANCE FOR THE MONTH OF ${monthYear}`]);

    // Row 5: Column Headers
    const headerRow = ["SR", "Biometric Code", "Employee Name", "Weekly Off", ...daysArray, "TOTAL PRESENT DAYS", "WEEKLY OFF", "HD", "TOTAL DAYS"];
    ws_data.push(headerRow);

    // Row 6: Day Names (e.g., Mon, Tue)
    const dayNamesRow = ["", "", "", "", ...daysArray.map(d => new Date(2025, 10, d).toLocaleDateString('en-US', {weekday: 'short'})), "", "", "", ""];
    ws_data.push(dayNamesRow);

    // --- EMPLOYEE DATA ROWS ---
    let totalPresentPerDay = new Array(daysInMonth).fill(0);
    // Assuming full strength is total employees for simplicity, or we count only active ones
    let totalStrengthPerDay = new Array(daysInMonth).fill(employees.length);
    let totalPresentSum = 0;

    employees.forEach((emp, index) => {
        const empRecords = attendanceData.filter(r => r.employeeId === emp.id);
        const rowData: any[] = [index + 1, emp.biometricCode, emp.name, emp.weeklyOff];
        
        let rowPresent = 0;
        let rowWO = 0;
        let rowHD = 0;

        daysArray.forEach((day, i) => {
            const dateStr = `2025-11-${day.toString().padStart(2, '0')}`;
            const record = empRecords.find(r => r.date === dateStr);
            const isWO = emp.weeklyOff.toLowerCase() === new Date(dateStr).toLocaleDateString('en-US', {weekday: 'long'}).toLowerCase();
            
            // Logic to determine cell value
            if (record) {
                if (record.status === 'P') { 
                    rowData.push("P"); 
                    rowPresent++; 
                    totalPresentPerDay[i]++;
                } else if (record.status === 'A') { 
                    rowData.push("A"); 
                } else if (record.status === 'HD') { 
                    rowData.push("HD"); 
                    rowHD++; 
                    rowPresent += 0.5;
                    totalPresentPerDay[i] += 0.5;
                } else if (record.status === 'W/O') {
                    rowData.push("W/O");
                    rowWO++;
                } else {
                    rowData.push(""); 
                }
            } else if (isWO) {
                rowData.push("W/O");
                rowWO++;
            } else {
                // Future dates or missing data
                 const isFuture = new Date(dateStr) > new Date();
                 rowData.push(isFuture ? "" : "A"); 
            }
        });

        const totalDays = rowPresent + rowWO + (rowHD * 0.5);
        totalPresentSum += rowPresent;

        rowData.push(rowPresent.toFixed(2));
        rowData.push(rowWO.toFixed(2));
        rowData.push(rowHD.toFixed(2));
        rowData.push(totalDays.toFixed(2));

        ws_data.push(rowData);
        
        // Add Secondary Row for HD indicators (Requested format usually has 2 rows per emp)
        // Filling empty for now to match layout structure
        const hdRow = ["", "", "", "", ...Array(31).fill(""), "", "", "", ""];
        ws_data.push(hdRow);
    });

    // --- FOOTER ROWS ---
    // Present Strength
    const presentStrengthRow = ["", "PRESENT STRENGTH", "", "", ...totalPresentPerDay.map(n => n === 0 ? "" : n), totalPresentSum.toFixed(2), "GOOD DAY", "", ""];
    ws_data.push(presentStrengthRow);

    // Total Strength
    const totalStrengthRow = ["", "TOTAL STRENGTH", "", "", ...totalStrengthPerDay, totalPresentSum.toFixed(2), "", "", ""];
    ws_data.push(totalStrengthRow);

    // Spacer
    ws_data.push([]);
    ws_data.push([]);

    // --- STATISTICS BOX ---
    ws_data.push(["", "N/J", "NEW JOINING", "", "", "", "", "", "", "", "", "", "", "", "", "JANITORS", "", "", "", ""]);
    ws_data.push(["", "W/O", "WEEKLY OFF", "", "", "", "", "", "", "", "", "", "", "", "", "Monthly Approved Manpower", "", "", "", `5 x 31 = 155`]);
    ws_data.push(["", "HD", "HOLIDAY/HALF DAY", "", "", "", "", "", "", "", "", "", "", "", "", "(Excess)/Shortage Manpower", "", "", "", `${(155 - totalPresentSum).toFixed(2)}`]);
    ws_data.push(["", "H/F", "IN/OUT BIOMETRIC MISSING", "", "", "", "", "", "", "", "", "", "", "", "", "Monthly %", "", "", "", `${((totalPresentSum/155)*100).toFixed(2)}%`]);

    // --- CREATE WORKSHEET & APPLY STYLES ---
    const ws = XLSX.utils.aoa_to_sheet(ws_data);

    // Column Widths
    const wscols = [
        { wch: 5 }, // SR
        { wch: 15 }, // Code
        { wch: 25 }, // Name
        { wch: 12 }, // WO
        ...Array(31).fill({ wch: 4 }), // Days
        { wch: 10 }, // Totals
        { wch: 10 },
        { wch: 8 },
        { wch: 10 }
    ];
    ws['!cols'] = wscols;

    // Merges
    ws['!merges'] = [
        { s: { r: 1, c: 1 }, e: { r: 1, c: 38 } }, // Company Name
        { s: { r: 2, c: 1 }, e: { r: 2, c: 38 } }, // Site Name
        { s: { r: 3, c: 1 }, e: { r: 3, c: 38 } }, // Month
    ];

    // --- APPLY CELL STYLES ---
    Object.keys(ws).forEach(cellRef => {
        if (cellRef[0] === '!') return; // Skip metadata
        const cell = ws[cellRef];
        const cellAddress = XLSX.utils.decode_cell(cellRef);
        const { r, c } = cellAddress;

        // Header Titles (Rows 1, 2, 3 -> Indexes 1, 2, 3)
        if (r >= 1 && r <= 3 && c === 1) {
            cell.s = styleTitle;
        }

        // Column Headers (Row 4 & 5 -> Indexes 4, 5)
        if (r === 4 || r === 5) {
            cell.s = styleHeader;
        }

        // Data Rows (Starting Row 6 -> Index 6)
        // Employee data block size = employees.length * 2 (because of HD row)
        const dataStartIndex = 6;
        const dataEndIndex = dataStartIndex + (employees.length * 2);

        if (r >= dataStartIndex && r < dataEndIndex) {
            // Apply styles based on value
            const val = cell.v;
            
            if (val === "P") cell.s = styleCellNormal;
            else if (val === "A") cell.s = styleAbsent;
            else if (val === "W/O") cell.s = styleWO;
            else if (val === "HD") cell.s = styleHD;
            else if (c === 2) cell.s = styleLeft; // Name column
            else cell.s = styleCellNormal;
            
            // Secondary row (odd rows relative to start) should just have borders
            if ((r - dataStartIndex) % 2 !== 0) {
                 cell.s = styleCellNormal; // Reset style for HD row spacers
            }
        }
        
        // Footer (Strength)
        if (r === dataEndIndex || r === dataEndIndex + 1) {
             cell.s = styleBold;
        }
    });

    // Append Sheet
    XLSX.utils.book_append_sheet(wb, ws, "Attendance Nov 25");

    // Write File
    XLSX.writeFile(wb, `Attendance_Report_${monthYear}.xlsx`);
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-64 bg-[#333] text-white flex-shrink-0 transition-all">
        <div className="p-6 bg-[#2a2a2a] border-b border-gray-700">
          <div className="flex items-center gap-3">
             <div className="bg-primary p-2 rounded-lg shadow-lg shadow-teal-500/20">
               <LayoutDashboard size={20} className="text-white" />
             </div>
             <div>
               <h1 className="font-bold text-lg leading-tight tracking-wide">Admin Panel</h1>
               <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Ambe Facility</p>
             </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button 
            onClick={() => setActiveTab('invoices')} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
              ${activeTab === 'invoices' ? 'bg-primary text-white shadow-md' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <FileText size={20} className={activeTab === 'invoices' ? 'text-white' : 'text-gray-500 group-hover:text-white'} />
            <span className="font-medium text-sm">Billing & Invoices</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('employees')} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
              ${activeTab === 'employees' ? 'bg-primary text-white shadow-md' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <Users size={20} className={activeTab === 'employees' ? 'text-white' : 'text-gray-500 group-hover:text-white'} />
            <span className="font-medium text-sm">Employee Management</span>
          </button>

          <button 
            onClick={() => setActiveTab('attendance')} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
              ${activeTab === 'attendance' ? 'bg-primary text-white shadow-md' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <CalendarDays size={20} className={activeTab === 'attendance' ? 'text-white' : 'text-gray-500 group-hover:text-white'} />
            <span className="font-medium text-sm">Attendance View</span>
          </button>
        </nav>
        
        <div className="p-4 border-t border-gray-700 bg-[#2a2a2a]">
          <button onClick={onLogout} className="w-full flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-white/5 hover:text-red-300 rounded-lg transition-colors text-sm font-medium">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full relative">
        {/* Mobile Header */}
        <div className="md:hidden bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center shadow-sm sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg"><Menu className="text-primary" size={20} /></div>
              <h1 className="font-bold text-gray-800 text-lg">Admin</h1>
            </div>
            <button onClick={onLogout}><LogOut size={20} className="text-gray-500" /></button>
        </div>

        {/* Workspace */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 hide-scrollbar">
            <div className="max-w-7xl mx-auto space-y-8">
                
                {/* --- INVOICES TAB --- */}
                {activeTab === 'invoices' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                              <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Invoice Management</h2>
                              <p className="text-gray-500 text-sm mt-1">View, edit and export monthly billing reports.</p>
                            </div>
                            <div className="flex gap-3">
                              <button onClick={downloadExcelReport} className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm hover:shadow-md transition-all active:scale-95">
                                  <FileSpreadsheet size={18} /> 
                                  <span className="font-medium text-sm">Export Excel Report</span>
                              </button>
                            </div>
                        </div>

                        {/* Invoice Table Card */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                           <div className="overflow-x-auto">
                             <table className="w-full text-left">
                                 <thead className="bg-gray-50 border-b border-gray-200">
                                   <tr>
                                     <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Invoice Details</th>
                                     <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Billing Period</th>
                                     <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                     <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                     <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                   </tr>
                                 </thead>
                                 <tbody className="divide-y divide-gray-100">
                                     {invoices.map(inv => (
                                         <tr key={inv.id} className="hover:bg-blue-50/50 transition-colors group">
                                             <td className="px-6 py-4">
                                                 <div className="font-bold text-gray-900 group-hover:text-primary transition-colors">{inv.siteName}</div>
                                                 <div className="text-xs text-gray-400 font-mono mt-0.5">{inv.invoiceNo}</div>
                                             </td>
                                             <td className="px-6 py-4 text-sm text-gray-600">
                                                <div className="flex items-center gap-2">
                                                  <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                                                  {inv.billingPeriod}
                                                </div>
                                             </td>
                                             <td className="px-6 py-4 font-bold text-gray-900 font-mono tracking-tight">₹{inv.amount.toLocaleString()}</td>
                                             <td className="px-6 py-4">
                                                 <button 
                                                   onClick={() => togglePaymentStatus(inv)} 
                                                   className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all active:scale-95
                                                   ${inv.status === 'Paid' 
                                                      ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' 
                                                      : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'}`}
                                                 >
                                                     {inv.status === 'Paid' ? <CheckCircle size={12} /> : <XCircle size={12} />} 
                                                     {inv.status}
                                                 </button>
                                             </td>
                                             <td className="px-6 py-4 text-right">
                                                 <button 
                                                    onClick={() => setEditingInvoice(inv)} 
                                                    className="text-gray-400 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors"
                                                    title="Edit Invoice"
                                                 >
                                                   <Edit2 size={18} />
                                                 </button>
                                             </td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                           </div>
                        </div>
                    </div>
                )}

                {/* --- EMPLOYEES TAB --- */}
                {activeTab === 'employees' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Staff Directory</h2>
                                <p className="text-gray-500 text-sm mt-1">Manage employees and assignments.</p>
                            </div>
                            <div className="flex gap-3 w-full md:w-auto">
                              <div className="relative flex-1 md:w-64">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    placeholder="Search staff..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none" 
                                />
                              </div>
                              <button 
                                onClick={openAddEmployee}
                                className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium shadow-sm hover:bg-teal-600 transition-colors"
                              >
                                <Plus size={16} /> Add Staff
                              </button>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                            {filteredEmployees.map(emp => (
                                <div key={emp.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow group">
                                    <div className="flex items-start justify-between">
                                      <div className="flex items-center gap-4 cursor-pointer" onClick={() => openEditEmployee(emp)}>
                                          <div className="relative">
                                            <img src={emp.photoUrl} className="w-14 h-14 rounded-full object-cover border-2 border-gray-100 group-hover:border-primary transition-colors" />
                                            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${emp.status === 'Active' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                          </div>
                                          <div>
                                              <h3 className="font-bold text-gray-800 text-base group-hover:text-primary transition-colors">{emp.name}</h3>
                                              <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs font-mono bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{emp.biometricCode}</span>
                                                <span className="text-xs text-gray-500">{emp.role}</span>
                                              </div>
                                          </div>
                                      </div>
                                      <div className="flex flex-col gap-1">
                                          <button onClick={() => openEditEmployee(emp)} className="text-gray-300 hover:text-blue-500 p-1 rounded transition-colors"><Edit2 size={16} /></button>
                                          <button onClick={() => handleDeleteEmployee(emp.id)} className="text-gray-300 hover:text-red-500 p-1 rounded transition-colors"><Trash2 size={16} /></button>
                                      </div>
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
                                      <div className="flex items-center gap-1">
                                        <span>Joined:</span>
                                        <span className="font-medium text-gray-700">{emp.joiningDate}</span>
                                      </div>
                                      <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide">
                                        {emp.siteId === 's1' ? 'Ajmera' : 'Bhakti Park'}
                                      </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* --- ATTENDANCE TAB (VISUAL GRID) --- */}
                {activeTab === 'attendance' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
                         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Attendance Grid</h2>
                                <p className="text-gray-500 text-sm mt-1">Live visual inspection of current month's data.</p>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
                            <table className="w-full text-center border-collapse text-xs">
                                <thead>
                                    <tr className="bg-gray-100 text-gray-600 font-bold border-b border-gray-200">
                                        <th className="p-3 sticky left-0 bg-gray-100 z-10 border-r text-left">Employee</th>
                                        {Array.from({length: 31}, (_, i) => i + 1).map(d => (
                                            <th key={d} className="p-2 min-w-[30px] border-r">{d}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {employees.map((emp) => {
                                        const empRecords = attendanceData.filter(r => r.employeeId === emp.id);
                                        return (
                                            <tr key={emp.id} className="border-b hover:bg-gray-50">
                                                <td className="p-3 sticky left-0 bg-white z-10 border-r text-left font-medium text-gray-800 whitespace-nowrap">
                                                    {emp.name} <br/>
                                                    <span className="text-[10px] text-gray-400">{emp.biometricCode}</span>
                                                </td>
                                                {Array.from({length: 31}, (_, i) => i + 1).map(day => {
                                                    const dateStr = `2025-11-${day.toString().padStart(2, '0')}`;
                                                    const record = empRecords.find(r => r.date === dateStr);
                                                    const isWO = emp.weeklyOff.toLowerCase() === new Date(dateStr).toLocaleDateString('en-US', {weekday: 'long'}).toLowerCase();
                                                    
                                                    let content = <span className="text-gray-200">-</span>;
                                                    let bgClass = "";

                                                    if (record) {
                                                        if (record.status === 'P') { content = <span className="text-green-600 font-bold">P</span>; }
                                                        if (record.status === 'A') { content = <span className="text-red-500 font-bold">A</span>; bgClass="bg-red-50"; }
                                                        if (record.status === 'HD') { content = <span className="text-orange-600 font-bold">HD</span>; bgClass="bg-orange-50"; }
                                                        if (record.status === 'W/O') { content = <span className="text-blue-600 font-bold">WO</span>; bgClass="bg-blue-50"; }
                                                    } else if (isWO) {
                                                        content = <span className="text-blue-400">WO</span>; bgClass="bg-blue-50/50";
                                                    }

                                                    return <td key={day} className={`border-r p-1 ${bgClass}`}>{content}</td>
                                                })}
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </main>

        <EditInvoiceModal isOpen={!!editingInvoice} invoice={editingInvoice} onClose={() => setEditingInvoice(null)} onSave={handleUpdateInvoice} />
        <EditEmployeeModal 
            isOpen={showEmployeeModal} 
            employee={editingEmployee} 
            onClose={() => setShowEmployeeModal(false)} 
            onSave={handleSaveEmployee} 
        />
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around p-2 pb-4 z-50">
          <button onClick={() => setActiveTab('invoices')} className={`flex flex-col items-center gap-1 p-2 rounded-lg ${activeTab === 'invoices' ? 'text-primary' : 'text-gray-400'}`}>
            <FileText size={20} />
            <span className="text-[10px] font-medium">Billing</span>
          </button>
          <button onClick={() => setActiveTab('employees')} className={`flex flex-col items-center gap-1 p-2 rounded-lg ${activeTab === 'employees' ? 'text-primary' : 'text-gray-400'}`}>
            <Users size={20} />
            <span className="text-[10px] font-medium">Staff</span>
          </button>
          <button onClick={() => setActiveTab('attendance')} className={`flex flex-col items-center gap-1 p-2 rounded-lg ${activeTab === 'attendance' ? 'text-primary' : 'text-gray-400'}`}>
            <CalendarDays size={20} />
            <span className="text-[10px] font-medium">View</span>
          </button>
      </div>
    </div>
  );
};

export default AdminScreen;