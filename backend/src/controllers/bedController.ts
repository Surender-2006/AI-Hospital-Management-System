import { Request, Response } from 'express';
import { db } from '../services/database.js';
import { BedStats } from '../models/types.js';

export class BedController {
  // Get beds for a hospital
  static async getHospitalBeds(req: Request, res: Response) {
    try {
      const { hospitalId } = req.params;
      const hospital = await db.getHospitalById(hospitalId);

      if (!hospital) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }

      res.json({ 
        success: true, 
        data: {
          beds: hospital.beds || [],
          totalBeds: (hospital.beds || []).reduce((sum: number, b: BedStats) => sum + b.total, 0),
          occupiedBeds: (hospital.beds || []).reduce((sum: number, b: BedStats) => sum + b.occupied, 0),
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch beds' });
    }
  }

  // Update bed occupancy
  static async updateBedOccupancy(req: Request, res: Response) {
    try {
      const { hospitalId, bedType } = req.params;
      const { occupied } = req.body;

      if (occupied === undefined || occupied === null) {
        return res.status(400).json({ 
          success: false, 
          error: 'Occupied count is required' 
        });
      }

      const success = await db.updateBedOccupancy(hospitalId, bedType, occupied);

      if (!success) {
        return res.status(404).json({ success: false, error: 'Hospital or bed type not found' });
      }

      const hospital = await db.getHospitalById(hospitalId);
      res.json({ 
        success: true, 
        data: hospital?.beds || []
      });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update bed occupancy' });
    }
  }

  // Get bed availability
  static async getBedAvailability(req: Request, res: Response) {
    try {
      const { hospitalId } = req.params;
      const hospital = await db.getHospitalById(hospitalId);

      if (!hospital) {
        return res.status(404).json({ success: false, error: 'Hospital not found' });
      }

      const availability = (hospital.beds || []).map((bed: BedStats) => ({
        type: bed.type,
        total: bed.total,
        occupied: bed.occupied,
        available: bed.total - bed.occupied,
        occupancyRate: Math.round((bed.occupied / bed.total) * 100),
      }));

      res.json({ success: true, data: availability });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch bed availability' });
    }
  }
}
