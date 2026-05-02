const express = require('express');
const { getPosts, getPost, createPost, likePost, addComment, bookmarkPost } = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.route('/').get(getPosts).post(createPost);
router.get('/:id',           getPost);
router.post('/:id/like',     likePost);
router.post('/:id/comment',  addComment);
router.post('/:id/bookmark', bookmarkPost);

module.exports = router;
