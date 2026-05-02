const Resume = require('../models/Resume');
const User   = require('../models/User');
const FREE_DOWNLOADS = 3;

exports.getResume = async (req, res) => {
  try {
    let resume = await Resume.findOne({ user: req.user._id });
    if (!resume) resume = await Resume.create({ user: req.user._id });
    res.json({ success: true, resume });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.saveResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, resume });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.trackDownload = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.isPremium && user.resumeDownloads >= FREE_DOWNLOADS)
      return res.status(403).json({
        success: false,
        message: `Free plan allows ${FREE_DOWNLOADS} downloads. Upgrade to Premium for unlimited.`,
        requiresPremium: true,
        downloadsUsed: user.resumeDownloads,
      });
    await User.findByIdAndUpdate(req.user._id, { $inc: { resumeDownloads: 1 } });
    res.json({ success: true, downloadsUsed: user.resumeDownloads + 1 });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
