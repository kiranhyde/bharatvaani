import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import PostComposer from '../components/post/PostComposer';
import PostFeed from '../components/post/PostFeed';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import Spinner from '../components/common/Spinner';

export default function RoomPage() {
  const { slug } = useParams();
  const { socket } = useSocket();
  const { user } = useAuth();
  const [room, setRoom] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [onlineCount, setOnlineCount] = useState(0);
  const [isJoined, setIsJoined] = useState(false);

  // Fetch room info
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const { data } = await api.get(`/rooms/${slug}`);
        setRoom(data.room);
        if (user?.joinedRooms) {
          setIsJoined(user.joinedRooms.some(r => (r.slug || r) === slug));
        }
      } catch {
        toast.error('Room not found');
      }
    };
    fetchRoom();
  }, [slug, user]);

  const fetchPosts = useCallback(async (pageNum = 0) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/rooms/${slug}/posts?page=${pageNum}`);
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
  }, [slug]);

  useEffect(() => {
    setPage(0);
    setPosts([]);
    fetchPosts(0);
  }, [fetchPosts]);

  // Socket: join room channel for live updates
  useEffect(() => {
    if (!socket) return;

    socket.emit('room:join', { roomSlug: slug });

    socket.on('post:created', ({ post }) => {
      setPosts(prev => [post, ...prev]);
    });

    socket.on('room:stats', ({ roomSlug, onlineCount: count }) => {
      if (roomSlug === slug) setOnlineCount(count);
    });

    return () => {
      socket.emit('room:leave', { roomSlug: slug });
      socket.off('post:created');
      socket.off('room:stats');
    };
  }, [socket, slug]);

  const handleToggleJoin = async () => {
    if (!user) { toast.error('Sign in to join rooms'); return; }
    try {
      const { data } = await api.post(`/rooms/${slug}/join`);
      setIsJoined(data.joined);
      setRoom(prev => ({ ...prev, memberCount: data.memberCount }));
      toast.success(data.joined ? `Joined ${room?.nativeName}!` : `Left ${room?.nativeName}`);
    } catch {
      toast.error('Could not update room');
    }
  };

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

  if (!room && !loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-gray-400">Room not found</p>
            <Link to="/explore" className="text-saffron-500 text-sm mt-2 block hover:underline">
              Browse all rooms
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Room Header */}
      <div className="sticky top-0 z-10 bg-gray-950/90 backdrop-blur border-b border-gray-800">
        <div className="px-4 py-4">
          {room ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                  room.type === 'language' ? 'bg-blue-900/60' : 'bg-orange-900/60'
                }`}>
                  {room.icon}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">{room.nativeName}</h1>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>{room.memberCount?.toLocaleString()} members</span>
                    {onlineCount > 0 && (
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                        {onlineCount} online
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      room.type === 'language' ? 'bg-blue-900/50 text-blue-400' : 'bg-orange-900/50 text-orange-400'
                    }`}>
                      {room.type}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={handleToggleJoin}
                className={`text-sm font-semibold px-4 py-2 rounded-full transition-colors ${
                  isJoined
                    ? 'bg-gray-700 text-gray-300 hover:bg-red-900 hover:text-red-300'
                    : 'bg-saffron-500 text-white hover:bg-saffron-600'
                }`}
              >
                {isJoined ? 'Joined ✓' : '+ Join'}
              </button>
            </div>
          ) : (
            <div className="h-12 bg-gray-800 rounded-xl animate-pulse" />
          )}
        </div>
      </div>

      {/* Post composer */}
      <PostComposer
        roomSlug={slug}
        onPostCreated={handlePostCreated}
        placeholder={room ? `Post in ${room.nativeName}...` : 'Share your thoughts...'}
      />

      {/* Posts */}
      <PostFeed
        posts={posts}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onDelete={handleDelete}
        emptyMessage={`No posts in ${room?.nativeName || 'this room'} yet. Be the first!`}
      />
    </Layout>
  );
}
