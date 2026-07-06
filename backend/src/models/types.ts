export enum Severity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  status: 'Available' | 'In Surgery' | 'On Break' | 'Emergency';
  workload: number; // 0-100
  performanceScore: number; // 0-10
  assignedPatients: number;
}

export interface BedStats {
  type: 'ICU' | 'Oxygen' | 'General' | 'Emergency';
  total: number;
  occupied: number;
}

export interface TriageResponse {
  severity: Severity;
  riskPrediction: string;
  recommendedDepartment: string;
  immediateActions: string[];
  isEmergency: boolean;
}

export interface OperationalLog {
  id: string;
  timestamp: string;
  event: string;
  type: 'INFO' | 'ALERT' | 'SUCCESS' | 'CRITICAL';
}

export interface HospitalStats {
  loadLevel: number; // 0-100
  waitingCount: number;
  avgWaitTime: number; // minutes
  doctorsActive: number;
}

export interface Hospital {
  id: string;
  name: string;
  location: {
    city: string;
    state?: string;
    country: string;
    address?: string;
    lat?: number;
    lng?: number;
  };
  rating?: number; // 1-5
  phone?: string;
  type?: string; // General, Specialty, etc.
  stats?: HospitalStats;
  beds?: BedStats[];
  doctors?: Doctor[];
}
