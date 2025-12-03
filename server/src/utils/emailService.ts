import nodemailer from 'nodemailer';

// Create transporter for sending emails
const createTransporter = () => {
  // For development, you can use Gmail or other SMTP services
  // For production, use a proper email service like SendGrid, AWS SES, etc.
  
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER, // Your email
      pass: process.env.SMTP_PASS, // Your email password or app password
    },
  });
};

export const sendOTPEmail = async (email: string, otp: string): Promise<void> => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"FareSmart Admin" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Verify Your Email - FareSmart Admin',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b7cff;">Email Verification</h2>
          <p>Thank you for signing up for FareSmart Admin!</p>
          <p>Please use the following OTP to verify your email address:</p>
          <div style="background-color: #f5f7fb; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
            <h1 style="color: #3b7cff; font-size: 32px; letter-spacing: 8px; margin: 0;">${otp}</h1>
          </div>
          <p>This OTP will expire in 10 minutes.</p>
          <p>If you didn't sign up for FareSmart Admin, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">© ${new Date().getFullYear()} FareSmart. All rights reserved.</p>
        </div>
      `,
      text: `
        Email Verification
        
        Thank you for signing up for FareSmart Admin!
        
        Please use the following OTP to verify your email address:
        
        ${otp}
        
        This OTP will expire in 10 minutes.
        
        If you didn't sign up for FareSmart Admin, please ignore this email.
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${email}`);
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
};

// Generate a 6-digit OTP
export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

