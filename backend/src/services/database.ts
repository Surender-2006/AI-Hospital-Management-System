import mongoose, { Schema, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { config } from 'dotenv';
import { Hospital, Doctor, BedStats, OperationalLog, HospitalStats } from '../models/types.js';

config();

// Define Mongoose schemas
const BedStatsSchema = new Schema({
  type: { type: String, enum: ['ICU', 'Oxygen', 'General', 'Emergency'], required: true },
  total: { type: Number, required: true },
  occupied: { type: Number, required: true }
});

const DoctorSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  specialty: { type: String, required: true },
  status: { type: String, enum: ['Available', 'In Surgery', 'On Break', 'Emergency'], required: true },
  workload: { type: Number, required: true },
  performanceScore: { type: Number, required: true },
  assignedPatients: { type: Number, required: true }
});

const HospitalStatsSchema = new Schema({
  loadLevel: { type: Number, required: true },
  waitingCount: { type: Number, required: true },
  avgWaitTime: { type: Number, required: true },
  doctorsActive: { type: Number, required: true }
});

const HospitalSchema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  location: {
    city: { type: String, required: true },
    state: String,
    country: { type: String, required: true },
    address: String,
    lat: Number,
    lng: Number
  },
  rating: Number,
  phone: String,
  type: String,
  stats: HospitalStatsSchema,
  beds: [BedStatsSchema],
  doctors: [DoctorSchema]
});

const OperationalLogSchema = new Schema({
  id: { type: String, required: true },
  timestamp: { type: String, required: true },
  event: { type: String, required: true },
  type: { type: String, enum: ['INFO', 'ALERT', 'SUCCESS', 'CRITICAL'], required: true }
});

// Create models
const HospitalModel = mongoose.model<Hospital & Document>('Hospital', HospitalSchema);
const OperationalLogModel = mongoose.model<OperationalLog & Document>('OperationalLog', OperationalLogSchema);

export class Database {
  constructor() {
    this.connect();
  }

  private async connect() {
    try {
      const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/auraguard';
      await mongoose.connect(uri);
      console.log(`Connected to MongoDB at ${uri}`);
    } catch (error) {
      console.error('MongoDB connection error:', error);
    }
  }

  // ============== HOSPITAL OPERATIONS ==============

  async getHospitals(): Promise<Hospital[]> {
    const hospitals = await HospitalModel.find();
    return hospitals.map(h => h.toObject());
  }

  async getHospitalById(id: string): Promise<Hospital | undefined> {
    const hospital = await HospitalModel.findOne({ id });
    return hospital ? hospital.toObject() : undefined;
  }

  async createHospital(hospital: Omit<Hospital, 'id'>): Promise<Hospital> {
    const id = uuidv4();
    const newHospital = new HospitalModel({
      ...hospital,
      id,
      stats: hospital.stats || {
        loadLevel: Math.floor(Math.random() * 100),
        waitingCount: Math.floor(Math.random() * 50),
        avgWaitTime: Math.floor(Math.random() * 120),
        doctorsActive: hospital.doctors?.length || 0,
      },
      beds: hospital.beds || [
        { type: 'ICU', total: 20, occupied: Math.floor(Math.random() * 20) },
        { type: 'Oxygen', total: 30, occupied: Math.floor(Math.random() * 30) },
        { type: 'General', total: 100, occupied: Math.floor(Math.random() * 100) },
        { type: 'Emergency', total: 15, occupied: Math.floor(Math.random() * 15) },
      ],
    });
    await newHospital.save();
    await this.addLog({
      event: `Hospital created: ${hospital.name}`,
      type: 'SUCCESS',
    });
    return newHospital.toObject();
  }

  async updateHospital(id: string, updates: Partial<Hospital>): Promise<Hospital | undefined> {
    const hospital = await HospitalModel.findOneAndUpdate({ id }, updates, { new: true });
    if (hospital) {
      await this.addLog({
        event: `Hospital updated: ${hospital.name}`,
        type: 'INFO',
      });
    }
    return hospital ? hospital.toObject() : undefined;
  }

  async deleteHospital(id: string): Promise<boolean> {
    const hospital = await HospitalModel.findOneAndDelete({ id });
    if (hospital) {
      await this.addLog({
        event: `Hospital deleted: ${hospital.name}`,
        type: 'ALERT',
      });
    }
    return !!hospital;
  }

  // ============== DOCTOR OPERATIONS ==============

  async getDoctors(hospitalId?: string): Promise<Doctor[]> {
    if (hospitalId) {
      const hospital = await HospitalModel.findOne({ id: hospitalId });
      return hospital?.doctors || [];
    }
    // Get all doctors from all hospitals
    const hospitals = await HospitalModel.find();
    const allDoctors: Doctor[] = [];
    hospitals.forEach(h => {
      if (h.doctors) allDoctors.push(...h.doctors);
    });
    return allDoctors;
  }

  async getDoctorById(hospitalId: string, doctorId: string): Promise<Doctor | undefined> {
    const hospital = await HospitalModel.findOne({ id: hospitalId });
    return hospital?.doctors?.find(d => d.id === doctorId);
  }

  async createDoctor(doctor: Omit<Doctor, 'id'>, hospitalId: string): Promise<Doctor | undefined> {
    const hospital = await HospitalModel.findOne({ id: hospitalId });
    if (!hospital) return undefined;

    const id = uuidv4();
    const newDoctor: Doctor = { ...doctor, id };

    if (!hospital.doctors) hospital.doctors = [];
    hospital.doctors.push(newDoctor);
    await hospital.save();

    await this.addLog({
      event: `Doctor added: ${doctor.name} (${doctor.specialty})`,
      type: 'SUCCESS',
    });
    return newDoctor;
  }

  async updateDoctor(hospitalId: string, doctorId: string, updates: Partial<Doctor>): Promise<Doctor | undefined> {
    const hospital = await HospitalModel.findOne({ id: hospitalId });
    if (!hospital || !hospital.doctors) return undefined;

    const doctorIndex = hospital.doctors.findIndex(d => d.id === doctorId);
    if (doctorIndex === -1) return undefined;

    hospital.doctors[doctorIndex] = { ...hospital.doctors[doctorIndex], ...updates };
    await hospital.save();

    await this.addLog({
      event: `Doctor updated: ${hospital.doctors[doctorIndex].name} - Status: ${hospital.doctors[doctorIndex].status}`,
      type: 'INFO',
    });
    return hospital.doctors[doctorIndex];
  }

  async deleteDoctor(hospitalId: string, doctorId: string): Promise<boolean> {
    const hospital = await HospitalModel.findOne({ id: hospitalId });
    if (!hospital || !hospital.doctors) return false;

    const doctorIndex = hospital.doctors.findIndex(d => d.id === doctorId);
    if (doctorIndex === -1) return false;

    const doctor = hospital.doctors[doctorIndex];
    hospital.doctors.splice(doctorIndex, 1);
    await hospital.save();

    await this.addLog({
      event: `Doctor removed: ${doctor.name}`,
      type: 'ALERT',
    });
    return true;
  }

  // ============== BED OPERATIONS ==============

  async updateBedOccupancy(hospitalId: string, bedType: string, occupied: number): Promise<boolean> {
    const hospital = await HospitalModel.findOne({ id: hospitalId });
    if (!hospital || !hospital.beds) return false;

    const bed = hospital.beds.find((b: BedStats) => b.type === bedType);
    if (!bed) return false;

    bed.occupied = Math.min(occupied, bed.total);
    await hospital.save();

    await this.addLog({
      event: `Bed updated: ${bedType} - Occupied: ${occupied}/${bed.total}`,
      type: 'INFO',
    });
    return true;
  }

  // ============== OPERATIONAL LOG ==============

  async getLogs(limit: number = 100): Promise<OperationalLog[]> {
    const logs = await OperationalLogModel.find().sort({ timestamp: -1 }).limit(limit);
    return logs.map(l => l.toObject()).reverse();
  }

  async addLog(log: Omit<OperationalLog, 'id' | 'timestamp'>): Promise<void> {
    const operationalLog = new OperationalLogModel({
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      ...log,
    });
    await operationalLog.save();
  }

  async clearLogs(): Promise<void> {
    await OperationalLogModel.deleteMany({});
  }

  // ============== STATS ==============

  async getHospitalStats(hospitalId: string): Promise<HospitalStats | undefined> {
    const hospital = await HospitalModel.findOne({ id: hospitalId });
    return hospital?.stats;
  }

  async updateHospitalStats(hospitalId: string, stats: Partial<HospitalStats>): Promise<HospitalStats | undefined> {
    const hospital = await HospitalModel.findOne({ id: hospitalId });
    if (!hospital || !hospital.stats) return undefined;

    hospital.stats = { ...hospital.stats, ...stats };
    await hospital.save();
    return hospital.stats;
  }
}

// Singleton instance
export const db = new Database();
