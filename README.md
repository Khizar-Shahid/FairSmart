# FareSmart Admin Module

A comprehensive bus ticketing platform admin dashboard built with React Native (Expo) and Node.js/Express/MongoDB.

## Project Structure

```
FareSmart/
├── src/                    # React Native frontend
│   ├── navigation/         # Navigation setup
│   ├── screens/admin/      # 9 admin screens
│   ├── components/common/  # Reusable components
│   ├── api/               # API client
│   ├── store/             # Redux store
│   ├── theme/             # Theme configuration
│   └── types/             # TypeScript types
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── models/        # Mongoose models
│   │   ├── controllers/   # Route controllers
│   │   ├── routes/        # Express routes
│   │   ├── middleware/    # Auth middleware
│   │   └── config/        # Database config
└── package.json           # Frontend dependencies
```

## Features

### Admin Screens
1. **AdminLoginScreen** - Email/password authentication
2. **AdminDashboardScreen** - Overview with stats and charts
3. **DriverManagementScreen** - CRUD operations for drivers
4. **BusManagementScreen** - CRUD operations for buses
5. **RouteStopManagementScreen** - Manage routes and stops
6. **ScheduleFareManagementScreen** - Weekly schedules and pricing
7. **BookingSeatMonitoringScreen** - Real-time seat map monitoring
8. **PriceComparisonDashboardScreen** - Compare fares across operators
9. **ReportsAnalyticsScreen** - Revenue, utilization, and ratings reports

### Backend API
- JWT-based authentication
- RESTful API endpoints
- MongoDB with Mongoose
- Error handling middleware
- Seat hold expiration logic

## Setup Instructions

### Frontend (React Native)

1. Install dependencies:
```bash
npm install
```

2. Start Expo:
```bash
npm start
```

3. Update API URL in `src/config/api.ts` if needed (for Android emulator, use `10.0.2.2` instead of `localhost`)

### Backend (Node.js)

1. Navigate to server directory:
```bash
cd server
npm install
```

2. Create `.env` file:
```bash
PORT=3000
MONGODB_URI=mongodb://localhost:27017/faresmart
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

3. Start MongoDB (if not running):
```bash
# Make sure MongoDB is installed and running
```

4. Run the server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/admin/auth/login` - Admin login

### Dashboard
- `GET /api/admin/dashboard/summary` - Dashboard summary

### Drivers
- `GET /api/admin/drivers` - Get all drivers
- `POST /api/admin/drivers` - Create driver
- `PUT /api/admin/drivers/:id` - Update driver
- `PATCH /api/admin/drivers/:id/status` - Update driver status

### Buses
- `GET /api/admin/buses` - Get all buses
- `POST /api/admin/buses` - Create bus
- `PUT /api/admin/buses/:id` - Update bus
- `PATCH /api/admin/buses/:id/status` - Update bus status

### Routes & Stops
- `GET /api/admin/routes` - Get all routes
- `POST /api/admin/routes` - Create route
- `PUT /api/admin/routes/:id` - Update route
- `POST /api/admin/routes/:routeId/stops` - Add stop
- `PUT /api/admin/routes/:routeId/stops/:stopId` - Update stop

### Schedule & Fares
- `GET /api/admin/routes/:routeId/schedule` - Get schedule
- `PUT /api/admin/routes/:routeId/schedule` - Update schedule
- `GET /api/admin/routes/:routeId/fares` - Get fares
- `POST /api/admin/routes/:routeId/fares` - Create fare
- `PUT /api/admin/fares/:fareId` - Update fare

### Trips & Seats
- `GET /api/admin/trips` - Get trips
- `GET /api/admin/trips/:tripId/seat-map` - Get seat map
- `PATCH /api/admin/trips/:tripId/seats/:seatId` - Update seat

### Reports
- `GET /api/admin/reports/revenue` - Revenue report
- `GET /api/admin/reports/utilization` - Utilization report
- `GET /api/admin/reports/ratings` - Ratings report
- `GET /api/admin/reports/export` - Export report

### Price Comparison
- `GET /api/admin/price-comparison` - Compare prices

## Error Handling

All API responses follow this format:

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "ERROR: <reason>"
}
```

## Technologies Used

- **Frontend:** React Native, Expo, TypeScript, Redux Toolkit, React Navigation
- **Backend:** Node.js, Express, TypeScript, MongoDB, Mongoose, JWT
- **Charts:** react-native-chart-kit
- **Icons:** @expo/vector-icons

## Notes

- The frontend includes mock data fallbacks for development
- Seat hold expiration is checked when fetching seat maps
- All admin routes require JWT authentication (except login)
- CNIC validation follows Pakistani format: XXXXX-XXXXXXX-X

## License

MIT

