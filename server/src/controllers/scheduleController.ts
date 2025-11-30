import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Schedule } from '../models/Schedule';
import { Route } from '../models/Route';

export const getSchedule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { routeId } = req.params;

    // Verify route belongs to provider
    const route = await Route.findOne({ _id: routeId, providerId });
    if (!route) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Route not found',
      });
      return;
    }

    const schedule = await Schedule.findOne({ routeId });
    res.json({
      success: true,
      data: schedule || null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to fetch schedule',
    });
  }
};

export const updateSchedule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { routeId } = req.params;
    const { weekdays, departureTime, busId } = req.body;

    // Verify route belongs to provider
    const route = await Route.findOne({ _id: routeId, providerId });
    if (!route) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Route not found',
      });
      return;
    }

    if (!weekdays || !departureTime || !busId) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Weekdays, departure time, and bus ID are required',
      });
      return;
    }

    const schedule = await Schedule.findOneAndUpdate(
      { routeId },
      { routeId, weekdays, departureTime, busId },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      data: schedule,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update schedule',
    });
  }
};

