import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import ConnectionRequest from '../models/ConnectionRequest.js';

const router = express.Router();

// Send connection request
router.post('/send', authenticateToken, async (req, res) => {
  try {
    const { recipientId } = req.body;

    // Check if request already exists
    const existingRequest = await ConnectionRequest.findOne({
      $or: [
        { sender: req.user._id, recipient: recipientId },
        { sender: recipientId, recipient: req.user._id },
      ],
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'Request already exists' });
    }

    const request = new ConnectionRequest({
      sender: req.user._id,
      recipient: recipientId,
    });

    await request.save();

    // Send socket notification
    const io = req.app.get('io');
    io.to(recipientId).emit('newRequest', {
      requestId: request._id,
      sender: req.user,
    });

    res.json(request);
  } catch (error) {
    console.error('Send request error:', error);
    res.status(500).json({ message: 'Failed to send request' });
  }
});

// Get received requests
router.get('/received', authenticateToken, async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      recipient: req.user._id,
      status: 'pending',
    })
      .populate('sender', '-password')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('Get received requests error:', error);
    res.status(500).json({ message: 'Failed to load requests' });
  }
});

// Get sent requests
router.get('/sent', authenticateToken, async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      sender: req.user._id,
    })
      .populate('recipient', '-password')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('Get sent requests error:', error);
    res.status(500).json({ message: 'Failed to load requests' });
  }
});

// Get pending request count
router.get('/count', authenticateToken, async (req, res) => {
  try {
    const count = await ConnectionRequest.countDocuments({
      recipient: req.user._id,
      status: 'pending',
    });

    res.json({ count });
  } catch (error) {
    console.error('Get request count error:', error);
    res.status(500).json({ message: 'Failed to get count' });
  }
});

// Accept request
router.post('/:requestId/accept', authenticateToken, async (req, res) => {
  try {
    const request = await ConnectionRequest.findById(req.params.requestId);

    if (!request || request.recipient.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = 'accepted';
    await request.save();

    // Send socket notification
    const io = req.app.get('io');
    io.to(request.sender.toString()).emit('requestAccepted', {
      requestId: request._id,
      user: req.user,
    });

    res.json(request);
  } catch (error) {
    console.error('Accept request error:', error);
    res.status(500).json({ message: 'Failed to accept request' });
  }
});

// Reject request
router.post('/:requestId/reject', authenticateToken, async (req, res) => {
  try {
    const request = await ConnectionRequest.findById(req.params.requestId);

    if (!request || request.recipient.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = 'rejected';
    await request.save();

    res.json(request);
  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({ message: 'Failed to reject request' });
  }
});

// Cancel request
router.delete('/:requestId', authenticateToken, async (req, res) => {
  try {
    const request = await ConnectionRequest.findById(req.params.requestId);

    if (!request || request.sender.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Request not found' });
    }

    await request.deleteOne();

    res.json({ message: 'Request cancelled' });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({ message: 'Failed to cancel request' });
  }
});

export default router;

