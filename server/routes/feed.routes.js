const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');

const populatePost = (query) =>
  query
    .populate('author', 'username displayName avatar')
    .populate('room', 'slug name nativeName type icon')
    .populate({ path: 'originalPost', populate: { path: 'author', select: 'username displayName avatar' } });

// GET /api/feed/home - posts from followed users
router.get('/home', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = 20;

    const following = req.user.following;
    const allAuthors = [...following, req.user._id];

    const posts = await populatePost(
      Post.find({ author: { $in: allAuthors }, isDeleted: false })
        .sort({ createdAt: -1 })
        .skip(page * limit)
        .limit(limit)
    );

    res.json({ posts, hasMore: posts.length === limit });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/feed/explore - trending posts across all rooms
router.get('/explore', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = 20;

    const posts = await populatePost(
      Post.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .skip(page * limit)
        .limit(limit)
    );

    res.json({ posts, hasMore: posts.length === limit });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
