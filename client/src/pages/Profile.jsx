import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import PostFeed from '../components/post/PostFeed';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosInstance';
import Spinner from '../components/common/Spinner';
import toast from 'react-hot-toast';

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/users/${username}`);
        setProfile(data.user);
        setFollowerCount(data.user.followers?.length || 0);
        if (currentUser) {
          setFollowing(data.user.followers?.some(id => id === currentUser._id || id._id === currentUser._id));
        }
      } catch {
        toast.error('User not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [username, currentUser]);

  useEffect(() => {
    if (!profile) return;
    const fetchPosts = async () => {
      setPostsLoading(true);
      try {
        const { data } = await api.get(`/users/${profile._id}/posts`);
        setPosts(data.posts);
      } catch {
        // ignore
      } finally {
        setPostsLoading(false);
      }
    };
    fetchPosts();
  }, [profile]);

  const handleFollow = async () => {
    if (!currentUser) { navigate('/login'); return; }
    try {
      const { data } = await api.post(`/users/${profile._id}/follow`);
      setFollowing(data.following);
      setFollowerCount(data.followerCount);
      toast.success(data.following ? `Following @${username}` : `Unfollowed @${username}`);
    } catch {
      toast.error('Could not update follow');
    }
  };

  if (loading) return <Layout><Spinner size="lg" /></Layout>;
  if (!profile) return null;

  return (
    <Layout>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-950/80 backdrop-blur border-b border-gray-800 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white text-lg">←</button>
        <div>
          <h1 className="text-lg font-bold text-white">{profile.displayName}</h1>
          <p className="text-xs text-gray-500">{posts.length} posts</p>
        </div>
      </div>

      {/* Profile info */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-start justify-between mb-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-saffron-500 to-orange-600 flex items-center justify-center text-white font-bold text-3xl">
            {profile.displayName?.[0]?.toUpperCase()}
          </div>
          {isOwnProfile ? (
            <Link to="/settings" className="btn-outline px-4 py-1.5 text-sm">
              Edit Profile
            </Link>
          ) : (
            currentUser && (
              <button
                onClick={handleFollow}
                className={`text-sm font-semibold px-5 py-2 rounded-full transition-colors ${
                  following
                    ? 'bg-gray-700 text-gray-300 hover:bg-red-900 hover:text-red-300'
                    : 'bg-saffron-500 text-white hover:bg-saffron-600'
                }`}
              >
                {following ? 'Following' : 'Follow'}
              </button>
            )
          )}
        </div>

        <div className="mb-3">
          <h2 className="text-xl font-bold text-white">{profile.displayName}</h2>
          <p className="text-gray-500">@{profile.username}</p>
        </div>

        {profile.bio && (
          <p className="text-gray-300 text-sm mb-3 font-devanagari">{profile.bio}</p>
        )}

        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-400">
            <span className="text-white font-bold">{profile.following?.length || 0}</span> Following
          </span>
          <span className="text-gray-400">
            <span className="text-white font-bold">{followerCount}</span> Followers
          </span>
        </div>

        {/* Joined rooms */}
        {profile.joinedRooms?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {profile.joinedRooms.map(room => (
              <Link
                key={room.slug || room}
                to={`/room/${room.slug}`}
                className="flex items-center gap-1 text-xs bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded-full transition-colors"
              >
                <span>{room.icon}</span>
                <span className="text-gray-300">{room.nativeName}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Posts */}
      <PostFeed
        posts={posts}
        loading={postsLoading}
        hasMore={false}
        emptyMessage={isOwnProfile ? "You haven't posted yet!" : `${profile.displayName} hasn't posted yet`}
      />
    </Layout>
  );
}
