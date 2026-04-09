import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

function SuggestionCard({ user, onFollow }) {
  const [following, setFollowing] = useState(false);

  const handleFollow = async () => {
    try {
      await api.post(`/users/${user._id}/follow`);
      setFollowing(true);
      onFollow?.(user._id);
      toast.success(`Following @${user.username}`);
    } catch {
      toast.error('Could not follow user');
    }
  };

  return (
    <div className="flex items-center gap-3 py-2">
      <Link to={`/profile/${user.username}`} className="flex-shrink-0">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-saffron-500 to-orange-600 flex items-center justify-center text-white font-bold text-sm">
          {user.displayName?.[0]?.toUpperCase()}
        </div>
      </Link>
      <div className="flex-1 min-w-0">
        <Link to={`/profile/${user.username}`} className="block">
          <div className="text-sm font-semibold text-white hover:underline truncate">{user.displayName}</div>
          <div className="text-xs text-gray-500 truncate">@{user.username}</div>
        </Link>
      </div>
      {!following && (
        <button onClick={handleFollow} className="text-xs btn-outline px-3 py-1">
          Follow
        </button>
      )}
      {following && (
        <span className="text-xs text-gray-500">Following</span>
      )}
    </div>
  );
}

export default function RightPanel() {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (!user) return;
    api.get('/users/suggestions')
      .then(({ data }) => setSuggestions(data.suggestions))
      .catch(() => {});
  }, [user]);

  const removeFromSuggestions = (userId) => {
    setSuggestions(prev => prev.filter(u => u._id !== userId));
  };

  return (
    <div className="sticky top-0 h-screen overflow-y-auto p-4">
      {/* Trending Rooms */}
      <div className="card p-4 mb-4">
        <h3 className="font-bold text-white mb-3">🔥 Trending Rooms</h3>
        <div className="flex flex-col gap-2">
          {[
            { slug: 'cricket', icon: '🏏', name: 'Cricket', native: 'क्रिकेट' },
            { slug: 'bollywood', icon: '🎬', name: 'Cinema', native: 'बॉलीवुड' },
            { slug: 'politics', icon: '🏛️', name: 'Politics', native: 'राजनीति' },
            { slug: 'hindi', icon: '🔵', name: 'Hindi', native: 'हिन्दी' },
          ].map(room => (
            <Link
              key={room.slug}
              to={`/room/${room.slug}`}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-800 transition-colors"
            >
              <span>{room.icon}</span>
              <div>
                <div className="text-sm text-white font-medium">{room.native}</div>
                <div className="text-xs text-gray-500">{room.name} Room</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Who to follow */}
      {user && suggestions.length > 0 && (
        <div className="card p-4 mb-4">
          <h3 className="font-bold text-white mb-3">👥 Who to Follow</h3>
          <div className="flex flex-col">
            {suggestions.map(u => (
              <SuggestionCard key={u._id} user={u} onFollow={removeFromSuggestions} />
            ))}
          </div>
        </div>
      )}

      {/* About */}
      <div className="text-xs text-gray-600 px-1">
        <p>BharatVaani · भारत वाणी</p>
        <p className="mt-1">India's multilingual social platform</p>
      </div>
    </div>
  );
}
