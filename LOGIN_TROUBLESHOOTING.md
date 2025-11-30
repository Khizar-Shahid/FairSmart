# Login Error Troubleshooting

## Common Issues and Solutions

### 1. Backend Server Not Running

**Check:** Is your backend server running?

**Solution:**
```bash
cd server
npm run dev
```

You should see:
```
MongoDB connected successfully
Server is running on port 3000
```

### 2. Wrong API URL (Web Browser)

**Issue:** If you're running in a web browser, `localhost:3000` might not work.

**Solution:** 
- Check what platform you're using (web/Android/iOS)
- For web, you might need to use your computer's IP address
- Or test the backend directly: Open `http://localhost:3000/health` in browser

### 3. User Doesn't Exist in Database

**Check:** Verify the user was created

**Solution:**
```bash
cd server
node seed.js
```

Should show: "Admin user already exists!" or "Admin user created successfully!"

### 4. Network Connection Issue

**Check:** Test backend connection

**Solution:**
1. Open browser: `http://localhost:3000/health`
2. Should return: `{"status":"OK","message":"FareSmart API is running"}`

### 5. CORS Issue

**Check:** Backend might be blocking requests

**Solution:** Make sure CORS is enabled in backend (it should be)

## Quick Test Steps

1. **Start Backend:**
   ```bash
   cd server
   npm run dev
   ```

2. **Test Backend Health:**
   Open browser: `http://localhost:3000/health`

3. **Verify User Exists:**
   ```bash
   cd server
   node seed.js
   ```

4. **Check Frontend API URL:**
   - Web: Might need `http://127.0.0.1:3000` instead of `localhost`
   - Android: Should use `http://10.0.2.2:3000`
   - iOS: Should use `http://localhost:3000`

## Debug Steps

1. Check browser/device console for network errors
2. Check backend terminal for incoming requests
3. Verify MongoDB connection in backend logs

