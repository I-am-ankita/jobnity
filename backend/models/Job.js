const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company:         { type: String, required: true, trim: true },
  role:            { type: String, required: true, trim: true },
  applicationDate: { type: Date,   default: Date.now },
  status:          { type: String, enum: ['Applied','Interview','Selected','Rejected'], default: 'Applied' },
  notes:           { type: String, default: '' },
  jobUrl:          { type: String, default: '' },
  salary:          { type: String, default: '' },
  location:        { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
