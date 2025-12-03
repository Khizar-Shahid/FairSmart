/**
 * Email Configuration Test Script
 * This script tests if your email configuration is working correctly
 * Run with: node test-email.js
 */

require('dotenv').config();
const nodemailer = require('nodemailer');

// Check if required environment variables are set
const requiredVars = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
const missingVars = requiredVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ ERROR: Missing required environment variables:');
  missingVars.forEach(varName => console.error(`   - ${varName}`));
  console.log('\nPlease add these to your server/.env file');
  console.log('See EMAIL_SETUP.md for detailed instructions');
  process.exit(1);
}

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Test email configuration
async function testEmail() {
  console.log('📧 Testing Email Configuration...\n');
  console.log('Configuration:');
  console.log(`  SMTP Host: ${process.env.SMTP_HOST}`);
  console.log(`  SMTP Port: ${process.env.SMTP_PORT}`);
  console.log(`  SMTP User: ${process.env.SMTP_USER}`);
  console.log(`  SMTP Pass: ${process.env.SMTP_PASS ? '***' + process.env.SMTP_PASS.slice(-4) : 'NOT SET'}\n`);

  try {
    // Verify connection
    console.log('1. Verifying SMTP connection...');
    await transporter.verify();
    console.log('   ✅ SMTP connection successful!\n');

    // Send test email
    console.log('2. Sending test email...');
    const testEmail = process.env.SMTP_USER; // Send to yourself
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const info = await transporter.sendMail({
      from: `"FareSmart Admin" <${process.env.SMTP_USER}>`,
      to: testEmail,
      subject: 'FareSmart Admin - Email Configuration Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b7cff;">Email Configuration Test</h2>
          <p>Congratulations! Your email configuration is working correctly.</p>
          <p>This is a test email from FareSmart Admin.</p>
          <div style="background-color: #f5f7fb; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
            <h1 style="color: #3b7cff; font-size: 32px; letter-spacing: 8px; margin: 0;">${otp}</h1>
          </div>
          <p>If you received this email, your SMTP configuration is correct!</p>
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">© ${new Date().getFullYear()} FareSmart. All rights reserved.</p>
        </div>
      `,
      text: `
        Email Configuration Test
        
        Congratulations! Your email configuration is working correctly.
        
        Test OTP: ${otp}
        
        If you received this email, your SMTP configuration is correct!
      `,
    });

    console.log(`   ✅ Test email sent successfully!`);
    console.log(`   📬 Check your inbox: ${testEmail}`);
    console.log(`   📧 Message ID: ${info.messageId}\n`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Email configuration is working correctly!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('💡 Next steps:');
    console.log('   1. Check your email inbox (and spam folder)');
    console.log('   2. Restart your backend server: npm run dev');
    console.log('   3. Try signing up a new user through the app\n');

  } catch (error) {
    console.error('\n❌ Email test failed!\n');
    console.error('Error details:');
    console.error(`   ${error.message}\n`);

    if (error.code === 'EAUTH') {
      console.log('🔧 Troubleshooting:');
      console.log('   - Check your SMTP_USER and SMTP_PASS in .env');
      console.log('   - For Gmail, make sure you\'re using an App Password');
      console.log('   - Ensure 2-Factor Authentication is enabled on Gmail');
      console.log('   - Remove any extra spaces or quotes from .env values\n');
    } else if (error.code === 'ETIMEDOUT' || error.code === 'ECONNREFUSED') {
      console.log('🔧 Troubleshooting:');
      console.log('   - Check your SMTP_HOST and SMTP_PORT');
      console.log('   - Verify your firewall allows SMTP connections');
      console.log('   - Check if your network blocks port 587\n');
    } else {
      console.log('🔧 Troubleshooting:');
      console.log('   - See EMAIL_SETUP.md for detailed setup instructions');
      console.log('   - Check server logs for more details\n');
    }

    process.exit(1);
  }
}

testEmail();



