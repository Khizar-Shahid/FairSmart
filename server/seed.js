/**
 * Seed script to create initial admin user
 * Run with: node seed.js
 * Make sure MongoDB is running and .env is configured
 */

// Check if .env file exists
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ ERROR: .env file not found in server directory!');
  console.log('Please create a .env file with the following:');
  console.log('PORT=3000');
  console.log('MONGODB_URI=mongodb://localhost:27017/faresmart');
  console.log('JWT_SECRET=your-secret-key');
  console.log('JWT_EXPIRES_IN=7d');
  console.log('NODE_ENV=development');
  process.exit(1);
}

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Check if required packages are installed
try {
  require.resolve('bcryptjs');
  require.resolve('mongoose');
  require.resolve('dotenv');
} catch (e) {
  console.error('❌ ERROR: Missing required packages!');
  console.log('Please run: npm install');
  process.exit(1);
}

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'serviceProvider'], required: true },
  companyName: { type: String },
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

async function seed() {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/faresmart';
    console.log('Connecting to MongoDB...');
    console.log('URI:', mongoURI.replace(/\/\/.*@/, '//***@')); // Hide credentials if any
    
    // Connect to MongoDB
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@faresmart.com' });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log('Email: admin@faresmart.com');
      process.exit(0);
    }

    // Create admin user
    console.log('Creating admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = new User({
      email: 'admin@faresmart.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'admin',
      companyName: 'FareSmart',
    });

    await admin.save();
    console.log('\n✅ Admin user created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email: admin@faresmart.com');
    console.log('Password: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n⚠️  Please change the password after first login!');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:');
    
    if (error.name === 'MongoServerSelectionError' || error.name === 'MongoNetworkError') {
      console.error('Cannot connect to MongoDB!');
      console.log('\nTroubleshooting:');
      console.log('1. Make sure MongoDB is running');
      console.log('2. Check MONGODB_URI in .env file');
      console.log('3. Try: mongosh (to test MongoDB connection)');
    } else if (error.code === 11000) {
      console.error('User with this email already exists!');
    } else {
      console.error(error.message);
      if (error.stack) {
        console.error('\nStack trace:');
        console.error(error.stack);
      }
    }
    
    process.exit(1);
  }
}

seed();
