
import React, { useState, useEffect } from 'react';
import { PredictorForm } from './components/PredictorForm';
import { ResultDisplay } from './components/ResultDisplay';
import { BatchUpload } from './components/BatchUpload';
import { BatchResults } from './components/BatchResults';
import { ManagementSection } from './components/ManagementSection';
import { StudentData, PredictionResult, BatchSummary, BatchItem, ViewMode, SavedAssessment } from './types';
import { predictDropoutRisk } from './services/mlService';
import { getRiskInterpretation, getBatchSummaryInterpretation } from './services/geminiService';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('individual');
  const [currentResult, setCurrentResult] = useState<{ student: StudentData; prediction: PredictionResult } | null>(null);
  const [batchSummary, setBatchSummary] = useState<BatchSummary | null>(null);
  const [savedAssessments, setSavedAssessments] = useState<SavedAssessment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load saved assessments from localStorage on init
  useEffect(() => {
    const stored = localStorage.getItem('eduguard_records');
    if (stored) {
      try {
        setSavedAssessments(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse saved records", e);
      }
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('eduguard_records', JSON.stringify(savedAssessments));
  }, [savedAssessments]);

  const handlePredict = async (data: StudentData) => {
    setIsLoading(true);
    setCurrentResult(null); 
    
    const prediction = predictDropoutRisk(data);
    
    setCurrentResult({ 
      student: data, 
      prediction: { ...prediction, interpretation: "Analyzing factors with Gemini AI..." } 
    });

    try {
      const interpretation = await getRiskInterpretation(data, prediction);
      setCurrentResult(prev => prev ? {
        ...prev,
        prediction: { ...prev.prediction, interpretation }
      } : null);
    } catch (err) {
      console.error("Interpretation fetch failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAssessment = () => {
    if (!currentResult) return;
    setIsSaving(true);
    
    const newRecord: SavedAssessment = {
      id: Math.random().toString(36).substr(2, 9),
      student: currentResult.student,
      prediction: currentResult.prediction,
      savedAt: new Date().toISOString()
    };

    setSavedAssessments(prev => [newRecord, ...prev]);
    
    setTimeout(() => {
      setIsSaving(false);
      // Optional: Show success state or redirect
    }, 500);
  };

  const handleDeleteSaved = (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      setSavedAssessments(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleBatchData = async (students: StudentData[]) => {
    setIsLoading(true);
    setBatchSummary(null);

    const results: BatchItem[] = students.map(student => ({
      student,
      prediction: predictDropoutRisk(student)
    }));

    const total = results.length;
    const highRiskCount = results.filter(r => r.prediction.riskLevel === 'High').length;
    const mediumRiskCount = results.filter(r => r.prediction.riskLevel === 'Medium').length;
    const lowRiskCount = results.filter(r => r.prediction.riskLevel === 'Low').length;
    const averageProbability = Math.round(results.reduce((acc, curr) => acc + curr.prediction.probability, 0) / total);

    const initialSummary: BatchSummary = {
      total,
      highRiskCount,
      mediumRiskCount,
      lowRiskCount,
      averageProbability,
      results
    };

    setBatchSummary(initialSummary);

    try {
      const aiInsight = await getBatchSummaryInterpretation(initialSummary);
      setBatchSummary(prev => prev ? { ...prev, aiInsight } : null);
    } catch (err) {
      console.error("Batch AI insight failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-12 bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">SD</div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 uppercase">
              STUDENT DROP OUT ANALYSIS
            </h1>
          </div>
          <div className="flex items-center gap-1 sm:gap-4">
            <button 
              onClick={() => setViewMode('individual')}
              className={`text-sm font-medium transition-all px-3 py-1.5 rounded-lg ${
                viewMode === 'individual' ? "text-blue-600 bg-blue-50 font-bold" : "text-slate-500 hover:text-blue-600"
              }`}
            >
              Predict
            </button>
            <button 
              onClick={() => setViewMode('batch')}
              className={`text-sm font-medium transition-all px-3 py-1.5 rounded-lg ${
                viewMode === 'batch' ? "text-blue-600 bg-blue-50 font-bold" : "text-slate-500 hover:text-blue-600"
              }`}
            >
              Batch
            </button>
            <button 
              onClick={() => setViewMode('management')}
              className={`text-sm font-medium transition-all px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
                viewMode === 'management' ? "text-blue-600 bg-blue-50 font-bold" : "text-slate-500 hover:text-blue-600"
              }`}
            >
              Management
              {savedAssessments.length > 0 && (
                <span className="bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">{savedAssessments.length}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {viewMode === 'individual' && (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/3">
              <div className="sticky top-24">
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Student Assessment</h2>
                  <p className="text-slate-500 text-sm mt-1">Real-time risk profiling for individual students.</p>
                </div>
                <PredictorForm onPredict={handlePredict} isLoading={isLoading} />
              </div>
            </div>

            <div className="lg:w-2/3">
              {!currentResult ? (
                <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Ready for Assessment</h3>
                  <p className="text-slate-500 max-w-sm">Enter student details to trigger the machine learning inference engine.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button 
                      onClick={handleSaveAssessment}
                      disabled={isSaving}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                        isSaving 
                        ? "bg-emerald-500 text-white" 
                        : "bg-white border border-slate-200 text-slate-700 hover:border-emerald-500 hover:text-emerald-600 shadow-sm"
                      }`}
                    >
                      {isSaving ? (
                        <>
                          <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                          Saved to Management
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                          Save to Management
                        </>
                      )}
                    </button>
                  </div>
                  <ResultDisplay student={currentResult.student} result={currentResult.prediction} />
                </div>
              )}
            </div>
          </div>
        )}

        {viewMode === 'batch' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-extrabold text-slate-900">Institutional Batch Processing</h2>
              <p className="text-slate-500 mt-2">Analyze entire student cohorts instantly with CSV processing.</p>
            </div>
            {!batchSummary ? (
              <BatchUpload onDataParsed={handleBatchData} isLoading={isLoading} />
            ) : (
              <div className="space-y-6">
                <button onClick={() => setBatchSummary(null)} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                  New Batch
                </button>
                <BatchResults summary={batchSummary} />
              </div>
            )}
          </div>
        )}

        {viewMode === 'management' && (
          <ManagementSection savedAssessments={savedAssessments} onDelete={handleDeleteSaved} />
        )}
      </main>

      <footer className="mt-20 border-t border-slate-200 py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-400">&copy; 2024 STUDENT DROP OUT ANALYSIS. Final Year PG Project Submission.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
