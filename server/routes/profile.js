import express from 'express';
import multer from 'multer';
import path from 'path';
import { authenticateToken } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  },
});

// Setup profile
router.post('/setup', authenticateToken, upload.single('avatar'), async (req, res) => {
  try {
    const { bio, lookingFor, interests, location } = req.body;

    const updateData = {
      bio,
      lookingFor,
      interests: JSON.parse(interests || '[]'),
      location,
      profileCompleted: true,
    };

    if (req.file) {
      updateData.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true });

    res.json(user);
  } catch (error) {
    console.error('Profile setup error:', error);
    res.status(500).json({ message: 'Failed to setup profile' });
  }
});

// Update profile
router.put('/update', authenticateToken, upload.single('avatar'), async (req, res) => {
  try {
    const { name, bio, lookingFor, interests, location } = req.body;

    const updateData = {
      name,
      bio,
      lookingFor,
      interests: JSON.parse(interests || '[]'),
      location,
    };

    if (req.file) {
      updateData.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true });

    res.json(user);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

export default router;

