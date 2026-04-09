import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { timeAgo } from '../../utils/timeAgo';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

function RoomBadge({ room }) {
  if (!room) return null;
  return (
    <Link
      to={`/room/${room.slug}`}
      onClick={e => e.stopPropagation()}
      className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium transition-colors ${
        room.type === 'language'
          ? 'bg-blue-900/50 text-blue-300 hover:bg-blue-900'
          : 'bg-orange-900/50 text-orange-300 hover:bg-orange-900'
      }`}
    >
      <span>{room.icon}</span>
      <span>{room.nativeName}</span>
    </Link>
  );
}

export default function PostCard({ post: initialPost, onDelete }) {
  const [post, setPost] = useState(initialPost);
  const { user } = useAuth();
  const navigate = useNavigate();

  const isLiked = user && post.likes?.some(id =>
    (typeof id === 'string' ? id : id._id?.toString?.() || id?.toString?.()) === user._id?.toString()
  );
  const isReposted = user && post.reposts?.some(id =>
    (typeof id === 'string' ? id : id._id?.toString?.() || id?.toString?.()) === user._id?.toString()
  );

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    // Optimistic update
    const wasLiked = isLiked;
    setPost(prev => ({
      ...prev,
      likes: wasLiked
        ? prev.likes.filter(id => id?.toString?.() !== user._id)
        : [...prev.likes, user._id],
    }));
    try {
      await api.post(`/posts/${post._id}/like`);
    } catch {
      // Revert
      setPost(prev => ({
        ...prev,
        likes: wasLiked
          ? [...prev.likes, user._id]
          : prev.likes.filter(id => id?.toString?.() !== user._id),
      }));
      toast.error('Could not like post');
    }
  };

  const handleRepost = async (e) => {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    try {
      const { data } = await api.post(`/posts/${post._id}/repost`);
      setPost(prev => ({
        ...prev,
        reposts: data.reposted
          ? [...prev.reposts, user._id]
          : prev.reposts.filter(id => id?.toString?.() !== user._id),
      }));
      toast.success(data.reposted ? 'Reposted!' : 'Repost removed');
    } catch {
      toast.error('Could not repost');
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete?.(post._id);
      toast.success('Post deleted');
    } catch {
      toast.error('Could not delete post');
    }
  };

  if (post.isRepost && post.originalPost) {
    return (
      <div className="border-b border-gray-800 p-4 hover:bg-gray-900/50 transition-colors cursor-pointer"
        onClick={() => navigate(`/post/${post.originalPost._id}`)}>
        <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
          <span>🔁</span>
          <span>{post.author?.displayName} reposted</span>
        </div>
        <PostCard post={{ ...post.originalPost, isRepost: false }} />
      </div>
    );
  }

  return (
    <article
      className="border-b border-gray-800 p-4 hover:bg-gray-900/30 transition-colors cursor-pointer"
      onClick={() => navigate(`/post/${post._id}`)}
    >
      <div className="flex gap-3">
        {/* Avatar */}
        <Link
          to={`/profile/${post.author?.username}`}
          onClick={e => e.stopPropagation()}
          className="flex-shrink-0"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-saffron-500 to-orange-600 flex items-center justify-center text-white font-bold">
            {post.author?.displayName?.[0]?.toUpperCase() || '?'}
          </div>
        </Link>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/profile/${post.author?.username}`}
                onClick={e => e.stopPropagation()}
                className="font-semibold text-white hover:underline text-sm"
              >
                {post.author?.displayName}
              </Link>
              <span className="text-gray-500 text-sm">@{post.author?.username}</span>
              <span className="text-gray-600 text-xs">·</span>
              <span className="text-gray-500 text-xs">{timeAgo(post.createdAt)}</span>
              {post.room && <RoomBadge room={post.room} />}
            </div>
            {user && user._id === (post.author?._id || post.author) && (
              <button
                onClick={handleDelete}
                className="text-gray-600 hover:text-red-500 text-sm transition-colors"
              >
                🗑️
              </button>
            )}
          </div>

          {/* Content */}
          <p className="text-gray-100 text-sm leading-relaxed whitespace-pre-wrap break-words mb-3 font-devanagari">
            {post.content}
          </p>

          {/* Images */}
          {post.images?.length > 0 && (
            <div className={`grid gap-2 mb-3 ${post.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {post.images.map((img, i) => (
                <img key={i} src={img} alt="" className="rounded-lg w-full object-cover max-h-64" />
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-6 text-gray-500">
            <button
              onClick={e => { e.stopPropagation(); navigate(`/post/${post._id}`); }}
              className="flex items-center gap-1.5 hover:text-blue-400 transition-colors text-sm"
            >
              <span>💬</span>
              <span>{post.commentCount || 0}</span>
            </button>

            <button
              onClick={handleRepost}
              className={`flex items-center gap-1.5 transition-colors text-sm ${
                isReposted ? 'text-green-400' : 'hover:text-green-400'
              }`}
            >
              <span>🔁</span>
              <span>{post.reposts?.length || 0}</span>
            </button>

            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 transition-colors text-sm ${
                isLiked ? 'text-red-500' : 'hover:text-red-500'
              }`}
            >
              <span>{isLiked ? '❤️' : '🤍'}</span>
              <span>{post.likes?.length || 0}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
