import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import Message from '../models/Message.js';
import ConnectionRequest from '../models/ConnectionRequest.js';

const router = express.Router();

// Send message
router.post('/send', authenticateToken, async (req, res) => {
  try {
    const { recipientId, content } = req.body;

    // Check if users are connected
    const connection = await ConnectionRequest.findOne({
      $or: [
        { sender: req.user._id, recipient: recipientId },
        { sender: recipientId, recipient: req.user._id },
      ],
      status: 'accepted',
    });

    if (!connection) {
      return res.status(403).json({ message: 'You can only message connected users' });
    }

    const message = new Message({
      sender: req.user._id,
      recipient: recipientId,
      content,
    });

    await message.save();

    // Send socket notification
    const io = req.app.get('io');
    io.to(recipientId).emit('newMessage', message);

    res.json(message);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
});

// Get unread message count (must come before /:userId route)
router.get('/unread-count', authenticateToken, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      recipient: req.user._id,
      read: false,
    });

    res.json({ count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ message: 'Failed to get unread count' });
  }
});

// Get messages with a user
router.get('/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, recipient: userId },
        { sender: userId, recipient: req.user._id },
      ],
    }).sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { sender: userId, recipient: req.user._id, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Failed to load messages' });
  }
});

export default router;

