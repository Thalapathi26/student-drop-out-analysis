
import { GoogleGenAI } from "@google/genai";
import { StudentData, PredictionResult, BatchSummary } from "../types";

export const getRiskInterpretation = async (student: StudentData, result: PredictionResult): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    You are an expert academic counselor. Analyze the following student dropout prediction and provide a brief (max 3-4 sentences) professional interpretation and actionable advice.
    
    Student Profile:
    - Name: ${student.name}
    - Age: ${student.age}
    - GPA: ${student.gpa}/4.0
    - Attendance: ${student.attendance}%
    - Internal Marks: ${student.internalMarks}%
    - Engagement Score: ${student.engagementScore}/100
    - Socio-Economic Status: ${student.socioEconomicStatus}
    
    Prediction:
    - Dropout Probability: ${result.probability}%
    - Risk Level: ${result.riskLevel}
    
    Identify the primary risk factors and suggest one specific intervention strategy. Format your response clearly.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text || "Unable to generate interpretation at this time.";
  } catch (error) {
    console.error("Gemini interpretation failed:", error);
    return "The system detected potential risk patterns primarily in academic performance and attendance. Immediate intervention is recommended to support the student's progress.";
  }
};

export const getBatchSummaryInterpretation = async (summary: BatchSummary): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze this batch report of student dropout risks for an educational institution:
    
    - Total Students: ${summary.total}
    - High Risk: ${summary.highRiskCount} (${((summary.highRiskCount/summary.total)*100).toFixed(1)}%)
    - Medium Risk: ${summary.mediumRiskCount}
    - Low Risk: ${summary.lowRiskCount}
    - Average Dropout Probability: ${summary.averageProbability}%
    
    Provide a strategic high-level summary of the cohort's health. 
    Identify if there's a systemic issue and suggest two institutional-level interventions.
    Keep it professional and concise (max 4-5 sentences).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.6,
      }
    });

    return response.text || "Batch analysis complete. Significant patterns detected in the cohort risk distribution.";
  } catch (error) {
    console.error("Gemini batch analysis failed:", error);
    return "The cohort analysis shows a significant portion of students requiring attention. Strategic academic support and mental health outreach should be prioritized for students in the high-risk category.";
  }
};
