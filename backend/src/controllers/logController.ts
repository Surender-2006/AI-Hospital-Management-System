import { Request, Response } from 'express';
import { db } from '../services/database.js';

export class LogController {
  // Get operational logs
  static async getLogs(req: Request, res: Response) {
    try {
      const { limit } = req.query;
      const logs = await db.getLogs(limit ? parseInt(limit as string) : 100);
      res.json({ success: true, data: logs });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch logs' });
    }
  }

  // Get logs filtered by type
  static async getLogsByType(req: Request, res: Response) {
    try {
      const { type } = req.params;
      const allLogs = await db.getLogs(500);
      const filtered = allLogs.filter(log => log.type === type);
      
      res.json({ success: true, data: filtered });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch logs' });
    }
  }

  // Clear logs
  static async clearLogs(req: Request, res: Response) {
    try {
      await db.clearLogs();
      res.json({ success: true, message: 'Logs cleared successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to clear logs' });
    }
  }
}
