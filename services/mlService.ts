
import { StudentData, PredictionResult, RiskLevel } from '../types';

/**
 * Simulates a trained Random Forest model's inference logic.
 * In a production Python environment, this would be handled by joblib.load().
 */
export const predictDropoutRisk = (data: StudentData): PredictionResult => {
  // Weights (Simulated from an offline Random Forest training session)
  const weights = {
    attendance: -0.4, // High attendance reduces risk
    gpa: -0.3,        // High GPA reduces risk
    engagement: -0.15, // High engagement reduces risk
    internalMarks: -0.1,
    ses: { 'Low': 15, 'Medium': 5, 'High': 0 }, // Categorical impact
    age: 0.05, // Slight increase in risk for older students in this cohort
  };

  // Preprocessing & Normalization (Simulating Scikit-learn Pipeline)
  const normAttendance = (100 - data.attendance) / 100; // Risk contribution
  const normGpa = (10.0 - data.gpa) / 10.0;
  const normEngagement = (100 - data.engagementScore) / 100;
  const normInternal = (100 - data.internalMarks) / 100;

  // Base score calculation
  let riskScore = (
    normAttendance * 40 +
    normGpa * 25 +
    normEngagement * 15 +
    normInternal * 10 +
    weights.ses[data.socioEconomicStatus]
  );

  // Apply non-linear adjustments (simulating complex trees)
  if (data.attendance < 75) riskScore += 10;
  if (data.gpa < 2.0) riskScore += 15;
  if (data.engagementScore < 40) riskScore += 5;

  // Clip to 0-100
  const probability = Math.min(Math.max(Math.round(riskScore), 0), 100);

  let riskLevel: RiskLevel = 'Low';
  if (probability >= 70) riskLevel = 'High';
  else if (probability >= 40) riskLevel = 'Medium';

  // Feature Importance breakdown for UI
  const featureImportance = [
    { feature: 'Attendance', impact: normAttendance * 40 },
    { feature: 'GPA', impact: normGpa * 25 },
    { feature: 'Engagement', impact: normEngagement * 15 },
    { feature: 'Socio-Econ', impact: weights.ses[data.socioEconomicStatus] }
  ].sort((a, b) => b.impact - a.impact);

  return {
    probability,
    riskLevel,
    timestamp: new Date().toISOString(),
    featureImportance
  };
};
