import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { authenticateToken } from '../middleware/auth.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';

const router = express.Router();

// Get Razorpay instance (only if configured)
const getRazorpay = () => {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    return new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return null;
};

// Check if Razorpay is configured
const isRazorpayConfigured = () => {
  return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
};

// Log Razorpay status
if (isRazorpayConfigured()) {
  console.log('✅ Razorpay configured');
} else {
  console.log('⚠️  Razorpay not configured (missing credentials)');
}

// Subscription plans
const plans = {
  basic: {
    name: 'Basic',
    price: 299, // ₹299/month
    duration: 30, // 30 days
    features: ['Unlimited matches', 'See who likes you', 'Basic filters'],
  },
  premium: {
    name: 'Premium',
    price: 599, // ₹599/month
    duration: 30,
    features: ['All Basic features', 'Message before match', 'See read receipts', 'Advanced filters'],
  },
  gold: {
    name: 'Gold',
    price: 999, // ₹999/month
    duration: 30,
    features: ['All Premium features', 'Priority support', 'Hide ads', 'Unlimited super likes'],
  },
};

// Get available plans
router.get('/plans', (req, res) => {
  res.json({ plans });
});

// Create Razorpay order (with demo mode support)
router.post('/create-order', authenticateToken, async (req, res) => {
  try {
    const { plan } = req.body;

    if (!plans[plan]) {
      return res.status(400).json({ message: 'Invalid plan' });
    }

    const planDetails = plans[plan];
    const amount = planDetails.price * 100; // Convert to paise

    // DEMO MODE: If Razorpay not configured, use demo mode
    if (!isRazorpayConfigured()) {
      console.log('⚠️  Using DEMO payment mode (Razorpay not configured)');

      const demoOrderId = `demo_order_${Date.now()}_${req.user._id}`;

      // Save demo payment record
      const payment = new Payment({
        user: req.user._id,
        razorpayOrderId: demoOrderId,
        plan: plan,
        amount: planDetails.price,
        status: 'pending',
      });
      await payment.save();

      return res.json({
        orderId: demoOrderId,
        amount: amount,
        currency: 'INR',
        key: 'DEMO_MODE',
        demoMode: true,
      });
    }

    // REAL MODE: Use actual Razorpay
    const razorpay = getRazorpay();
    const options = {
      amount: amount,
      currency: 'INR',
      receipt: `receipt_${Date.now()}_${req.user._id}`,
      notes: {
        userId: req.user._id.toString(),
        plan: plan,
      },
    };

    const order = await razorpay.orders.create(options);

    // Save payment record
    const payment = new Payment({
      user: req.user._id,
      razorpayOrderId: order.id,
      plan: plan,
      amount: planDetails.price,
      status: 'pending',
    });
    await payment.save();

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
      demoMode: false,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Failed to create order' });
  }
});

// Verify payment (with demo mode support)
router.post('/verify-payment', authenticateToken, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = req.body;

    // DEMO MODE: Auto-approve if order ID starts with "demo_"
    if (razorpay_order_id && razorpay_order_id.startsWith('demo_')) {
      console.log('⚠️  Processing DEMO payment (auto-approved)');

      const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
      if (!payment) {
        return res.status(404).json({ message: 'Payment record not found' });
      }

      payment.razorpayPaymentId = razorpay_payment_id || `demo_pay_${Date.now()}`;
      payment.razorpaySignature = 'DEMO_SIGNATURE';
      payment.status = 'completed';

      const planDetails = plans[plan];
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + planDetails.duration);

      payment.startDate = startDate;
      payment.endDate = endDate;
      await payment.save();

      // Update user subscription
      const user = await User.findById(req.user._id);
      user.subscription.plan = plan;
      user.subscription.startDate = startDate;
      user.subscription.endDate = endDate;
      user.subscription.isActive = true;
      await user.save();

      return res.json({
        message: 'Payment successful (DEMO MODE)',
        subscription: {
          plan: plan,
          startDate: startDate,
          endDate: endDate,
        },
      });
    }

    // REAL MODE: Verify actual Razorpay signature
    if (!isRazorpayConfigured()) {
      return res.status(503).json({ message: 'Payment service not configured' });
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    // Update payment record
    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.status = 'completed';

    const planDetails = plans[plan];
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + planDetails.duration);

    payment.startDate = startDate;
    payment.endDate = endDate;
    await payment.save();

    // Update user subscription
    const user = await User.findById(req.user._id);
    user.subscription.plan = plan;
    user.subscription.startDate = startDate;
    user.subscription.endDate = endDate;
    user.subscription.isActive = true;
    await user.save();

    res.json({
      message: 'Payment successful',
      subscription: {
        plan: plan,
        startDate: startDate,
        endDate: endDate,
      },
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

// Get user's subscription status
router.get('/my-subscription', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Check if subscription is expired
    if (user.subscription.isActive && user.subscription.endDate < new Date()) {
      user.subscription.isActive = false;
      user.subscription.plan = 'free';
      await user.save();
    }

    const payments = await Payment.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      subscription: user.subscription,
      paymentHistory: payments,
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({ message: 'Failed to get subscription details' });
  }
});

// Cancel subscription
router.post('/cancel-subscription', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.subscription.autoRenew = false;
    await user.save();

    res.json({ message: 'Subscription cancellation successful' });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ message: 'Failed to cancel subscription' });
  }
});

export default router;

