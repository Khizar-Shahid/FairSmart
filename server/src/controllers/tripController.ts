import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Trip } from '../models/Trip';
import { Seat } from '../models/Seat';
import { Route } from '../models/Route';

// Helper function to check and release expired holds
const releaseExpiredHolds = async (seats: any[]) => {
  const now = new Date();
  for (const seat of seats) {
    if (seat.status === 'held' && seat.holdExpiresAt && new Date(seat.holdExpiresAt) < now) {
      seat.status = 'available';
      seat.holdExpiresAt = undefined;
      await seat.save();
    }
  }
};

export const getTrips = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { date, routeId } = req.query;

    const query: any = {};
    
    // Get routes for this provider
    const routes = await Route.find({ providerId });
    const routeIds = routes.map((r) => r._id);
    query.routeId = { $in: routeIds };

    if (date) {
      const startDate = new Date(date as string);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    if (routeId) {
      query.routeId = routeId;
    }

    const trips = await Trip.find(query)
      .populate('routeId busId scheduleId')
      .sort({ date: 1, departureTime: 1 });

    res.json({
      success: true,
      data: trips,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to fetch trips',
    });
  }
};

export const getSeatMap = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { tripId } = req.params;

    // Verify trip belongs to provider
    const trip = await Trip.findById(tripId).populate('routeId');
    if (!trip || (trip.routeId as any).providerId.toString() !== providerId?.toString()) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Trip not found',
      });
      return;
    }

    let seats = await Seat.find({ tripId }).sort({ seatNo: 1 });
    
    // Release expired holds
    await releaseExpiredHolds(seats);
    
    // Refresh seats after releasing holds
    seats = await Seat.find({ tripId }).sort({ seatNo: 1 });

    res.json({
      success: true,
      data: seats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to fetch seat map',
    });
  }
};

export const updateSeat = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { tripId, seatId } = req.params;
    const updates = req.body;

    // Verify trip belongs to provider
    const trip = await Trip.findById(tripId).populate('routeId');
    if (!trip || (trip.routeId as any).providerId.toString() !== providerId?.toString()) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Trip not found',
      });
      return;
    }

    const seat = await Seat.findOneAndUpdate(
      { _id: seatId, tripId },
      updates,
      { new: true }
    );

    if (!seat) {
      res.status(404).json({
        success: false,
        message: 'ERROR: Seat not found',
      });
      return;
    }

    res.json({
      success: true,
      data: seat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to update seat',
    });
  }
};

