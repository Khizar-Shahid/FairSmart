import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Payment } from '../models/Payment';
import { Trip } from '../models/Trip';
import { Seat } from '../models/Seat';
import { Rating } from '../models/Rating';
import { Booking } from '../models/Booking';
import { Route } from '../models/Route';
import { Driver } from '../models/Driver';

export const getRevenueReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { from, to, routeId } = req.query;

    const fromDate = new Date(from as string);
    const toDate = new Date(to as string);
    toDate.setHours(23, 59, 59, 999);

    // Get routes for this provider
    const routes = await Route.find({ providerId });
    const routeIds = routes.map((r) => r._id);
    
    const query: any = {
      createdAt: { $gte: fromDate, $lte: toDate },
      status: 'completed',
    };

    if (routeId) {
      query.bookingId = {
        $in: await Booking.find({ tripId: { $in: await Trip.find({ routeId }).distinct('_id') } }).distinct('_id'),
      };
    } else {
      const trips = await Trip.find({ routeId: { $in: routeIds } }).distinct('_id');
      const bookings = await Booking.find({ tripId: { $in: trips } }).distinct('_id');
      query.bookingId = { $in: bookings };
    }

    const payments = await Payment.find(query).populate('bookingId');
    
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const tripCount = new Set(payments.map((p: any) => p.bookingId?.tripId?.toString())).size;
    const averageRevenuePerTrip = tripCount > 0 ? totalRevenue / tripCount : 0;

    // Group by date
    const revenueOverTime = payments.reduce((acc: any, payment: any) => {
      const date = new Date(payment.createdAt).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + payment.amount;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        totalRevenue,
        averageRevenuePerTrip: Math.round(averageRevenuePerTrip),
        revenueOverTime: Object.entries(revenueOverTime).map(([date, revenue]) => ({
          date,
          revenue,
        })),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to generate revenue report',
    });
  }
};

export const getUtilizationReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { from, to, routeId } = req.query;

    const fromDate = new Date(from as string);
    const toDate = new Date(to as string);
    toDate.setHours(23, 59, 59, 999);

    const routes = await Route.find({ providerId });
    const routeIds = routes.map((r) => r._id);

    const tripQuery: any = {
      date: { $gte: fromDate, $lte: toDate },
    };

    if (routeId) {
      tripQuery.routeId = routeId;
    } else {
      tripQuery.routeId = { $in: routeIds };
    }

    const trips = await Trip.find(tripQuery);
    const tripsRun = trips.filter((t) => t.status !== 'cancelled').length;
    const cancelledTrips = trips.filter((t) => t.status === 'cancelled').length;

    const tripIds = trips.map((t) => t._id);
    const seats = await Seat.find({ tripId: { $in: tripIds } });
    const totalSeats = seats.length;
    const bookedSeats = seats.filter((s) => s.status === 'booked').length;
    const avgOccupancy = totalSeats > 0 ? Math.round((bookedSeats / totalSeats) * 100) : 0;

    // Utilization per day
    const utilizationPerDay = trips.reduce((acc: any, trip) => {
      const date = trip.date.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { total: 0, booked: 0 };
      }
      return acc;
    }, {});

    for (const date in utilizationPerDay) {
      const dayTrips = trips.filter((t) => t.date.toISOString().split('T')[0] === date);
      const dayTripIds = dayTrips.map((t) => t._id);
      const daySeats = await Seat.find({ tripId: { $in: dayTripIds } });
      utilizationPerDay[date] = {
        date,
        utilization: daySeats.length > 0
          ? Math.round((daySeats.filter((s) => s.status === 'booked').length / daySeats.length) * 100)
          : 0,
      };
    }

    res.json({
      success: true,
      data: {
        avgOccupancy,
        tripsRun,
        cancelledTrips,
        utilizationPerDay: Object.values(utilizationPerDay),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to generate utilization report',
    });
  }
};

export const getRatingsReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    const { from, to } = req.query;

    const fromDate = new Date(from as string);
    const toDate = new Date(to as string);
    toDate.setHours(23, 59, 59, 999);

    const routes = await Route.find({ providerId });
    const routeIds = routes.map((r) => r._id);
    const trips = await Trip.find({ routeId: { $in: routeIds } }).distinct('_id');
    const ratings = await Rating.find({
      tripId: { $in: trips },
      createdAt: { $gte: fromDate, $lte: toDate },
    });

    const averageDriverRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length
        : 0;

    // Top drivers
    const driverRatings = ratings.reduce((acc: any, rating) => {
      if (rating.driverId) {
        const driverId = rating.driverId.toString();
        if (!acc[driverId]) {
          acc[driverId] = { scores: [] };
        }
        acc[driverId].scores.push(rating.score);
      }
      return acc;
    }, {});

    const topDrivers = await Promise.all(
      Object.entries(driverRatings)
        .map(async ([driverId, data]: [string, any]) => {
          const driver = await Driver.findById(driverId);
          return {
            driverId,
            driverName: driver?.name || 'Unknown',
            averageRating: data.scores.reduce((a: number, b: number) => a + b, 0) / data.scores.length,
          };
        })
        .slice(0, 5)
    );

    // Top routes
    const routeRatings = ratings.reduce((acc: any, rating) => {
      const trip = trips.find((t) => t._id.toString() === rating.tripId.toString());
      if (trip) {
        const routeId = trip.routeId.toString();
        if (!acc[routeId]) {
          acc[routeId] = { scores: [] };
        }
        acc[routeId].scores.push(rating.score);
      }
      return acc;
    }, {});

    const topRoutes = await Promise.all(
      Object.entries(routeRatings)
        .map(async ([routeId, data]: [string, any]) => {
          const route = await Route.findById(routeId);
          return {
            routeId,
            routeName: route?.name || 'Unknown',
            averageRating: data.scores.reduce((a: number, b: number) => a + b, 0) / data.scores.length,
          };
        })
        .slice(0, 5)
    );

    res.json({
      success: true,
      data: {
        averageDriverRating: Math.round(averageDriverRating * 10) / 10,
        topDrivers: topDrivers.sort((a, b) => b.averageRating - a.averageRating),
        topRoutes: topRoutes.sort((a, b) => b.averageRating - a.averageRating),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to generate ratings report',
    });
  }
};

export const exportReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, report } = req.query;
    // This is a stub - in production, you would generate CSV/PDF here
    res.json({
      success: true,
      message: `Export ${type} for ${report} report initiated`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to export report',
    });
  }
};

