import { RequestHandler } from 'express';
import { EmergencyService } from '../services/emergency/emergency.service.js';

export const emergencyController =
  (e: EmergencyService): RequestHandler =>
  (req, res) => {
    const country = typeof req.query.country === 'string' && req.query.country.length === 2 ? req.query.country : undefined;
    res.json(e.getInfo(country));
  };
