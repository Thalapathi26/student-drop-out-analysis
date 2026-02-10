
export type Gender = 'Male' | 'Female' | 'Other';
export type SES = 'Low' | 'Medium' | 'High';
export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface StudentData {
  id: string;
  name: string;
  registerNumber: string;
  mobileNumber: string;
  photoUrl?: string; // Base64 encoded image string
  age: number;
  gender: Gender;
  socioEconomicStatus: SES;
  department: string;
  subStream: string;
  yearOfStudy: string;
  attendance: number; // 0-100
  internalMarks: number; // 0-100
  gpa: number; // 0-10.0
  engagementScore: number; // 0-100
  participationScore: number; // 0-100
}

export interface PredictionResult {
  probability: number; // 0-100
  riskLevel: RiskLevel;
  timestamp: string;
  interpretation?: string;
  featureImportance: {
    feature: string;
    impact: number;
  }[];
}

export interface BatchItem {
  student: StudentData;
  prediction: PredictionResult;
}

export interface BatchSummary {
  total: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  averageProbability: number;
  aiInsight?: string;
  results: BatchItem[];
}

export type ViewMode = 'individual' | 'batch' | 'management';

export interface SavedAssessment {
  id: string;
  student: StudentData;
  prediction: PredictionResult;
  savedAt: string;
}
