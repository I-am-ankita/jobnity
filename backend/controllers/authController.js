const jwt   = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User  = require('../models/User');

const token = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
const safe  = (u)  => ({ _id: u._id, name: u.name, email: u.email, isPremium: u.isPremium, resumeDownloads: u.resumeDownloads, premiumExpiresAt: u.premiumExpiresAt, createdAt: u.createdAt });

exports.register = [
  body('name').trim().notEmpty().withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  async (req, res) => {
    const errs = validationResult(req);
    if (!errs.isEmpty()) return res.status(400).json({ success: false, message: errs.array()[0].msg });
    const { name, email, password } = req.body;
    try {
      if (await User.findOne({ email }))
        return res.status(400).json({ success: false, message: 'Email already registered' });
      const user = await User.create({ name, email, password });
      res.status(201).json({ success: true, token: token(user._id), user: safe(user) });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
  },
];

exports.login = [
  body('email').isEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errs = validationResult(req);
    if (!errs.isEmpty()) return res.status(400).json({ success: false, message: 'Invalid credentials' });
    const { email, password } = req.body;
    try {
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.comparePassword(password)))
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
      res.json({ success: true, token: token(user._id), user: safe(user) });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
  },
];

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user: safe(user) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, avatar }, { new: true, runValidators: true });
    res.json({ success: true, user: safe(user) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
