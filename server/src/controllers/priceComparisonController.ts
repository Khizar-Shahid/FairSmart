import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Fare } from '../models/Fare';
import { Trip } from '../models/Trip';
import { Seat } from '../models/Seat';

export const getPriceComparison = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fromStopId, toStopId, date } = req.query;

    if (!fromStopId || !toStopId || !date) {
      res.status(400).json({
        success: false,
        message: 'ERROR: From stop, to stop, and date are required',
      });
      return;
    }

    // Find fares for this route segment
    const fares = await Fare.find({
      fromStopId,
      toStopId,
    }).populate('routeId');

    // Get trips for the date
    const tripDate = new Date(date as string);
    tripDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(tripDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const trips = await Trip.find({
      date: { $gte: tripDate, $lt: nextDay },
      routeId: { $in: fares.map((f) => f.routeId) },
    }).populate('routeId busId scheduleId');

    // Build comparison data
    const comparisons = await Promise.all(
      trips.map(async (trip: any) => {
        const fare = fares.find((f) => f.routeId.toString() === trip.routeId._id.toString());
        const seats = await Seat.find({ tripId: trip._id });
        const availableSeats = seats.filter((s) => s.status === 'available').length;

        return {
          operator: trip.routeId.providerId?.companyName || 'FareSmart',
          departureTime: trip.departureTime || trip.scheduleId?.departureTime || 'N/A',
          fare: fare?.amount || 0,
          rating: 4.5, // This would come from ratings aggregation
          availableSeats,
        };
      })
    );

    res.json({
      success: true,
      data: comparisons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to fetch price comparison',
    });
  }
};

