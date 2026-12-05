import { RequestHandler } from 'express';
import { MoodService } from '../services/mood/mood.service.js';

export const moodController =
  (mood: MoodService): RequestHandler =>
  (req, res) => {
    res.json(mood.respond(req.body.mood));
  };
