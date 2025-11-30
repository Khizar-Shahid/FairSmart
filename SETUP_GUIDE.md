# FareSmart Admin - Setup & Run Guide

## Prerequisites

Before running the project, make sure you have installed:

1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** - [Download](https://www.mongodb.com/try/download/community)
3. **Expo CLI** (optional, but recommended) - Install globally: `npm install -g expo-cli`
4. **Git** (if cloning from repository)

## Step-by-Step Setup

### 1. Install Frontend Dependencies

Open a terminal in the project root directory and run:

```bash
npm install
```

This will install all React Native and Expo dependencies.

### 2. Setup Backend

#### 2.1 Navigate to Server Directory

```bash
cd server
```

#### 2.2 Install Backend Dependencies

```bash
npm install
```

#### 2.3 Create Environment File

Create a `.env` file in the `server` directory:

```bash
# Windows (PowerShell)
New-Item -Path .env -ItemType File

# Mac/Linux
touch .env
```

Add the following content to `.env`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/faresmart
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

**Important:** Change `JWT_SECRET` to a secure random string in production!

#### 2.4 Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
- MongoDB should start automatically as a service
- Or run: `net start MongoDB` (if installed as service)
- Or start manually: `mongod`

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

**Verify MongoDB is running:**
```bash
mongosh
# or
mongo
```

### 3. Create Initial Admin User (Optional)

You can create an admin user directly in MongoDB or use a seed script. For now, you can create one manually:

1. Open MongoDB Compass or use `mongosh`
2. Connect to `mongodb://localhost:27017/faresmart`
3. Create a user in the `users` collection with this structure:

```json
{
  "email": "admin@faresmart.com",
  "password": "$2a$10$...", // This will be hashed automatically
  "name": "Admin User",
  "role": "admin",
  "companyName": "FareSmart"
}
```

**Note:** The password will be hashed automatically when you create a user through the API. For initial setup, you can use the login endpoint to create a user, or we can create a seed script.

### 4. Start the Backend Server

In the `server` directory, run:

```bash
npm run dev
```

The server should start on `http://localhost:3000`

You should see:
```
MongoDB connected successfully
Server is running on port 3000
Environment: development
```

### 5. Start the Frontend (React Native App)

Open a **new terminal** in the project root directory (not in `server` folder):

```bash
npm start
```

This will start the Expo development server. You'll see a QR code and options to:
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Press `w` for web browser
- Scan QR code with Expo Go app on your phone

### 6. Running on Different Platforms

#### Android Emulator
```bash
npm run android
# or
npm start
# then press 'a'
```

**Note:** If using Android emulator, the API URL is automatically set to `http://10.0.2.2:3000` (this is the emulator's way of accessing localhost).

#### iOS Simulator (Mac only)
```bash
npm run ios
# or
npm start
# then press 'i'
```

#### Web Browser
```bash
npm run web
# or
npm start
# then press 'w'
```

#### Physical Device
1. Install **Expo Go** app on your phone (iOS/Android)
2. Make sure your phone and computer are on the same WiFi network
3. Scan the QR code shown in the terminal
4. **Important:** Update `src/config/api.ts` to use your computer's IP address instead of localhost:
   ```typescript
   export const API_BASE_URL = 'http://YOUR_COMPUTER_IP:3000';
   ```

## Troubleshooting

### MongoDB Connection Issues

**Error: "MongoDB connection error"**

1. Verify MongoDB is running:
   ```bash
   mongosh
   ```
   If this fails, MongoDB is not running.

2. Check the connection string in `.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/faresmart
   ```

3. If MongoDB is on a different port, update the URI accordingly.

### Backend Not Starting

**Error: "Cannot find module"**

1. Make sure you're in the `server` directory
2. Run `npm install` again
3. Check that all dependencies are installed

**Error: "Port 3000 already in use"**

1. Change the PORT in `server/.env` to a different port (e.g., 3001)
2. Update `src/config/api.ts` in frontend to match the new port

### Frontend Not Connecting to Backend

**Error: "Network request failed"**

1. **For Android Emulator:** The API URL should be `http://10.0.2.2:3000` (automatically set)
2. **For iOS Simulator:** Use `http://localhost:3000`
3. **For Physical Device:** Use your computer's IP address (e.g., `http://192.168.1.100:3000`)

To find your IP address:
- **Windows:** `ipconfig` (look for IPv4 Address)
- **Mac/Linux:** `ifconfig` or `ip addr`

### Expo Issues

**Error: "Expo CLI not found"**

```bash
npm install -g expo-cli
# or
npx expo start
```

**Error: "Unable to resolve module"**

1. Clear cache: `npm start -- --clear`
2. Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

## Quick Start Commands Summary

### Terminal 1 (Backend):
```bash
cd server
npm install
# Create .env file with MongoDB URI and JWT_SECRET
npm run dev
```

### Terminal 2 (Frontend):
```bash
# In project root
npm install
npm start
```

## Testing the Setup

1. **Backend Health Check:**
   Open browser: `http://localhost:3000/health`
   Should return: `{"status":"OK","message":"FareSmart API is running"}`

2. **Frontend:**
   - App should load in Expo
   - You should see the Admin Login screen
   - Try logging in (if you've created a user)

## Next Steps

1. Create your first admin user (via API or seed script)
2. Test the login functionality
3. Explore the admin dashboard and features

## Need Help?

- Check the `README.md` for API documentation
- Review `IMPLEMENTATION_SUMMARY.md` for architecture details
- Check console logs for detailed error messages

