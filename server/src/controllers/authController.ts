import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { sendOTPEmail, generateOTP } from '../utils/emailService';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Email and password are required',
      });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'ERROR: Invalid credentials',
      });
      return;
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'ERROR: Invalid credentials',
      });
      return;
    }

    // Check if email is verified
    if (!user.emailVerified) {
      res.status(403).json({
        success: false,
        message: 'ERROR: Please verify your email address before logging in',
      });
      return;
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      data: {
        token,
        admin: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          companyName: user.companyName || '',
          role: user.role,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ERROR: Server error',
    });
  }
};

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, role, companyName } = req.body;

    // Validation
    if (!email || !password || !name || !role) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Email, password, name, and role are required',
      });
      return;
    }

    if (role === 'serviceProvider' && !companyName) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Company name is required for service providers',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Password must be at least 6 characters long',
      });
      return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'ERROR: User with this email already exists',
      });
      return;
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user (password will be hashed by pre-save hook)
    const user = new User({
      email: email.toLowerCase(),
      password,
      name,
      role,
      companyName: role === 'serviceProvider' ? companyName : undefined,
      emailVerified: false,
      otp,
      otpExpires,
    });

    await user.save();

    // Send OTP email
    try {
      await sendOTPEmail(user.email, otp);
    } catch (emailError) {
      // If email fails, delete the user and return error
      await User.findByIdAndDelete(user._id);
      res.status(500).json({
        success: false,
        message: 'ERROR: Failed to send verification email. Please check your email configuration.',
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: 'Signup successful! Please check your email for OTP verification.',
      data: {
        userId: user._id.toString(),
        email: user.email,
      },
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      name: error.name,
      stack: error.stack,
    });
    
    // Handle specific MongoDB errors
    if (error.code === 11000) {
      res.status(409).json({
        success: false,
        message: 'ERROR: User with this email already exists',
      });
      return;
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      res.status(400).json({
        success: false,
        message: `ERROR: ${error.message}`,
      });
      return;
    }
    
    res.status(500).json({
      success: false,
      message: `ERROR: ${error.message || 'Server error'}`,
    });
  }
};

export const verifyOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Email and OTP are required',
      });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'ERROR: User not found',
      });
      return;
    }

    if (user.emailVerified) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Email is already verified',
      });
      return;
    }

    // Check if OTP exists and is not expired
    if (!user.otp || !user.otpExpires) {
      res.status(400).json({
        success: false,
        message: 'ERROR: No OTP found. Please request a new one.',
      });
      return;
    }

    if (new Date() > user.otpExpires) {
      res.status(400).json({
        success: false,
        message: 'ERROR: OTP has expired. Please request a new one.',
      });
      return;
    }

    // Verify OTP
    if (user.otp !== otp) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Invalid OTP',
      });
      return;
    }

    // Mark email as verified and clear OTP
    user.emailVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Email verified successfully! You can now login.',
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'ERROR: Server error',
    });
  }
};

export const resendOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Email is required',
      });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'ERROR: User not found',
      });
      return;
    }

    if (user.emailVerified) {
      res.status(400).json({
        success: false,
        message: 'ERROR: Email is already verified',
      });
      return;
    }

    // Generate new OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otp = otp;
    user.otpExpires = otpExpires;
    await user.save();

    // Send OTP email
    try {
      await sendOTPEmail(user.email, otp);
    } catch (emailError) {
      res.status(500).json({
        success: false,
        message: 'ERROR: Failed to send OTP email. Please check your email configuration.',
      });
      return;
    }

    res.json({
      success: true,
      message: 'OTP has been resent to your email',
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'ERROR: Server error',
    });
  }
};

