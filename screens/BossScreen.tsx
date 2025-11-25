
import React from 'react';
import { LogOut, Download, TrendingUp, AlertCircle, Users, Briefcase } from 'lucide-react';
import { MOCK_STATS, CHART_DATA, MOCK_INVOICES } from '../services/mockData';
import StatCard from '../components/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface BossScreenProps {
  onLogout: () => void;
}

const BossScreen: React.FC<BossScreenProps> = ({ onLogout }) => {
  const unpaidBills = MOCK_INVOICES.filter(i => i.status === 'Unpaid');

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-secondary text-white p-6 pb-12 rounded-b-[2rem] shadow-lg mb-[-2rem]">
        <div className="flex justify-between items-start mb-6">
            <div>
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <p className="text-white/60 text-sm">Overview for Oct 2025</p>
            </div>
            <button onClick={onLogout} className="p-2 bg-white/10 rounded-full hover:bg-white/20">
                <LogOut size={18} />
            </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-8 hide-scrollbar">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
            <StatCard title="Total Unpaid" value={`₹${(MOCK_STATS.totalUnpaid/1000).toFixed(1)}k`} color="red" />
            <StatCard title="Revenue" value={`₹${(MOCK_STATS.revenue/100000).toFixed(2)}L`} color="teal" />
            <StatCard title="Active Sites" value={MOCK_STATS.activeSites} color="gray" />
            <StatCard title="Total Workers" value={MOCK_STATS.totalWorkers} color="orange" />
        </div>

        {/* Chart Section */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <TrendingUp size={16} className="text-primary" /> Monthly Billing
                </h3>
            </div>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={CHART_DATA}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} tick={{fill: '#999'}} />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                            {CHART_DATA.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === CHART_DATA.length - 1 ? '#20B2AA' : '#E5E7EB'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Unpaid Bills List */}
        <div>
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-gray-800">Unpaid Bills ({unpaidBills.length})</h3>
                <button className="text-primary text-xs font-bold flex items-center gap-1">
                    <Download size={12} /> Download All
                </button>
            </div>
            
            <div className="space-y-3">
                {unpaidBills.map(bill => (
                    <div key={bill.id} className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-accent border-y border-r border-gray-100">
                        <div className="flex justify-between">
                            <div>
                                <h4 className="font-bold text-gray-800 text-sm">{bill.siteName}</h4>
                                <p className="text-xs text-gray-500">{bill.invoiceNo}</p>
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-gray-900">₹{bill.amount.toLocaleString()}</div>
                                <div className="text-xs text-error font-medium mt-1 flex items-center justify-end gap-1">
                                    <AlertCircle size={10} /> Overdue
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default BossScreen;