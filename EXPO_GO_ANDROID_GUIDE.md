# Testing on Android with Expo Go

## Step-by-Step Guide

### 1. Install Expo Go on Your Android Phone

1. Open Google Play Store on your Android device
2. Search for "Expo Go"
3. Install the "Expo Go" app by Expo

### 2. Start the Expo Development Server

In your project root directory, run:

```bash
npm start
# or
npx expo start
```

You'll see a QR code in the terminal and options to:
- Press `a` for Android emulator
- Press `w` for web
- Press `i` for iOS

### 3. Connect Your Phone to the Same WiFi Network

**Important:** Your phone and computer must be on the same WiFi network!

### 4. Scan the QR Code

1. Open the **Expo Go** app on your Android phone
2. Tap "Scan QR code"
3. Scan the QR code shown in your terminal
4. The app will load on your phone

### 5. Backend API Configuration

For Android devices, the API URL is automatically set to:
- `http://10.0.2.2:3000` (for Android emulator)
- Your computer's IP address (for physical device)

**For Physical Android Device:**
You need to update the API URL to use your computer's IP address instead of localhost.

1. Find your computer's IP address:
   - **Windows:** Open Command Prompt and run `ipconfig`
   - Look for "IPv4 Address" (e.g., `192.168.1.100`)

2. Update `src/config/api.ts`:
   ```typescript
   // For physical Android device, use your computer's IP
   return Platform.OS === 'android' ? 'http://YOUR_COMPUTER_IP:3000' : 'http://127.0.0.1:3000';
   ```

### 6. Make Sure Backend is Running

The backend server must be running on your computer:
```bash
cd server
npm run dev
```

### 7. Test the Login

Once the app loads on your phone:
- Email: `admin@faresmart.com`
- Password: `admin123`

## Troubleshooting

### Issue: "Unable to connect to Metro"
- Make sure your phone and computer are on the same WiFi
- Check firewall settings on your computer
- Try restarting the Expo server

### Issue: "Network request failed" when logging in
- Make sure backend server is running
- For physical device, update API URL to use computer's IP address
- Check that port 3000 is not blocked by firewall

### Issue: Can't scan QR code
- Make sure Expo Go app is installed
- Try typing the connection URL manually in Expo Go
- Check that your phone's camera has permission to scan QR codes

## Quick Commands

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```bash
# In project root
npm start
# Then scan QR code with Expo Go app
```

