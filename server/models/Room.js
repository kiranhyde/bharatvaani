const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true },
  name: { type: String, required: true },
  nativeName: { type: String, required: true },
  type: { type: String, enum: ['language', 'topic'], required: true },
  description: { type: String, maxlength: 200 },
  icon: { type: String, default: '💬' },
  memberCount: { type: Number, default: 0 },
  postCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

roomSchema.index({ slug: 1 });
roomSchema.index({ type: 1 });

module.exports = mongoose.model('Room', roomSchema);
