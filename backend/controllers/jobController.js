const Job = require('../models/Job');
const FREE_LIMIT = 10;

exports.getJobs = async (req, res) => {
  try {
    const { status, search, sortBy = 'createdAt', order = 'desc', page = 1, limit = 15 } = req.query;
    const q = { user: req.user._id };
    if (status) q.status = status;
    if (search) q.$or = [
      { company: new RegExp(search, 'i') },
      { role:    new RegExp(search, 'i') },
      { notes:   new RegExp(search, 'i') },
    ];
    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Job.countDocuments(q);
    const jobs  = await Job.find(q).sort({ [sortBy]: order === 'asc' ? 1 : -1 }).skip(skip).limit(parseInt(limit));
    res.json({ success: true, jobs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createJob = async (req, res) => {
  try {
    if (!req.user.isPremium) {
      const count = await Job.countDocuments({ user: req.user._id });
      if (count >= FREE_LIMIT)
        return res.status(403).json({ success: false, message: `Free plan is limited to ${FREE_LIMIT} jobs. Upgrade to Premium.`, requiresPremium: true });
    }
    const job = await Job.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, job });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, job });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getStats = async (req, res) => {
  try {
    const stats = await Job.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const total = await Job.countDocuments({ user: req.user._id });
    res.json({ success: true, stats, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
