import { useState, useEffect, useCallback } from 'react';
import Layout from '../components/layout/Layout';
import PostComposer from '../components/post/PostComposer';
import PostFeed from '../components/post/PostFeed';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../api/axiosInstance';

export default function Home() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchPosts = useCallback(async (pageNum = 0) => {
    setLoading(true);
    try {
      const endpoint = user ? `/feed/home?page=${pageNum}` : `/feed/explore?page=${pageNum}`;
      const { data } = await api.get(endpoint);
      if (pageNum === 0) {
        setPosts(data.posts);
      } else {
        setPosts(prev => [...prev, ...data.posts]);
      }
      setHasMore(data.hasMore);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchPosts(0);
  }, [fetchPosts]);

  // Real-time: prepend new posts from followed users
  useEffect(() => {
    if (!socket) return;
    const handler = ({ post }) => {
      setPosts(prev => [post, ...prev]);
    };
    socket.on('post:created', handler);
    return () => socket.off('post:created', handler);
  }, [socket]);

  const handlePostCreated = (post) => {
    setPosts(prev => [post, ...prev]);
  };

  const handleDelete = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchPosts(next);
  };

  return (
    <Layout>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-950/80 backdrop-blur border-b border-gray-800 px-4 py-3">
        <h1 className="text-lg font-bold text-white">
          {user ? 'Home' : 'Explore India 🇮🇳'}
        </h1>
      </div>

      <PostComposer onPostCreated={handlePostCreated} />

      <PostFeed
        posts={posts}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onDelete={handleDelete}
        emptyMessage={user
          ? 'Follow some people to see their posts here, or explore rooms below!'
          : 'No posts yet. Sign up and start the conversation!'
        }
      />
    </Layout>
  );
}
