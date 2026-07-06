import { Request, Response } from 'express';
import { db } from '../services/database.js';
import { Doctor } from '../models/types.js';

export class DoctorController {
  // Get all doctors (optionally filtered by hospital)
  static async getAllDoctors(req: Request, res: Response) {
    try {
      const { hospitalId } = req.query;
      const doctors = await db.getDoctors(hospitalId as string);
      res.json({ success: true, data: doctors });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch doctors' });
    }
  }

  // Get doctor by ID
  static async getDoctor(req: Request, res: Response) {
    try {
      const { hospitalId, id } = req.params;
      const doctor = await db.getDoctorById(hospitalId, id);
      
      if (!doctor) {
        return res.status(404).json({ success: false, error: 'Doctor not found' });
      }
      
      res.json({ success: true, data: doctor });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch doctor' });
    }
  }

  // Create new doctor
  static async createDoctor(req: Request, res: Response) {
    try {
      const { hospitalId } = req.params;
      const { name, specialty, status, workload, performanceScore, assignedPatients } = req.body;

      if (!name || !specialty) {
        return res.status(400).json({ 
          success: false, 
          error: 'Missing required fields: name, specialty' 
        });
      }

      const doctor = await db.createDoctor({
        name,
        specialty,
        status: status || 'Available',
        workload: workload || 0,
        performanceScore: performanceScore || 8,
        assignedPatients: assignedPatients || 0,
      }, hospitalId);

      if (!doctor) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }

      res.status(201).json({ success: true, data: doctor });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create doctor' });
    }
  }

  // Update doctor
  static async updateDoctor(req: Request, res: Response) {
    try {
      const { hospitalId, id } = req.params;
      const updates = req.body;

      const updated = await db.updateDoctor(hospitalId, id, updates);
      
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Doctor not found' });
      }

      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update doctor' });
    }
  }

  // Delete doctor
  static async deleteDoctor(req: Request, res: Response) {
    try {
      const { hospitalId, id } = req.params;
      const deleted = await db.deleteDoctor(hospitalId, id);
      
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Doctor not found' });
      }

      res.json({ success: true, message: 'Doctor deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete doctor' });
    }
  }

  // Update doctor status
  static async updateDoctorStatus(req: Request, res: Response) {
    try {
      const { hospitalId, id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ success: false, error: 'Status is required' });
      }

      const updated = await db.updateDoctor(hospitalId, id, { status });
      
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Doctor not found' });
      }

      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update doctor status' });
    }
  }

  // Get available doctors
  static async getAvailableDoctors(req: Request, res: Response) {
    try {
      const { hospitalId } = req.params;
      const hospital = await db.getHospitalById(hospitalId);
      
      if (!hospital) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }

      const available = hospital.doctors?.filter((d: Doctor) => d.status === 'Available') || [];
      res.json({ success: true, data: available });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch available doctors' });
    }
  }
}
