
import React from 'react';
import { PredictionResult, StudentData } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface ResultDisplayProps {
  result: PredictionResult;
  student: StudentData;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, student }) => {
  const chartData = [
    { name: 'Risk', value: result.probability },
    { name: 'Stability', value: 100 - result.probability },
  ];

  const COLORS = {
    High: '#ef4444',
    Medium: '#f59e0b',
    Low: '#10b981',
  };

  const riskColor = COLORS[result.riskLevel];

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Risk Gauge */}
          <div className="relative w-48 h-48 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  startAngle={90}
                  endAngle={450}
                >
                  <Cell fill={riskColor} />
                  <Cell fill="#f1f5f9" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold" style={{ color: riskColor }}>
                {result.probability}%
              </span>
              <span className="text-xs text-slate-500 font-medium">DROPOUT RISK</span>
            </div>
          </div>

          <div className="flex-1">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
              {/* Profile Photo */}
              <div className="w-24 h-24 rounded-2xl bg-slate-100 border-2 border-slate-50 shadow-sm overflow-hidden flex-shrink-0 flex items-center justify-center">
                {student.photoUrl ? (
                  <img src={student.photoUrl} alt={student.name} className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
              </div>

              <div>
                <div className="inline-block px-3 py-1 rounded-full text-sm font-bold mb-2 uppercase tracking-wider" 
                     style={{ backgroundColor: `${riskColor}20`, color: riskColor }}>
                  {result.riskLevel} Priority Level
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-1">{student.name}</h3>
                <div className="space-y-1 mb-4">
                  <p className="text-slate-600 font-medium">
                    Reg No: <span className="text-slate-900 font-bold">{student.registerNumber}</span> • Mobile: <span className="text-slate-900 font-bold">{student.mobileNumber}</span>
                  </p>
                  <p className="text-slate-600 font-medium">
                    {student.yearOfStudy} • {student.department} ({student.subStream})
                  </p>
                  <p className="text-slate-500 italic text-sm">
                    Assessment generated {new Date(result.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-400 uppercase font-bold">GPA Status</p>
                <p className={`font-bold ${student.gpa < 2 ? 'text-red-600' : 'text-slate-700'}`}>{student.gpa} / 4.0</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-400 uppercase font-bold">Attendance</p>
                <p className={`font-bold ${student.attendance < 75 ? 'text-red-600' : 'text-slate-700'}`}>{student.attendance}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">Risk Contribution Factors</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={result.featureImportance} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="feature" type="category" width={80} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-800 text-white text-xs px-2 py-1 rounded shadow">
                          Impact: {payload[0].value?.toString()}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
                  {result.featureImportance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.impact > 15 ? riskColor : '#94a3b8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-2xl border border-blue-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          </div>
          <h4 className="text-blue-600 text-sm font-bold uppercase mb-3 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            AI Interpretation
          </h4>
          <p className="text-slate-700 leading-relaxed text-sm md:text-base whitespace-pre-line">
            {result.interpretation || "Generating expert insight..."}
          </p>
        </div>
      </div>
    </div>
  );
};
