import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import User from '../models/User.js';
import Message from '../models/Message.js';

const router = express.Router();

// Get all connections (accepted requests)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      $or: [{ sender: req.user._id }, { recipient: req.user._id }],
      status: 'accepted',
    })
      .populate('sender', '-password')
      .populate('recipient', '-password');

    // Extract the other user from each connection
    const connections = await Promise.all(
      requests.map(async (request) => {
        const otherUser =
          request.sender._id.toString() === req.user._id.toString()
            ? request.recipient
            : request.sender;

        // Get unread message count
        const unreadCount = await Message.countDocuments({
          sender: otherUser._id,
          recipient: req.user._id,
          read: false,
        });

        return {
          ...otherUser.toObject(),
          unreadCount,
        };
      })
    );

    res.json(connections);
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({ message: 'Failed to load connections' });
  }
});

export default router;

