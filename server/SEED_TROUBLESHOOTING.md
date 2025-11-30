# Seed Script Troubleshooting

## Common Errors and Solutions

### 1. "Cannot find module 'bcryptjs'" or "Cannot find module 'mongoose'"

**Solution:**
```bash
cd server
npm install
```

### 2. "Cannot connect to MongoDB" or "MongoServerSelectionError"

**Possible causes:**
- MongoDB is not running
- Wrong MongoDB URI in .env file
- MongoDB is on a different port

**Solutions:**

1. **Check if MongoDB is running:**
   ```bash
   mongosh
   # or
   mongo
   ```
   If this fails, MongoDB is not running.

2. **Start MongoDB:**
   - **Windows:** Check Services or run `net start MongoDB`
   - **Mac:** `brew services start mongodb-community`
   - **Linux:** `sudo systemctl start mongod`

3. **Verify MongoDB URI in .env:**
   ```
   MONGODB_URI=mongodb://localhost:27017/faresmart
   ```

### 3. ".env file not found"

**Solution:**
Make sure you're in the `server` directory and the `.env` file exists:
```bash
cd server
ls .env  # Should show .env file
```

If it doesn't exist, create it with:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/faresmart
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 4. "E11000 duplicate key error"

**Solution:**
The admin user already exists. This is not an error - the script will skip creation if user exists.

### 5. "SyntaxError" or other JavaScript errors

**Solution:**
Make sure you're using Node.js v14 or higher:
```bash
node --version
```

If version is too old, update Node.js from [nodejs.org](https://nodejs.org/)

## Running the Seed Script

1. **Make sure you're in the server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies (if not done):**
   ```bash
   npm install
   ```

3. **Make sure MongoDB is running:**
   ```bash
   mongosh
   ```

4. **Run the seed script:**
   ```bash
   node seed.js
   ```

## Expected Output

**Success:**
```
Connecting to MongoDB...
URI: mongodb://localhost:27017/faresmart
✅ Connected to MongoDB
Creating admin user...

✅ Admin user created successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Email: admin@faresmart.com
Password: admin123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️  Please change the password after first login!
```

**If user already exists:**
```
⚠️  Admin user already exists!
Email: admin@faresmart.com
```

## Alternative: Create User via API

If the seed script doesn't work, you can create a user via the API after starting the server:

1. Start the backend server: `npm run dev`
2. Use Postman or curl to create a user (you'll need to modify the auth controller to allow registration, or create the user directly in MongoDB)

## Manual MongoDB Creation

You can also create the user directly in MongoDB:

1. Open MongoDB Compass or `mongosh`
2. Connect to `mongodb://localhost:27017/faresmart`
3. Create a user document (password will need to be hashed)

