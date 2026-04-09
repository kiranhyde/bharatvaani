const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Post = require('../models/Post');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/rooms - list all rooms
router.get('/', async (req, res) => {
  try {
    const rooms = await Room.find({ isActive: true }).sort({ type: 1, memberCount: -1 });
    res.json({ rooms });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/rooms/:slug - get room details
router.get('/:slug', async (req, res) => {
  try {
    const room = await Room.findOne({ slug: req.params.slug, isActive: true });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ room });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/rooms/:slug/posts - paginated posts in room
router.get('/:slug/posts', async (req, res) => {
  try {
    const room = await Room.findOne({ slug: req.params.slug });
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const page = parseInt(req.query.page) || 0;
    const limit = 20;

    const posts = await Post.find({ room: room._id, isDeleted: false })
      .sort({ createdAt: -1 })
      .skip(page * limit)
      .limit(limit)
      .populate('author', 'username displayName avatar')
      .populate('room', 'slug name nativeName type icon')
      .populate({ path: 'originalPost', populate: { path: 'author', select: 'username displayName avatar' } });

    const total = await Post.countDocuments({ room: room._id, isDeleted: false });

    res.json({ posts, total, hasMore: (page + 1) * limit < total });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/rooms/:slug/join - join or leave room
router.post('/:slug/join', protect, async (req, res) => {
  try {
    const room = await Room.findOne({ slug: req.params.slug });
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const user = await User.findById(req.user._id);
    const isJoined = user.joinedRooms.some(r => r.toString() === room._id.toString());

    if (isJoined) {
      user.joinedRooms = user.joinedRooms.filter(r => r.toString() !== room._id.toString());
      room.memberCount = Math.max(0, room.memberCount - 1);
    } else {
      user.joinedRooms.push(room._id);
      room.memberCount += 1;
    }

    await Promise.all([user.save(), room.save()]);
    res.json({ joined: !isJoined, memberCount: room.memberCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
