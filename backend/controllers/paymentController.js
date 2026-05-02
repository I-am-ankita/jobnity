const User = require('../models/User');

// Simple demo-mode premium activation (no real payment gateway needed)
exports.createOrder = async (_req, res) => {
  res.json({
    success: true,
    order: { id: 'demo_order_' + Date.now(), amount: 49900, currency: 'INR' },
  });
};

exports.verifyPayment = async (req, res) => {
  try {
    const expires = new Date();
    expires.setFullYear(expires.getFullYear() + 1);
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { isPremium: true, premiumExpiresAt: expires },
      { new: true }
    );
    res.json({ success: true, message: 'Premium activated!', user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// One-click demo activation — makes testing easy without Razorpay keys
exports.activateDemoPremium = async (req, res) => {
  try {
    const expires = new Date();
    expires.setFullYear(expires.getFullYear() + 1);
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { isPremium: true, premiumExpiresAt: expires },
      { new: true }
    );
    res.json({ success: true, message: 'Demo Premium activated!', user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
