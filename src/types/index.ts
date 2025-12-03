// Admin/User types
export interface Admin {
  id: string;
  name: string;
  email: string;
  companyName: string;
  role: 'admin' | 'serviceProvider';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  admin: Admin;
}

export interface SignupCredentials {
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'serviceProvider';
  companyName?: string;
}

export interface SignupResponse {
  userId: string;
  email: string;
}

export interface VerifyOTPCredentials {
  email: string;
  otp: string;
}

// Driver types
export interface Driver {
  _id?: string;
  name: string;
  cnic: string;
  phone: string;
  licenseNo: string;
  status: 'active' | 'inactive';
  providerId: string;
  busId?: string;
}

// Bus types
export interface Bus {
  _id?: string;
  registrationNo: string;
  model: string;
  capacity: number;
  seatMapType: '2x2' | '2x1' | '3x2';
  status: 'active' | 'inactive' | 'maintenance';
  providerId: string;
  driverId?: string;
}

// Route types
export interface Route {
  _id?: string;
  name: string;
  providerId: string;
  isActive: boolean;
  stops?: Stop[];
}

// Stop types
export interface Stop {
  _id?: string;
  routeId: string;
  name: string;
  latitude: number;
  longitude: number;
  sequenceOrder: number;
}

// Schedule types
export interface Schedule {
  _id?: string;
  routeId: string;
  busId: string;
  weekdays: string[]; // ['Monday', 'Tuesday', ...]
  departureTime: string; // HH:mm format
}

// Fare types
export interface Fare {
  _id?: string;
  routeId: string;
  fromStopId: string;
  toStopId: string;
  seatClass?: string;
  amount: number;
}

// Trip types
export interface Trip {
  _id?: string;
  routeId: string;
  busId: string;
  scheduleId: string;
  date: string; // YYYY-MM-DD
  status: 'scheduled' | 'inProgress' | 'completed' | 'cancelled';
  departureTime?: string;
  bus?: Bus;
  route?: Route;
}

// Seat types
export interface Seat {
  _id?: string;
  tripId: string;
  seatNo: string;
  status: 'available' | 'held' | 'booked';
  passengerName?: string;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  holdExpiresAt?: string;
}

// Booking types
export interface Booking {
  _id?: string;
  tripId: string;
  seatId: string;
  passengerName: string;
  passengerPhone: string;
  passengerEmail?: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  createdAt: string;
}

// Dashboard types
export interface DashboardSummary {
  totalTripsToday: number;
  totalBookingsToday: number;
  occupancyRate: number;
  revenueToday: number;
  bookingsLast7Days: Array<{
    date: string;
    count: number;
  }>;
}

// Reports types
export interface RevenueReport {
  totalRevenue: number;
  averageRevenuePerTrip: number;
  revenueOverTime: Array<{
    date: string;
    revenue: number;
  }>;
}

export interface UtilizationReport {
  avgOccupancy: number;
  tripsRun: number;
  cancelledTrips: number;
  utilizationPerDay: Array<{
    date: string;
    utilization: number;
  }>;
}

export interface RatingsReport {
  averageDriverRating: number;
  topDrivers: Array<{
    driverId: string;
    driverName: string;
    averageRating: number;
  }>;
  topRoutes: Array<{
    routeId: string;
    routeName: string;
    averageRating: number;
  }>;
}

// Price comparison types
export interface PriceComparison {
  operator: string;
  departureTime: string;
  fare: number;
  rating: number;
  availableSeats: number;
}

