import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import User from '../models/User.js';
import OTP from '../models/OTP.js';
import { authenticateToken } from '../middleware/auth.js';
import { sendOTP } from '../utils/sms.js';
import '../config/passport.js';

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Register with email
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, gender, dateOfBirth, otp, tempToken } = req.body;

    // Phone registration with OTP
    if (phone && otp && tempToken) {
      const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
      const otpRecord = await OTP.findOne({ phone, otp });

      if (!otpRecord || otpRecord.expiresAt < new Date()) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }

      const existingUser = await User.findOne({ phone });
      if (existingUser) {
        return res.status(400).json({ message: 'Phone number already registered' });
      }

      const user = new User({ name, phone, gender, dateOfBirth });
      await user.save();
      await OTP.deleteMany({ phone });

      const token = generateToken(user._id);
      return res.json({ token, user });
    }

    // Email registration
    if (email && password) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new User({ name, email, password: hashedPassword, gender, dateOfBirth });
      await user.save();

      const token = generateToken(user._id);
      return res.json({ token, user });
    }

    res.status(400).json({ message: 'Invalid registration data' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login with email
router.post('/login', async (req, res) => {
  try {
    const { email, password, phone, otp, tempToken } = req.body;

    // Phone login with OTP
    if (phone && otp && tempToken) {
      const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
      const otpRecord = await OTP.findOne({ phone, otp });

      if (!otpRecord || otpRecord.expiresAt < new Date()) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }

      const user = await User.findOne({ phone });
      if (!user) {
        return res.status(400).json({ message: 'User not found' });
      }

      await OTP.deleteMany({ phone });
      const token = generateToken(user._id);
      return res.json({ token, user });
    }

    // Email login
    if (email && password) {
      const user = await User.findOne({ email });
      if (!user || !user.password) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const token = generateToken(user._id);
      return res.json({ token, user });
    }

    res.status(400).json({ message: 'Invalid login data' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send OTP
router.post('/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Delete old OTPs for this phone
    await OTP.deleteMany({ phone });

    // Save new OTP
    const otpRecord = new OTP({ phone, otp });
    await otpRecord.save();

    // Send OTP via SMS (commented out for development)
    // await sendOTP(phone, otp);
    console.log(`OTP for ${phone}: ${otp}`); // For development

    // Create temporary token
    const tempToken = jwt.sign({ phone }, process.env.JWT_SECRET, { expiresIn: '15m' });

    res.json({ message: 'OTP sent successfully', tempToken });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ message: 'Failed to send OTP' });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  res.json(req.user);
});

// Google OAuth Routes (only if configured)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

  router.get('/google/callback', passport.authenticate('google', { session: false }), async (req, res) => {
    try {
      const user = req.user;
      const token = generateToken(user._id);
      
      // Redirect to frontend with token
      res.redirect(`${process.env.CLIENT_URL}/auth-callback?token=${token}`);
    } catch (error) {
      console.error('Google OAuth callback error:', error);
      res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
    }
  });
} else {
  router.get('/google', (req, res) => {
    res.status(503).json({ message: 'Google OAuth not configured' });
  });
}

// Microsoft OAuth Routes (only if configured)
if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
  router.get('/microsoft', passport.authenticate('microsoft'));

  router.get('/microsoft/callback', passport.authenticate('microsoft', { session: false }), async (req, res) => {
    try {
      const user = req.user;
      const token = generateToken(user._id);
      
      // Redirect to frontend with token
      res.redirect(`${process.env.CLIENT_URL}/auth-callback?token=${token}`);
    } catch (error) {
      console.error('Microsoft OAuth callback error:', error);
      res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
    }
  });
} else {
  router.get('/microsoft', (req, res) => {
    res.status(503).json({ message: 'Microsoft OAuth not configured' });
  });
}

export default router;

