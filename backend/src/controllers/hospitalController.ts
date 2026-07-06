import { Request, Response } from 'express';
import { db } from '../services/database.js';
import { Hospital } from '../models/types.js';

export class HospitalController {
  // Get all hospitals
  static async getAllHospitals(req: Request, res: Response) {
    try {
      const hospitals = await db.getHospitals();
      res.json({ success: true, data: hospitals });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch hospitals' });
    }
  }

  // Get hospital by ID
  static async getHospital(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const hospital = await db.getHospitalById(id);
      
      if (!hospital) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }
      
      res.json({ success: true, data: hospital });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch hospital' });
    }
  }

  // Create new hospital
  static async createHospital(req: Request, res: Response) {
    try {
      const { name, location, rating, phone, type } = req.body;
      
      if (!name || !location?.city || !location?.country) {
        return res.status(400).json({ 
          success: false, 
          error: 'Missing required fields: name, location (city, country)' 
        });
      }

      const hospital = await db.createHospital({
        name,
        location,
        rating,
        phone,
        type,
      });

      res.status(201).json({ success: true, data: hospital });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create hospital' });
    }
  }

  // Update hospital
  static async updateHospital(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updated = await db.updateHospital(id, updates);
      
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }

      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update hospital' });
    }
  }

  // Delete hospital
  static async deleteHospital(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await db.deleteHospital(id);
      
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }

      res.json({ success: true, message: 'Hospital deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete hospital' });
    }
  }

  // Get hospital statistics
  static async getHospitalStats(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const hospital = await db.getHospitalById(id);
      
      if (!hospital) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }

      res.json({ 
        success: true, 
        data: {
          stats: hospital.stats,
          beds: hospital.beds,
          doctorsCount: hospital.doctors?.length || 0,
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch hospital stats' });
    }
  }

  // Update hospital statistics
  static async updateHospitalStats(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { loadLevel, waitingCount, avgWaitTime, doctorsActive } = req.body;

      const updated = await db.updateHospitalStats(id, {
        loadLevel,
        waitingCount,
        avgWaitTime,
        doctorsActive,
      });

      if (!updated) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }

      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update hospital stats' });
    }
  }
}
