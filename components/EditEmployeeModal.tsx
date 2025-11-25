import React, { useState, useEffect } from 'react';
import { X, Save, User, MapPin, Briefcase, Calendar, Upload } from 'lucide-react';
import { Employee, Site } from '../types';
import { getSites } from '../services/mockData';

interface EditEmployeeModalProps {
  isOpen: boolean;
  employee: Employee | null;
  onClose: () => void;
  onSave: (employee: Employee) => void;
}

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({ isOpen, employee, onClose, onSave }) => {
  const [sites, setSites] = useState<Site[]>([]);
  
  const [formData, setFormData] = useState<Partial<Employee>>({
    role: 'Janitor',
    weeklyOff: 'Sunday',
    status: 'Active',
    photoUrl: `https://picsum.photos/100/100?random=${Date.now()}`
  });

  useEffect(() => {
    // Fetch dynamic sites
    const loadedSites = getSites();
    setSites(loadedSites);

    if (employee) {
      setFormData(employee);
    } else {
      // Reset for new employee
      setFormData({
        id: Date.now().toString(),
        role: 'Janitor',
        siteId: loadedSites.length > 0 ? loadedSites[0].id : '',
        weeklyOff: 'Sunday',
        status: 'Active',
        photoUrl: `https://picsum.photos/100/100?random=${Date.now()}`,
        name: '',
        biometricCode: '',
        joiningDate: new Date().toISOString().split('T')[0]
      });
    }
  }, [employee, isOpen]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB Limit check
        alert("File size is too large. Please select an image under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  const handleChange = (field: keyof Employee, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!formData.name || !formData.biometricCode) {
        alert("Name and Biometric Code are required.");
        return;
    }
    if (!formData.siteId) {
        alert("Please assign a site.");
        return;
    }
    onSave(formData as Employee);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-primary px-6 py-4 flex justify-between items-center">
          <h2 className="text-white font-bold text-lg flex items-center gap-2">
            <User size={20} /> {employee ? 'Edit Staff' : 'Add New Staff'}
          </h2>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {/* Photo & Basic Info */}
          <div className="flex gap-4 items-start">
             <div className="relative group w-20 h-20 flex-shrink-0">
                <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 border-2 border-primary/20">
                    <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
                
                {/* Overlay for Upload */}
                <label className="absolute inset-0 rounded-full bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Upload size={16} className="text-white" />
                    <span className="text-[9px] text-white font-bold mt-1 uppercase">Upload</span>
                    <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handlePhotoUpload}
                    />
                </label>
             </div>

             <div className="flex-1 space-y-3">
                 <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name *</label>
                    <input 
                        value={formData.name || ''}
                        onChange={(e) => handleChange('name', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary outline-none"
                        placeholder="e.g. Rahul Sharma"
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Biometric Code *</label>
                    <input 
                        value={formData.biometricCode || ''}
                        onChange={(e) => handleChange('biometricCode', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary outline-none font-mono"
                        placeholder="e.g. 3765"
                    />
                 </div>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center gap-1">
                    <Briefcase size={12} /> Role
                </label>
                <select 
                    value={formData.role}
                    onChange={(e) => handleChange('role', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
                >
                    <option value="Janitor">Janitor</option>
                    <option value="Key Supervisor">Key Supervisor</option>
                    <option value="Security">Security</option>
                </select>
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center gap-1">
                    <MapPin size={12} /> Assigned Site
                </label>
                <select 
                    value={formData.siteId}
                    onChange={(e) => handleChange('siteId', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
                >
                    {sites.map(site => (
                        <option key={site.id} value={site.id}>{site.name}</option>
                    ))}
                </select>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Weekly Off</label>
                <select 
                    value={formData.weeklyOff}
                    onChange={(e) => handleChange('weeklyOff', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
                >
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                        <option key={day} value={day}>{day}</option>
                    ))}
                </select>
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 flex items-center gap-1">
                    <Calendar size={12} /> Joining Date
                </label>
                <input 
                    type="date"
                    value={formData.joiningDate}
                    onChange={(e) => handleChange('joiningDate', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
             </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
            <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="radio" 
                        checked={formData.status === 'Active'} 
                        onChange={() => handleChange('status', 'Active')}
                        className="text-primary focus:ring-primary"
                    />
                    <span className="text-sm">Active</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                        type="radio" 
                        checked={formData.status === 'Inactive'} 
                        onChange={() => handleChange('status', 'Inactive')}
                        className="text-gray-500 focus:ring-gray-500"
                    />
                    <span className="text-sm">Inactive</span>
                </label>
            </div>
          </div>

        </div>

        <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-100">
          <button 
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 font-medium hover:bg-gray-100"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-teal-600 flex items-center gap-2 shadow-sm"
          >
            <Save size={18} /> {employee ? 'Update Staff' : 'Add Staff'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditEmployeeModal;