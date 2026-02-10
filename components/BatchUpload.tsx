
import React, { useCallback, useState } from 'react';
import Papa from 'papaparse';
import { StudentData, Gender, SES } from '../types';

interface BatchUploadProps {
  onDataParsed: (students: StudentData[]) => void;
  isLoading: boolean;
}

export const BatchUpload: React.FC<BatchUploadProps> = ({ onDataParsed, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (files: FileList) => {
    const file = files[0];
    if (!file || !file.name.endsWith('.csv')) {
      setError("Please upload a valid CSV file.");
      return;
    }
    setError(null);

    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const students: StudentData[] = results.data.map((row: any, idx: number) => ({
            id: row.id || `batch-${idx}-${Date.now()}`,
            name: row.name || row.Name || `Student ${idx + 1}`,
            registerNumber: row.registerNumber || row.RegisterNumber || row.regNo || 'N/A',
            mobileNumber: row.mobileNumber || row.MobileNumber || row.phone || 'N/A',
            age: parseInt(row.age || row.Age) || 20,
            gender: (row.gender || row.Gender || 'Other') as Gender,
            socioEconomicStatus: (row.socioEconomicStatus || row.SES || 'Medium') as SES,
            department: row.department || row.Department || 'B.Sc',
            subStream: row.subStream || row.SubStream || 'General',
            yearOfStudy: row.yearOfStudy || row.Year || '2nd Year',
            attendance: parseFloat(row.attendance || row.Attendance) || 0,
            internalMarks: parseFloat(row.internalMarks || row.InternalMarks) || 0,
            gpa: parseFloat(row.gpa || row.GPA) || 0,
            engagementScore: parseFloat(row.engagementScore || row.Engagement) || 50,
            participationScore: parseFloat(row.participationScore || row.Participation) || 50,
          }));
          onDataParsed(students);
        } catch (err) {
          setError("Error parsing CSV data. Ensure columns match the template.");
        }
      }
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const downloadTemplate = () => {
    const headers = "name,registerNumber,mobileNumber,age,gender,socioEconomicStatus,department,subStream,yearOfStudy,attendance,internalMarks,gpa,engagementScore,participationScore\nJohn Doe,REG1001,9876543210,21,Male,Medium,B.Sc,Computer Science,3rd Year,85,75,3.2,80,70\nJane Smith,REG1002,9123456789,20,Female,Low,BCA,Software Development,1st Year,65,55,1.8,40,45";
    const blob = new Blob([headers], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_dropout_template.csv';
    a.click();
  };

  return (
    <div className="space-y-4">
      <div 
        className={`relative border-2 border-dashed rounded-3xl p-12 transition-all flex flex-col items-center justify-center text-center ${
          dragActive ? "border-blue-500 bg-blue-50 scale-[1.01]" : "border-slate-300 bg-white"
        } ${isLoading ? "opacity-50 pointer-events-none" : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        
        <h3 className="text-xl font-bold text-slate-800">Batch Upload CSV</h3>
        <p className="text-slate-500 mt-2 max-w-xs">
          Drag and drop your student records CSV here, or click to browse files.
        </p>
        
        <input 
          type="file" 
          accept=".csv"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        
        {error && (
          <div className="mt-4 p-2 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
            {error}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center px-2">
        <button 
          onClick={downloadTemplate}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Download CSV Template
        </button>
        <span className="text-xs text-slate-400">Supported format: .csv only</span>
      </div>
    </div>
  );
};
