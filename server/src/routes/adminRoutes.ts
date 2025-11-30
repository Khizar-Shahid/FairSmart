import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getDashboardSummary } from '../controllers/dashboardController';
import {
  getDrivers,
  createDriver,
  updateDriver,
  updateDriverStatus,
} from '../controllers/driverController';
import {
  getBuses,
  createBus,
  updateBus,
  updateBusStatus,
} from '../controllers/busController';
import {
  getRoutes,
  createRoute,
  updateRoute,
  addStop,
  updateStop,
} from '../controllers/routeController';
import {
  getSchedule,
  updateSchedule,
} from '../controllers/scheduleController';
import {
  getFares,
  createFare,
  updateFare,
} from '../controllers/fareController';
import {
  getTrips,
  getSeatMap,
  updateSeat,
} from '../controllers/tripController';
import {
  getRevenueReport,
  getUtilizationReport,
  getRatingsReport,
  exportReport,
} from '../controllers/reportsController';
import { getPriceComparison } from '../controllers/priceComparisonController';

const router = Router();

// All admin routes require authentication
router.use(authMiddleware);

// Dashboard
router.get('/dashboard/summary', getDashboardSummary);

// Drivers
router.get('/drivers', getDrivers);
router.post('/drivers', createDriver);
router.put('/drivers/:id', updateDriver);
router.patch('/drivers/:id/status', updateDriverStatus);

// Buses
router.get('/buses', getBuses);
router.post('/buses', createBus);
router.put('/buses/:id', updateBus);
router.patch('/buses/:id/status', updateBusStatus);

// Routes
router.get('/routes', getRoutes);
router.post('/routes', createRoute);
router.put('/routes/:id', updateRoute);

// Stops
router.post('/routes/:routeId/stops', addStop);
router.put('/routes/:routeId/stops/:stopId', updateStop);

// Schedule
router.get('/routes/:routeId/schedule', getSchedule);
router.put('/routes/:routeId/schedule', updateSchedule);

// Fares
router.get('/routes/:routeId/fares', getFares);
router.post('/routes/:routeId/fares', createFare);
router.put('/fares/:fareId', updateFare);

// Trips
router.get('/trips', getTrips);
router.get('/trips/:tripId/seat-map', getSeatMap);
router.patch('/trips/:tripId/seats/:seatId', updateSeat);

// Price Comparison
router.get('/price-comparison', getPriceComparison);

// Reports
router.get('/reports/revenue', getRevenueReport);
router.get('/reports/utilization', getUtilizationReport);
router.get('/reports/ratings', getRatingsReport);
router.get('/reports/export', exportReport);

export default router;

