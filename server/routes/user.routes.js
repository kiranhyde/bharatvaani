const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

// GET /api/users/suggestions - who to follow
router.get('/suggestions', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const suggestions = await User.find({
      _id: { $ne: req.user._id, $nin: user.following },
    })
      .select('username displayName avatar bio followers')
      .limit(5)
      .sort({ 'followers.length': -1 });
    res.json({ suggestions });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/notifications
router.get('/notifications', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('sender', 'username displayName avatar')
      .populate('post', 'content');
    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/users/notifications/read
router.put('/notifications/read', protect, async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/users/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { displayName, bio, avatar, preferredLang } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { displayName, bio, avatar, preferredLang },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/:username
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password')
      .populate('joinedRooms', 'slug name nativeName type icon');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/users/:userId/follow - toggle follow
router.post('/:userId/follow', protect, async (req, res) => {
  try {
    if (req.params.userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const targetUser = await User.findById(req.params.userId);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    const currentUser = await User.findById(req.user._id);
    const isFollowing = currentUser.following.some(id => id.toString() === req.params.userId);

    if (isFollowing) {
      currentUser.following = currentUser.following.filter(id => id.toString() !== req.params.userId);
      targetUser.followers = targetUser.followers.filter(id => id.toString() !== req.user._id.toString());
    } else {
      currentUser.following.push(targetUser._id);
      targetUser.followers.push(currentUser._id);

      await Notification.create({
        recipient: targetUser._id,
        sender: currentUser._id,
        type: 'follow',
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`user:${targetUser._id}`).emit('notification:new', {
          type: 'follow',
          sender: { username: currentUser.username, displayName: currentUser.displayName, avatar: currentUser.avatar },
        });
      }
    }

    await Promise.all([currentUser.save(), targetUser.save()]);

    res.json({
      following: !isFollowing,
      followerCount: targetUser.followers.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/:userId/posts
router.get('/:userId/posts', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = 20;

    const posts = await Post.find({ author: req.params.userId, isDeleted: false })
      .sort({ createdAt: -1 })
      .skip(page * limit)
      .limit(limit)
      .populate('author', 'username displayName avatar')
      .populate('room', 'slug name nativeName type icon');

    res.json({ posts, hasMore: posts.length === limit });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
