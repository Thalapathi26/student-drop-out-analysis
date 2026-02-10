
import React, { useState, useEffect, useRef } from 'react';
import { StudentData, Gender, SES } from '../types';

interface PredictorFormProps {
  onPredict: (data: StudentData) => void;
  isLoading: boolean;
}

const DEPARTMENTS: Record<string, string[]> = {
  'B.Sc': ['Computer Technology', 'Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Data Science', 'AI'],
  'BCA': ['computer application'],
  'B.Com': ['General', 'Finance & Accounting', 'Banking', 'Corporate Secretaryship'],
  'B.A': ['English', 'Economics', 'History', 'Psychology', 'Sociology'],
  'MCA': ['computer application'],
  'M.Sc': ['Applied Mathematics', 'Biotechnology', 'Data Science', 'Cyber Security', 'Physics'],
  'AI & DS': ['Core AI', 'Machine Learning', 'Big Data Engineering'],
  'DevOps': ['Platform Engineering', 'Site Reliability', 'Cloud Infrastructure'],
};

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export const PredictorForm: React.FC<PredictorFormProps> = ({ onPredict, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<StudentData>>({
    name: '',
    registerNumber: '',
    mobileNumber: '',
    photoUrl: '',
    age: 20,
    gender: 'Male',
    socioEconomicStatus: 'Medium',
    department: 'B.Sc',
    subStream: 'Computer Science',
    yearOfStudy: '2nd Year',
    attendance: 85,
    internalMarks: 70,
    gpa: 3.2,
    engagementScore: 75,
    participationScore: 80,
  });

  // Automatically update sub-stream when department changes
  useEffect(() => {
    if (formData.department && DEPARTMENTS[formData.department]) {
      setFormData(prev => ({
        ...prev,
        subStream: DEPARTMENTS[prev.department as string][0]
      }));
    }
  }, [formData.department]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPredict({
      ...formData,
      id: Math.random().toString(36).substr(2, 9),
    } as StudentData);
  };

  const inputClass = "w-full p-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all";
  const labelClass = "block mb-1.5 text-sm font-semibold text-slate-700";

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
        <span className="p-2 bg-blue-100 text-blue-600 rounded-lg">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
        </span>
        New Student Assessment
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Photo Upload Section */}
        <div className="flex flex-col items-center gap-4 py-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white shadow-sm overflow-hidden flex items-center justify-center">
              {formData.photoUrl ? (
                <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
            </div>
            <div className="absolute inset-0 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <span className="text-white text-[10px] font-bold uppercase tracking-wider">Change</span>
            </div>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handlePhotoUpload} 
            accept="image/*" 
            className="hidden" 
          />
          <div className="text-center">
            <p className="text-xs font-bold text-slate-700">Student Profile Photo</p>
            <p className="text-[10px] text-slate-400">Optional: For management records</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name</label>
              <input
                type="text"
                required
                className={inputClass}
                placeholder="e.g. John Doe"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Register Number</label>
              <input
                type="text"
                required
                className={inputClass}
                placeholder="e.g. REG12345"
                value={formData.registerNumber}
                onChange={e => setFormData({ ...formData, registerNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Mobile Number</label>
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                title="10 digit mobile number"
                className={inputClass}
                placeholder="10-digit number"
                value={formData.mobileNumber}
                onChange={e => setFormData({ ...formData, mobileNumber: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Age</label>
              <input
                type="number"
                required
                min="15"
                max="50"
                className={inputClass}
                value={formData.age}
                onChange={e => setFormData({ ...formData, age: parseInt(e.target.value) })}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-6">
          <div>
            <label className={labelClass}>Gender</label>
            <select
              className={inputClass}
              value={formData.gender}
              onChange={e => setFormData({ ...formData, gender: e.target.value as Gender })}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Socio-Economic Status</label>
            <select
              className={inputClass}
              value={formData.socioEconomicStatus}
              onChange={e => setFormData({ ...formData, socioEconomicStatus: e.target.value as SES })}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-6">
          <div className="md:col-span-1">
            <label className={labelClass}>Year of Study</label>
            <select
              className={inputClass}
              value={formData.yearOfStudy}
              onChange={e => setFormData({ ...formData, yearOfStudy: e.target.value })}
            >
              {YEARS.map(year => <option key={year} value={year}>{year}</option>)}
            </select>
          </div>
          <div className="md:col-span-1">
            <label className={labelClass}>Department</label>
            <select
              className={inputClass}
              value={formData.department}
              onChange={e => setFormData({ ...formData, department: e.target.value })}
            >
              {Object.keys(DEPARTMENTS).map(dept => <option key={dept} value={dept}>{dept}</option>)}
            </select>
          </div>
          <div className="md:col-span-1">
            <label className={labelClass}>Sub-Stream</label>
            <select
              className={inputClass}
              value={formData.subStream}
              onChange={e => setFormData({ ...formData, subStream: e.target.value })}
            >
              {formData.department && DEPARTMENTS[formData.department].map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Academic & Behavioral Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Attendance (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                className={inputClass}
                value={formData.attendance}
                onChange={e => setFormData({ ...formData, attendance: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelClass}>GPA (0-10.0)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="4"
                className={inputClass}
                value={formData.gpa}
                onChange={e => setFormData({ ...formData, gpa: parseFloat(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelClass}>Internal Marks (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                className={inputClass}
                value={formData.internalMarks}
                onChange={e => setFormData({ ...formData, internalMarks: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className={labelClass}>Engagement Score (0-100)</label>
              <input
                type="range"
                min="0"
                max="100"
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 mt-2"
                value={formData.engagementScore}
                onChange={e => setFormData({ ...formData, engagementScore: parseInt(e.target.value) })}
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>Passive</span>
                <span>Value: {formData.engagementScore}</span>
                <span>Highly Engaged</span>
              </div>
            </div>
            <div>
              <label className={labelClass}>Participation Score (0-100)</label>
              <input
                type="range"
                min="0"
                max="100"
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 mt-2"
                value={formData.participationScore}
                onChange={e => setFormData({ ...formData, participationScore: parseInt(e.target.value) })}
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>Minimal</span>
                <span>Value: {formData.participationScore}</span>
                <span>Active</span>
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-3 px-6 rounded-xl text-white font-bold text-lg shadow-lg transition-all transform active:scale-95 ${
            isLoading 
            ? "bg-slate-400 cursor-not-allowed" 
            : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
          }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Running Inference...
            </span>
          ) : "Predict Dropout Risk"}
        </button>
      </form>
    </div>
  );
};
