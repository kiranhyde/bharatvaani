const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: {
    type: String,
    required: [true, 'Post content is required'],
    maxlength: [500, 'Post cannot exceed 500 characters'],
  },
  language: { type: String, default: 'english' },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', default: null },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reposts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  commentCount: { type: Number, default: 0 },
  isRepost: { type: Boolean, default: false },
  originalPost: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', default: null },
  images: [{ type: String }],
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ room: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
