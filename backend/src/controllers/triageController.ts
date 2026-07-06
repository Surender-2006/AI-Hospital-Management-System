import { Request, Response } from 'express';
import { db } from '../services/database.js';
import { Severity } from '../models/types.js';

export class TriageController {
  // Process triage request (AI-based risk assessment)
  static async processTriage(req: Request, res: Response) {
    try {
      const { symptoms, vitals, medicalHistory } = req.body;

      if (!symptoms || symptoms.length === 0) {
        return res.status(400).json({ 
          success: false, 
          error: 'Symptoms are required' 
        });
      }

      // Simulate triage logic based on symptoms and vitals
      const severity = TriageController.calculateSeverity(symptoms, vitals);
      const riskPrediction = TriageController.analyzeMedicalHistory(medicalHistory, symptoms);
      const recommendedDepartment = TriageController.getRecommendedDepartment(severity, symptoms);
      const immediateActions = TriageController.getImmediateActions(severity);

      await db.addLog({
        event: `Triage processed - Severity: ${severity}`,
        type: severity === Severity.CRITICAL ? 'CRITICAL' : 'INFO',
      });

      res.json({
        success: true,
        data: {
          severity,
          riskPrediction,
          recommendedDepartment,
          immediateActions,
          isEmergency: severity === Severity.CRITICAL || severity === Severity.HIGH,
          timestamp: new Date().toISOString(),
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to process triage' });
    }
  }

  // Calculate severity based on symptoms and vitals
  private static calculateSeverity(symptoms: string[], vitals?: any): Severity {
    const criticalSymptoms = ['chest pain', 'difficulty breathing', 'unconscious', 'severe bleeding'];
    const highSymptoms = ['high fever', 'severe pain', 'confusion', 'severe dizziness'];

    const hasCritical = symptoms.some(s => 
      criticalSymptoms.some(cs => s.toLowerCase().includes(cs))
    );

    if (hasCritical) return Severity.CRITICAL;

    const hasHigh = symptoms.some(s => 
      highSymptoms.some(hs => s.toLowerCase().includes(hs))
    );

    if (hasHigh) return Severity.HIGH;

    if (symptoms.length > 3) return Severity.MEDIUM;

    return Severity.LOW;
  }

  // Analyze medical history for risk prediction
  private static analyzeMedicalHistory(medicalHistory?: string[], symptoms?: string[]): string {
    if (!medicalHistory || medicalHistory.length === 0) {
      return 'No significant medical history. Risk level: Standard';
    }

    const riskFactors = medicalHistory.filter(h => 
      ['diabetes', 'hypertension', 'heart disease', 'asthma'].some(rf => 
        h.toLowerCase().includes(rf)
      )
    );

    if (riskFactors.length > 2) {
      return 'Multiple risk factors detected. High risk patient. Requires careful monitoring.';
    }

    if (riskFactors.length > 0) {
      return 'Some risk factors present. Moderate risk. Standard monitoring recommended.';
    }

    return 'No major risk factors identified. Low risk assessment.';
  }

  // Get recommended department based on severity and symptoms
  private static getRecommendedDepartment(severity: Severity, symptoms: string[]): string {
    if (severity === Severity.CRITICAL) return 'Emergency';

    const symptomDepts: { [key: string]: string } = {
      'chest': 'Cardiology',
      'breathing': 'Respiratory/Pulmonology',
      'stomach': 'Gastroenterology',
      'head': 'Neurology',
      'pain': 'General Medicine',
      'fever': 'Infectious Disease',
      'wound': 'Surgery',
      'pregnancy': 'Obstetrics',
    };

    for (const symptom of symptoms) {
      for (const [key, dept] of Object.entries(symptomDepts)) {
        if (symptom.toLowerCase().includes(key)) {
          return dept;
        }
      }
    }

    return 'General Medicine';
  }

  // Get immediate actions based on severity
  private static getImmediateActions(severity: Severity): string[] {
    const actionMap: { [key in Severity]: string[] } = {
      [Severity.CRITICAL]: [
        'Immediate doctor assessment required',
        'Prepare emergency room',
        'Get available ICU bed',
        'Continuous vital monitoring',
        'Call specialized team if needed',
      ],
      [Severity.HIGH]: [
        'Urgent doctor assessment',
        'Prepare treatment room',
        'Check bed availability',
        'Continuous monitoring',
        'Queue for specialist if needed',
      ],
      [Severity.MEDIUM]: [
        'Doctor assessment within 30 minutes',
        'Standard monitoring',
        'Prepare for possible admission',
        'Specialist consultation if needed',
      ],
      [Severity.LOW]: [
        'Doctor assessment within 1 hour',
        'Basic monitoring',
        'Outpatient care evaluation',
        'Follow-up appointment scheduling',
      ],
    };

    return actionMap[severity];
  }
}
