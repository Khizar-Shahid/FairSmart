import { Admin, Driver, Bus, Route, Trip } from '../types';

export type AdminStackParamList = {
  AdminLogin: undefined;
  AdminDashboard: undefined;
  DriverManagement: undefined;
  BusManagement: undefined;
  RouteStopManagement: undefined;
  ScheduleFareManagement: { routeId?: string };
  BookingSeatMonitoring: undefined;
  PriceComparisonDashboard: undefined;
  ReportsAnalytics: undefined;
};

