import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Fare } from '../models/Fare';
import { Route } from '../models/Route';

export const getFares = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const fares = await Fare.find({ routeId }).populate('fromStopId toStopId');
    res.json({
      success: true,
      data: fares,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to fetch fares',
    });
  }
};

export const createFare = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { routeId } = req.params;
    const { fromStopId, toStopId, seatClass, amount } = req.body;

    // Verify route belongs to provider
    const route = await Route.findOne({ _id: routeId, providerId });
    if (!route) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Route not found',
      });
      return;
    }

    if (!fromStopId || !toStopId || !amount) {
      res.status(400).json({
        success: false,
        message: 'ERROR: From stop, to stop, and amount are required',
      });
      return;
    }

    const fare = new Fare({
      routeId,
      fromStopId,
      toStopId,
      seatClass,
      amount,
    });

    await fare.save();
    res.status(201).json({
      success: true,
      data: fare,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to create fare',
    });
  }
};

export const updateFare = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { fareId } = req.params;
    const updates = req.body;

    // Verify fare belongs to provider's route
    const fare = await Fare.findById(fareId).populate('routeId');
    if (!fare || (fare.routeId as any).providerId.toString() !== providerId?.toString()) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Fare not found',
      });
      return;
    }

    const updatedFare = await Fare.findByIdAndUpdate(fareId, updates, { new: true });
    res.json({
      success: true,
      data: updatedFare,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update fare',
    });
  }
};

