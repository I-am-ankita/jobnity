const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: String,
  text:     { type: String, required: true, maxlength: 500 },
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  author:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: String,
  company:    { type: String, required: true, trim: true },
  role:       { type: String, required: true, trim: true },
  difficulty: { type: String, enum: ['Easy','Medium','Hard'], required: true },
  outcome:    { type: String, enum: ['Selected','Rejected','Pending','Withdrew'], default: 'Pending' },
  description:{ type: String, required: true, maxlength: 3000 },
  tags:       [String],
  likes:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments:   [commentSchema],
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);
