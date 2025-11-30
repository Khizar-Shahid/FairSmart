import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Trip } from '../models/Trip';
import { Booking } from '../models/Booking';
import { Payment } from '../models/Payment';
import { Seat } from '../models/Seat';
import { Route } from '../models/Route';

export const getDashboardSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const providerId = req.user?._id;
    if (!providerId) {
      res.status(401).json({
        success: false,
        message: 'ERROR: Unauthorized',
      });
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get routes for this provider
    const routes = await Route.find({ providerId });
    const routeIds = routes.map((r) => r._id);

    // Get trips for today
    const tripsToday = await Trip.find({
      routeId: { $in: routeIds },
      date: { $gte: today, $lt: tomorrow },
    }).countDocuments();

    // Get bookings for today
    const trips = await Trip.find({ routeId: { $in: routeIds } }).distinct('_id');
    const bookingsToday = await Booking.find({
      tripId: { $in: trips },
      createdAt: { $gte: today, $lt: tomorrow },
    }).countDocuments();

    // Calculate occupancy rate (simplified)
    const allTrips = await Trip.find({ routeId: { $in: routeIds } }).distinct('_id');
    const totalSeats = await Seat.find({
      tripId: { $in: allTrips },
    }).countDocuments();
    const bookedSeats = await Seat.find({
      tripId: { $in: allTrips },
      status: 'booked',
    }).countDocuments();
    const occupancyRate = totalSeats > 0 ? Math.round((bookedSeats / totalSeats) * 100) : 0;

    // Get revenue for today
    const todayBookings = await Booking.find({
      tripId: { $in: trips },
      createdAt: { $gte: today, $lt: tomorrow },
    }).distinct('_id');
    const paymentsToday = await Payment.find({
      bookingId: { $in: todayBookings },
      status: 'completed',
    }).then((payments) => payments.reduce((sum, p) => sum + p.amount, 0));

    // Get bookings for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const allTripsForBookings = await Trip.find({ routeId: { $in: routeIds } }).distinct('_id');
    const bookingsLast7Days = await Booking.find({
      tripId: { $in: allTripsForBookings },
      createdAt: { $gte: sevenDaysAgo },
    }).then((bookings) => {
      const grouped = bookings.reduce((acc: any, booking: any) => {
        const date = new Date(booking.createdAt).toISOString().split('T')[0];
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {});
      return Object.entries(grouped).map(([date, count]) => ({ date, count: count as number }));
    });

    res.json({
      success: true,
      data: {
        totalTripsToday: tripsToday,
        totalBookingsToday: bookingsToday,
        occupancyRate,
        revenueToday: paymentsToday,
        bookingsLast7Days,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'ERROR: Failed to load dashboard data',
    });
  }
};

