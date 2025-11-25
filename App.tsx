
import React, { useState } from 'react';
import { User, Role } from './types';
import SupervisorScreen from './screens/SupervisorScreen';
import AdminScreen from './screens/AdminScreen';
import BossScreen from './screens/BossScreen';
import { ShieldCheck, UserCircle, Key } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (role: Role) => {
    // Mock login logic
    setUser({
      userId: 'u1',
      name: 'Demo User',
      email: 'demo@ambeservice.com',
      role: role
    });
  };

  const handleLogout = () => {
    setUser(null);
  };

  // Route based on role
  if (user) {
    switch (user.role) {
      case 'supervisor':
        return <SupervisorScreen onLogout={handleLogout} />;
      case 'admin':
        return <AdminScreen onLogout={handleLogout} />;
      case 'boss':
        return <BossScreen onLogout={handleLogout} />;
      default:
        return <div>Unknown Role</div>;
    }
  }

  // Login Screen
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl shadow-lg mb-4">
                <ShieldCheck size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Ambe Service Facility</h1>
            <p className="text-gray-500 mt-2 text-sm">Select a role to login to the demo system</p>
        </div>

        <div className="space-y-4">
            <button 
                onClick={() => handleLogin('supervisor')}
                className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:border-primary transition-colors group"
            >
                <div className="bg-blue-50 p-3 rounded-full group-hover:bg-blue-100 transition-colors">
                    <UserCircle className="text-blue-500" size={24} />
                </div>
                <div className="text-left">
                    <h3 className="font-bold text-gray-800">Site Supervisor</h3>
                    <p className="text-xs text-gray-500">Mark attendance & manage site</p>
                </div>
            </button>

            <button 
                onClick={() => handleLogin('admin')}
                className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:border-primary transition-colors group"
            >
                <div className="bg-teal-50 p-3 rounded-full group-hover:bg-teal-100 transition-colors">
                    <Key className="text-teal-500" size={24} />
                </div>
                <div className="text-left">
                    <h3 className="font-bold text-gray-800">Office Admin</h3>
                    <p className="text-xs text-gray-500">Manage billing & employees</p>
                </div>
            </button>

            <button 
                onClick={() => handleLogin('boss')}
                className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:border-primary transition-colors group"
            >
                <div className="bg-orange-50 p-3 rounded-full group-hover:bg-orange-100 transition-colors">
                    <ShieldCheck className="text-orange-500" size={24} />
                </div>
                <div className="text-left">
                    <h3 className="font-bold text-gray-800">Owner / Boss</h3>
                    <p className="text-xs text-gray-500">View reports & analytics</p>
                </div>
            </button>
        </div>
        
        <p className="mt-8 text-center text-xs text-gray-400">
            v1.0.0 • React PWA Demo
        </p>
      </div>
    </div>
  );
};

export default App;