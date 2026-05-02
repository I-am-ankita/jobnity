const Post = require('../models/Post');
const User = require('../models/User');

exports.getPosts = async (req, res) => {
  try {
    const { difficulty, search, page = 1, limit = 12 } = req.query;
    const q = {};
    if (difficulty) q.difficulty = difficulty;
    if (search) q.$or = [
      { company:     new RegExp(search, 'i') },
      { role:        new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
    ];
    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Post.countDocuments(q);
    const posts = await Post.find(q).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).select('-comments');
    res.json({ success: true, posts, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, post });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createPost = async (req, res) => {
  try {
    if (!req.user.isPremium)
      return res.status(403).json({ success: false, message: 'Only Premium members can post. Upgrade to share your experience!', requiresPremium: true });
    const post = await Post.create({ ...req.body, author: req.user._id, authorName: req.user.name });
    res.status(201).json({ success: true, post });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    const liked = post.likes.some(id => id.equals(req.user._id));
    if (liked) post.likes.pull(req.user._id);
    else        post.likes.push(req.user._id);
    await post.save();
    res.json({ success: true, likes: post.likes.length, liked: !liked });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.addComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    post.comments.push({ user: req.user._id, userName: req.user.name, text: req.body.text });
    await post.save();
    res.json({ success: true, comments: post.comments });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.bookmarkPost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const id   = req.params.id;
    const has  = user.bookmarkedPosts.some(b => b.equals(id));
    if (has) user.bookmarkedPosts.pull(id);
    else      user.bookmarkedPosts.push(id);
    await user.save();
    res.json({ success: true, bookmarked: !has });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
