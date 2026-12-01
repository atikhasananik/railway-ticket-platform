import express, { type Request, type Response } from 'express';
import app from '../../app.ts';

const availabilityRouter = express.Router();

availabilityRouter.get('/available', (req: Request, res: Response) => {
  res.send('is available');
});

// mount the router on an app
export default availabilityRouter