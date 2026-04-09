import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import PostCard from '../components/post/PostCard';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../api/axiosInstance';
import { timeAgo } from '../utils/timeAgo';
import Spinner from '../components/common/Spinner';
import toast from 'react-hot-toast';

function CommentItem({ comment }) {
  return (
    <div className="flex gap-3 p-4 border-b border-gray-800">
      <Link to={`/profile/${comment.author?.username}`} className="flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-saffron-500 to-orange-600 flex items-center justify-center text-white font-bold text-sm">
          {comment.author?.displayName?.[0]?.toUpperCase()}
        </div>
      </Link>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Link to={`/profile/${comment.author?.username}`} className="text-sm font-semibold text-white hover:underline">
            {comment.author?.displayName}
          </Link>
          <span className="text-xs text-gray-500">@{comment.author?.username}</span>
          <span className="text-xs text-gray-600">· {timeAgo(comment.createdAt)}</span>
        </div>
        <p className="text-gray-200 text-sm font-devanagari">{comment.content}</p>
      </div>
    </div>
  );
}

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [postRes, commentRes] = await Promise.all([
          api.get(`/posts/${id}`),
          api.get(`/posts/${id}/comments`),
        ]);
        setPost(postRes.data.post);
        setComments(commentRes.data.comments);
      } catch {
        toast.error('Post not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    socket.on('comment:added', ({ postId, comment: newComment }) => {
      if (postId === id) {
        setComments(prev => [...prev, newComment]);
      }
    });
    return () => socket.off('comment:added');
  }, [socket, id]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/posts/${id}/comments`, { content: comment });
      setComments(prev => [...prev, data.comment]);
      setComment('');
      setPost(prev => ({ ...prev, commentCount: data.commentCount }));
    } catch {
      toast.error('Could not post comment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><Spinner size="lg" /></Layout>;
  if (!post) return null;

  return (
    <Layout>
      <div className="sticky top-0 z-10 bg-gray-950/80 backdrop-blur border-b border-gray-800 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white text-lg">←</button>
        <h1 className="text-lg font-bold text-white">Post</h1>
      </div>

      <PostCard post={post} onDelete={() => navigate(-1)} />

      {/* Comment input */}
      {user && (
        <div className="border-b border-gray-800 p-4">
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-saffron-500 to-orange-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user.displayName?.[0]?.toUpperCase()}
            </div>
            <form onSubmit={handleComment} className="flex-1 flex gap-2">
              <input
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Post your reply..."
                maxLength={280}
                className="flex-1 bg-gray-800 border border-gray-700 rounded-full px-4 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-saffron-500"
              />
              <button
                type="submit"
                disabled={!comment.trim() || submitting}
                className="btn-primary px-4 py-2 text-sm"
              >
                Reply
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Comments */}
      <div>
        {comments.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">No replies yet</div>
        ) : (
          comments.map(c => <CommentItem key={c._id} comment={c} />)
        )}
      </div>
    </Layout>
  );
}
