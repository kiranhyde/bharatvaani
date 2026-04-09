const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Room = require('../models/Room');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

const populatePost = (query) =>
  query
    .populate('author', 'username displayName avatar')
    .populate('room', 'slug name nativeName type icon')
    .populate({ path: 'originalPost', populate: { path: 'author', select: 'username displayName avatar' } });

// POST /api/posts - create post
router.post('/', protect, async (req, res) => {
  try {
    const { content, roomSlug, language, images } = req.body;

    if (!content || [...content].length > 500) {
      return res.status(400).json({ message: 'Content is required and must be under 500 characters' });
    }

    let roomId = null;
    if (roomSlug) {
      const room = await Room.findOne({ slug: roomSlug });
      if (!room) return res.status(404).json({ message: 'Room not found' });
      roomId = room._id;
      await Room.findByIdAndUpdate(roomId, { $inc: { postCount: 1 } });
    }

    const post = await Post.create({
      author: req.user._id,
      content,
      language: language || req.user.preferredLang || 'english',
      room: roomId,
      images: images || [],
    });

    const populated = await populatePost(Post.findById(post._id));

    // Emit to socket
    const io = req.app.get('io');
    if (io && roomSlug) {
      io.to(`room:${roomSlug}`).emit('post:created', { post: populated });
    }

    res.status(201).json({ post: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/posts/:id - get single post
router.get('/:id', async (req, res) => {
  try {
    const post = await populatePost(Post.findById(req.params.id));
    if (!post || post.isDeleted) return res.status(404).json({ message: 'Post not found' });
    res.json({ post });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/posts/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.isDeleted) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    post.isDeleted = true;
    await post.save();
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/posts/:id/like - toggle like
router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.isDeleted) return res.status(404).json({ message: 'Post not found' });

    const userId = req.user._id.toString();
    const isLiked = post.likes.some(id => id.toString() === userId);

    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== userId);
    } else {
      post.likes.push(req.user._id);
      // Create notification if not self-like
      if (post.author.toString() !== userId) {
        await Notification.create({
          recipient: post.author,
          sender: req.user._id,
          type: 'like',
          post: post._id,
        });
        // Emit notification
        const io = req.app.get('io');
        if (io) {
          const notif = await Notification.findOne({ recipient: post.author, sender: req.user._id, post: post._id, type: 'like' })
            .populate('sender', 'username displayName avatar');
          io.to(`user:${post.author}`).emit('notification:new', notif);
        }
      }
    }

    await post.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('post:liked', { postId: post._id, likesCount: post.likes.length, liked: !isLiked, userId });
    }

    res.json({ liked: !isLiked, likesCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/posts/:id/repost - toggle repost
router.post('/:id/repost', protect, async (req, res) => {
  try {
    const originalPost = await Post.findById(req.params.id);
    if (!originalPost || originalPost.isDeleted) return res.status(404).json({ message: 'Post not found' });

    const userId = req.user._id.toString();
    const isReposted = originalPost.reposts.some(id => id.toString() === userId);

    if (isReposted) {
      originalPost.reposts = originalPost.reposts.filter(id => id.toString() !== userId);
      await originalPost.save();
      return res.json({ reposted: false, repostsCount: originalPost.reposts.length });
    }

    originalPost.reposts.push(req.user._id);
    await originalPost.save();

    // Create repost entry
    const repost = await Post.create({
      author: req.user._id,
      content: originalPost.content,
      language: originalPost.language,
      room: originalPost.room,
      isRepost: true,
      originalPost: originalPost._id,
    });

    if (originalPost.author.toString() !== userId) {
      await Notification.create({
        recipient: originalPost.author,
        sender: req.user._id,
        type: 'repost',
        post: originalPost._id,
      });
    }

    res.json({ reposted: true, repostsCount: originalPost.reposts.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/posts/:id/comments - add comment
router.post('/:id/comments', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.isDeleted) return res.status(404).json({ message: 'Post not found' });

    const { content, parentCommentId } = req.body;
    if (!content) return res.status(400).json({ message: 'Comment content required' });

    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      content,
      parentComment: parentCommentId || null,
    });

    post.commentCount += 1;
    await post.save();

    const populated = await Comment.findById(comment._id).populate('author', 'username displayName avatar');

    if (post.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.author,
        sender: req.user._id,
        type: 'comment',
        post: post._id,
      });
      const io = req.app.get('io');
      if (io) {
        io.to(`user:${post.author}`).emit('notification:new', { type: 'comment', postId: post._id });
      }
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('comment:added', { postId: post._id, comment: populated, commentCount: post.commentCount });
    }

    res.status(201).json({ comment: populated, commentCount: post.commentCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/posts/:id/comments
router.get('/:id/comments', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = 20;

    const comments = await Comment.find({ post: req.params.id, isDeleted: false, parentComment: null })
      .sort({ createdAt: 1 })
      .skip(page * limit)
      .limit(limit)
      .populate('author', 'username displayName avatar');

    res.json({ comments });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
