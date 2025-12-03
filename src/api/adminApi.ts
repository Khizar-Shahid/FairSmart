import axiosInstance from './axiosInstance';
import {
  LoginCredentials,
  LoginResponse,
  SignupCredentials,
  SignupResponse,
  VerifyOTPCredentials,
  Driver,
  Bus,
  Route,
  Stop,
  Schedule,
  Fare,
  Trip,
  Seat,
  DashboardSummary,
  RevenueReport,
  UtilizationReport,
  RatingsReport,
  PriceComparison,
} from '../types';

// Auth API
export const adminApi = {
  // Authentication
  signup: async (credentials: SignupCredentials): Promise<SignupResponse> => {
    const response = await axiosInstance.post('/api/admin/auth/signup', credentials);
    return response.data.data;
  },

  verifyOTP: async (credentials: VerifyOTPCredentials): Promise<void> => {
    await axiosInstance.post('/api/admin/auth/verify-otp', credentials);
  },

  resendOTP: async (email: string): Promise<void> => {
    await axiosInstance.post('/api/admin/auth/resend-otp', { email });
  },

  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await axiosInstance.post('/api/admin/auth/login', credentials);
    return response.data.data;
  },

  // Dashboard
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const response = await axiosInstance.get('/api/admin/dashboard/summary');
    return response.data.data;
  },

  // Drivers
  getDrivers: async (): Promise<Driver[]> => {
    const response = await axiosInstance.get('/api/admin/drivers');
    return response.data.data;
  },

  createDriver: async (driver: Omit<Driver, '_id'>): Promise<Driver> => {
    const response = await axiosInstance.post('/api/admin/drivers', driver);
    return response.data.data;
  },

  updateDriver: async (id: string, driver: Partial<Driver>): Promise<Driver> => {
    const response = await axiosInstance.put(`/api/admin/drivers/${id}`, driver);
    return response.data.data;
  },

  updateDriverStatus: async (id: string, status: 'active' | 'inactive'): Promise<Driver> => {
    const response = await axiosInstance.patch(`/api/admin/drivers/${id}/status`, { status });
    return response.data.data;
  },

  // Buses
  getBuses: async (): Promise<Bus[]> => {
    const response = await axiosInstance.get('/api/admin/buses');
    return response.data.data;
  },

  createBus: async (bus: Omit<Bus, '_id'>): Promise<Bus> => {
    const response = await axiosInstance.post('/api/admin/buses', bus);
    return response.data.data;
  },

  updateBus: async (id: string, bus: Partial<Bus>): Promise<Bus> => {
    const response = await axiosInstance.put(`/api/admin/buses/${id}`, bus);
    return response.data.data;
  },

  updateBusStatus: async (id: string, status: 'active' | 'inactive' | 'maintenance'): Promise<Bus> => {
    const response = await axiosInstance.patch(`/api/admin/buses/${id}/status`, { status });
    return response.data.data;
  },

  // Routes
  getRoutes: async (): Promise<Route[]> => {
    const response = await axiosInstance.get('/api/admin/routes');
    return response.data.data;
  },

  createRoute: async (route: Omit<Route, '_id' | 'stops'>): Promise<Route> => {
    const response = await axiosInstance.post('/api/admin/routes', route);
    return response.data.data;
  },

  updateRoute: async (id: string, route: Partial<Route>): Promise<Route> => {
    const response = await axiosInstance.put(`/api/admin/routes/${id}`, route);
    return response.data.data;
  },

  // Stops
  addStop: async (routeId: string, stop: Omit<Stop, '_id' | 'routeId'>): Promise<Stop> => {
    const response = await axiosInstance.post(`/api/admin/routes/${routeId}/stops`, stop);
    return response.data.data;
  },

  updateStop: async (routeId: string, stopId: string, stop: Partial<Stop>): Promise<Stop> => {
    const response = await axiosInstance.put(`/api/admin/routes/${routeId}/stops/${stopId}`, stop);
    return response.data.data;
  },

  // Schedule
  getSchedule: async (routeId: string): Promise<Schedule> => {
    const response = await axiosInstance.get(`/api/admin/routes/${routeId}/schedule`);
    return response.data.data;
  },

  updateSchedule: async (routeId: string, schedule: Partial<Schedule>): Promise<Schedule> => {
    const response = await axiosInstance.put(`/api/admin/routes/${routeId}/schedule`, schedule);
    return response.data.data;
  },

  // Fares
  getFares: async (routeId: string): Promise<Fare[]> => {
    const response = await axiosInstance.get(`/api/admin/routes/${routeId}/fares`);
    return response.data.data;
  },

  createFare: async (routeId: string, fare: Omit<Fare, '_id' | 'routeId'>): Promise<Fare> => {
    const response = await axiosInstance.post(`/api/admin/routes/${routeId}/fares`, fare);
    return response.data.data;
  },

  updateFare: async (fareId: string, fare: Partial<Fare>): Promise<Fare> => {
    const response = await axiosInstance.put(`/api/admin/fares/${fareId}`, fare);
    return response.data.data;
  },

  // Trips
  getTrips: async (params: { date?: string; routeId?: string }): Promise<Trip[]> => {
    const response = await axiosInstance.get('/api/admin/trips', { params });
    return response.data.data;
  },

  getSeatMap: async (tripId: string): Promise<Seat[]> => {
    const response = await axiosInstance.get(`/api/admin/trips/${tripId}/seat-map`);
    return response.data.data;
  },

  updateSeat: async (tripId: string, seatId: string, seat: Partial<Seat>): Promise<Seat> => {
    const response = await axiosInstance.patch(`/api/admin/trips/${tripId}/seats/${seatId}`, seat);
    return response.data.data;
  },

  // Price Comparison
  getPriceComparison: async (params: {
    fromStopId: string;
    toStopId: string;
    date: string;
  }): Promise<PriceComparison[]> => {
    const response = await axiosInstance.get('/api/admin/price-comparison', { params });
    return response.data.data;
  },

  // Reports
  getRevenueReport: async (params: { from: string; to: string; routeId?: string }): Promise<RevenueReport> => {
    const response = await axiosInstance.get('/api/admin/reports/revenue', { params });
    return response.data.data;
  },

  getUtilizationReport: async (params: { from: string; to: string; routeId?: string }): Promise<UtilizationReport> => {
    const response = await axiosInstance.get('/api/admin/reports/utilization', { params });
    return response.data.data;
  },

  getRatingsReport: async (params: { from: string; to: string; routeId?: string }): Promise<RatingsReport> => {
    const response = await axiosInstance.get('/api/admin/reports/ratings', { params });
    return response.data.data;
  },

  exportReport: async (type: 'csv' | 'pdf', report: string, params: { from: string; to: string; routeId?: string }): Promise<Blob> => {
    const response = await axiosInstance.get(`/api/admin/reports/export`, {
      params: { type, report, ...params },
      responseType: 'blob',
    });
    return response.data;
  },
};

