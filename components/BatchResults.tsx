
import React, { useState, useMemo } from 'react';
import { BatchSummary, BatchItem } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { ResultDisplay } from './ResultDisplay';

interface BatchResultsProps {
  summary: BatchSummary;
}

export const BatchResults: React.FC<BatchResultsProps> = ({ summary }) => {
  const [riskFilter, setRiskFilter] = useState<'all' | 'high' | 'medium'>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<BatchItem | null>(null);

  const distributionData = [
    { name: 'High', count: summary.highRiskCount, color: '#ef4444' },
    { name: 'Medium', count: summary.mediumRiskCount, color: '#f59e0b' },
    { name: 'Low', count: summary.lowRiskCount, color: '#10b981' },
  ];

  // Derive unique values for filters from the data
  const departments = useMemo(() => {
    const sets = new Set(summary.results.map(r => r.student.department));
    return Array.from(sets).sort();
  }, [summary.results]);

  const years = useMemo(() => {
    const sets = new Set(summary.results.map(r => r.student.yearOfStudy));
    return Array.from(sets).sort();
  }, [summary.results]);

  const highRiskStudents = useMemo(() => 
    summary.results.filter(r => r.prediction.riskLevel === 'High'),
    [summary.results]
  );

  const filteredResults = useMemo(() => {
    let list = [...summary.results];
    
    // Risk Level Filter
    if (riskFilter === 'high') list = list.filter(r => r.prediction.riskLevel === 'High');
    if (riskFilter === 'medium') list = list.filter(r => r.prediction.riskLevel === 'Medium');
    
    // Department Filter
    if (deptFilter !== 'all') list = list.filter(r => r.student.department === deptFilter);
    
    // Year Filter
    if (yearFilter !== 'all') list = list.filter(r => r.student.yearOfStudy === yearFilter);

    return list.sort((a, b) => b.prediction.probability - a.prediction.probability);
  }, [summary.results, riskFilter, deptFilter, yearFilter]);

  const resetFilters = () => {
    setRiskFilter('all');
    setDeptFilter('all');
    setYearFilter('all');
  };

  if (selectedItem) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <button 
          onClick={() => setSelectedItem(null)}
          className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Batch Results
        </button>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
          <div>
            <p className="text-slate-800 text-sm font-bold">Individual Preview</p>
            <p className="text-slate-500 text-xs">Analyzing {selectedItem.student.name} from batch processing</p>
          </div>
          <button 
            onClick={() => window.print()}
            className="text-xs font-bold bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-white transition-colors"
          >
            Print Profile
          </button>
        </div>
        <ResultDisplay student={selectedItem.student} result={selectedItem.prediction} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Analyzed</p>
          <p className="text-3xl font-black text-slate-800">{summary.total}</p>
        </div>
        <div className="bg-red-50 p-5 rounded-2xl border border-red-100 shadow-sm shadow-red-50">
          <p className="text-xs font-bold text-red-500 uppercase tracking-wider mb-1">High Risk Students</p>
          <div className="flex items-end gap-2">
            <p className="text-3xl font-black text-red-600">{summary.highRiskCount}</p>
            <p className="text-xs text-red-400 mb-1.5 font-bold">({summary.total > 0 ? ((summary.highRiskCount / summary.total) * 100).toFixed(0) : 0}%)</p>
          </div>
        </div>
        <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100 shadow-sm shadow-amber-50">
          <p className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">Medium Risk</p>
          <p className="text-3xl font-black text-amber-600">{summary.mediumRiskCount}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Cohort Avg Risk</p>
          <p className="text-3xl font-black text-slate-800">{summary.averageProbability}%</p>
        </div>
      </div>

      {/* High Risk Spotlight - Direct Callout */}
      {highRiskStudents.length > 0 && (
        <div className="bg-white p-6 rounded-3xl border-2 border-red-100 shadow-xl shadow-red-100/20">
          <div className="flex items-center gap-3 mb-6">
            <span className="p-2 bg-red-100 text-red-600 rounded-xl animate-pulse">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </span>
            <div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Critical Priority Intervention</h3>
              <p className="text-sm text-slate-500">Immediate action needed for students showing high-probability dropout indicators.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {highRiskStudents.slice(0, 6).map((item) => (
              <div key={item.student.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between hover:border-red-200 hover:bg-white transition-all group">
                <div>
                  <p className="font-bold text-slate-800 group-hover:text-red-600 transition-colors">{item.student.name}</p>
                  <p className="text-[10px] font-bold text-slate-600 uppercase">Reg: {item.student.registerNumber}</p>
                  <p className="text-xs text-slate-500">GPA: {item.student.gpa.toFixed(2)} • Att: {item.student.attendance}%</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xl font-black text-red-500">{item.prediction.probability}%</span>
                  <button 
                    onClick={() => setSelectedItem(item)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    title="View Student"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </button>
                </div>
              </div>
            ))}
            {highRiskStudents.length > 6 && (
              <div className="p-4 flex items-center justify-center text-slate-400 text-sm font-medium border border-dashed border-slate-200 rounded-2xl">
                + {highRiskStudents.length - 6} more high-risk records below
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Distribution Chart */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="text-sm font-bold text-slate-700 uppercase mb-6">Risk Distribution</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {distributionData.map(d => (
              <div key={d.name} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></div>
                <span className="text-xs font-medium text-slate-600">{d.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Cohort Insight */}
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L1 21h22L12 2zm0 3.45l8.28 14.1H3.72L12 5.45zM11 16h2v2h-2v-2zm0-7h2v5h-2V9z"/>
            </svg>
          </div>
          <div className="relative z-10">
            <h4 className="flex items-center gap-2 text-indigo-100 text-sm font-bold uppercase mb-4">
              <span className="p-1 bg-white/20 rounded">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" /></svg>
              </span>
              AI Assessment Report
            </h4>
            <p className="text-xl font-medium leading-relaxed italic">
              "{summary.aiInsight || "Analyzing the provided CSV data for systemic risk patterns and performance correlations..."}"
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div>
              <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Student Risk Inventory</h4>
              <p className="text-xs text-slate-500">Detailed prediction results with advanced filtering</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              {/* Risk Filter */}
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => setRiskFilter('all')}
                  className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${riskFilter === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  All Risk
                </button>
                <button 
                  onClick={() => setRiskFilter('high')}
                  className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${riskFilter === 'high' ? 'bg-red-500 text-white shadow-sm' : 'text-slate-500 hover:text-red-500'}`}
                >
                  High
                </button>
                <button 
                  onClick={() => setRiskFilter('medium')}
                  className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${riskFilter === 'medium' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-500 hover:text-amber-500'}`}
                >
                  Medium
                </button>
              </div>

              {/* Department Filter */}
              <select 
                className="bg-slate-100 text-[10px] font-black uppercase tracking-wider px-3 py-2 rounded-xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-600"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>

              {/* Year Filter */}
              <select 
                className="bg-slate-100 text-[10px] font-black uppercase tracking-wider px-3 py-2 rounded-xl border-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-600"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                <option value="all">All Years</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>

              {(riskFilter !== 'all' || deptFilter !== 'all' || yearFilter !== 'all') && (
                <button 
                  onClick={resetFilters}
                  className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                  title="Reset Filters"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </button>
              )}
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student Info</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">GPA</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Attendance</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Prob.</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredResults.length > 0 ? filteredResults.map((item) => (
                <tr key={item.student.id} className={`hover:bg-slate-50/50 transition-colors ${item.prediction.riskLevel === 'High' ? 'bg-red-50/20' : ''}`}>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{item.student.name}</p>
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tight">Reg: {item.student.registerNumber} • Mob: {item.student.mobileNumber}</p>
                    <p className="text-xs text-slate-500 font-medium">{item.student.yearOfStudy} • {item.student.department} ({item.student.subStream})</p>
                    <p className="text-[10px] text-slate-400">{item.student.gender} • Age {item.student.age}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-sm font-black ${item.student.gpa < 2.0 ? 'text-red-600' : 'text-slate-600'}`}>
                      {item.student.gpa.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-sm font-bold ${item.student.attendance < 75 ? 'text-red-600' : 'text-slate-600'}`}>
                      {item.student.attendance}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-sm font-black ${item.prediction.riskLevel === 'High' ? 'text-red-600' : 'text-slate-800'}`}>
                      {item.prediction.probability}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-col items-end gap-2">
                       <span className={`inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                        item.prediction.riskLevel === 'High' ? 'bg-red-600 text-white shadow-lg shadow-red-200' :
                        item.prediction.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700' :
                        'bg-emerald-100 text-emerald-700'
                      }`}>
                        {item.prediction.riskLevel}
                      </span>
                      <button 
                        onClick={() => setSelectedItem(item)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1.5"
                        title="View Profile"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        <span className="text-[10px] font-bold uppercase tracking-tight hidden sm:inline">View Profile</span>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                    No records found matching the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
          <p className="text-xs text-slate-400 font-medium">Showing {filteredResults.length} records</p>
          <button 
            className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm transition-all"
            onClick={() => window.print()}
          >
            Export Comprehensive Report
          </button>
        </div>
      </div>
    </div>
  );
};
