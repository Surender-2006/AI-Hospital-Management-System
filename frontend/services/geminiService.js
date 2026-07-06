import { GoogleGenAI, Type } from "@google/genai";
import { Severity } from "../types";

export class HospitalAIService {
  // Smart symptom keyword mapping for intelligent fallback
  symptomDatabase = {
    critical: {
      keywords: [
        "chest pain",
        "heart attack",
        "stroke",
        "seizure",
        "unconscious",
        "severe bleeding",
        "difficulty breathing",
      ],
      data: {
        severity: Severity.CRITICAL,
        riskPrediction: "Potential life-threatening emergency",
        recommendedDepartment: "Emergency ICU",
        immediateActions: [
          "Call ambulance immediately",
          "Begin cardiopulmonary resuscitation if needed",
          "Monitor vital signs continuously",
          "Prepare for emergency intervention",
        ],
        isEmergency: true,
      },
    },
    high: {
      keywords: [
        "fever",
        "high fever",
        "pneumonia",
        "severe pain",
        "vomiting blood",
        "difficulty breathing",
        "severe infection",
      ],
      data: {
        severity: Severity.HIGH,
        riskPrediction: "Serious condition requiring urgent care",
        recommendedDepartment: "Internal Medicine",
        immediateActions: [
          "Immediate vital signs assessment",
          "Blood tests and cultures",
          "IV access setup",
          "Physician consultation within 30 minutes",
        ],
        isEmergency: true,
      },
    },
    medium: {
      keywords: [
        "moderate pain",
        "moderate fever",
        "nausea",
        "vomiting",
        "diarrhea",
        "headache",
        "dizziness",
        "injury",
      ],
      data: {
        severity: Severity.MEDIUM,
        riskPrediction: "Significant symptoms requiring medical evaluation",
        recommendedDepartment: "General Medicine",
        immediateActions: [
          "Complete physical examination",
          "Relevant lab tests",
          "Pain management",
          "Observation for 2-4 hours",
        ],
        isEmergency: false,
      },
    },
    low: {
      keywords: [
        "cold",
        "mild cough",
        "sore throat",
        "mild pain",
        "mild fever",
        "runny nose",
        "sneeze",
        "headache",
      ],
      data: {
        severity: Severity.LOW,
        riskPrediction: "Minor illness or condition",
        recommendedDepartment: "General Practice",
        immediateActions: [
          "Prescribe over-the-counter medication",
          "Rest and hydration",
          "Monitor symptoms",
          "Follow-up in 3-5 days if symptoms persist",
        ],
        isEmergency: false,
      },
    },
  };

  // Method to analyze symptoms using Gemini with intelligent fallback
  async analyzeEmergency(symptoms) {
    try {
      // Try to use Gemini API if API key is available
      if (process.env.API_KEY) {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        // Using gemini-3-pro-preview for clinical reasoning and advanced triage tasks
        const response = await ai.models.generateContent({
          model: "gemini-3-pro-preview",
          contents: `Perform clinical triage for these symptoms: "${symptoms}". Categorize into LOW, MEDIUM, HIGH, or CRITICAL.`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                severity: {
                  type: Type.STRING,
                  description: "One of: LOW, MEDIUM, HIGH, CRITICAL",
                },
                riskPrediction: {
                  type: Type.STRING,
                  description: "Predicted condition risk",
                },
                recommendedDepartment: {
                  type: Type.STRING,
                  description: "Target department e.g. Cardiology, Neurology",
                },
                immediateActions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "First aid or immediate steps",
                },
                isEmergency: {
                  type: Type.BOOLEAN,
                  description: "True if HIGH or CRITICAL",
                },
              },
              required: [
                "severity",
                "riskPrediction",
                "recommendedDepartment",
                "immediateActions",
                "isEmergency",
              ],
            },
          },
        });

        const jsonStr = response.text || "{}";
        return JSON.parse(jsonStr.trim());
      } else {
        // Smart fallback: analyze symptoms and return relevant triage
        return this.intelligentFallbackAnalysis(symptoms);
      }
    } catch (e) {
      console.error("Failed to analyze symptoms", e);
      // Return intelligent fallback on error instead of random data
      return this.intelligentFallbackAnalysis(symptoms);
    }
  }

  // Intelligent fallback analysis based on symptom keywords
  intelligentFallbackAnalysis(symptoms) {
    const lowerSymptoms = symptoms.toLowerCase();

    // Check critical keywords first
    if (
      this.symptomDatabase.critical.keywords.some((keyword) =>
        lowerSymptoms.includes(keyword),
      )
    ) {
      return this.symptomDatabase.critical.data;
    }

    // Check high priority keywords
    if (
      this.symptomDatabase.high.keywords.some((keyword) =>
        lowerSymptoms.includes(keyword),
      )
    ) {
      return this.symptomDatabase.high.data;
    }

    // Check medium priority keywords
    if (
      this.symptomDatabase.medium.keywords.some((keyword) =>
        lowerSymptoms.includes(keyword),
      )
    ) {
      return this.symptomDatabase.medium.data;
    }

    // Default to low priority
    return this.symptomDatabase.low.data;
  }
}

export const hospitalAI = new HospitalAIService();
