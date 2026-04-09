import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import api from '../api/axiosInstance';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function RoomCard({ room, isJoined, onToggle }) {
  const { user } = useAuth();
  const [joined, setJoined] = useState(isJoined);
  const [count, setCount] = useState(room.memberCount);
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Sign in to join rooms'); return; }
    setLoading(true);
    try {
      const { data } = await api.post(`/rooms/${room.slug}/join`);
      setJoined(data.joined);
      setCount(data.memberCount);
      onToggle?.(room._id, data.joined);
      toast.success(data.joined ? `Joined ${room.nativeName}!` : `Left ${room.nativeName}`);
    } catch {
      toast.error('Could not update room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Link
      to={`/room/${room.slug}`}
      className="card p-4 hover:border-gray-700 transition-all block group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
            room.type === 'language' ? 'bg-blue-900/50' : 'bg-orange-900/50'
          }`}>
            {room.icon}
          </div>
          <div>
            <div className="font-bold text-white text-lg leading-tight group-hover:text-saffron-400 transition-colors">
              {room.nativeName}
            </div>
            <div className="text-sm text-gray-500">{room.name} · {count.toLocaleString()} members</div>
          </div>
        </div>
        <button
          onClick={handleJoin}
          disabled={loading}
          className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
            joined
              ? 'bg-gray-700 text-gray-300 hover:bg-red-900 hover:text-red-300'
              : 'bg-saffron-500 text-white hover:bg-saffron-600'
          }`}
        >
          {loading ? '...' : joined ? 'Joined ✓' : '+ Join'}
        </button>
      </div>
      {room.description && (
        <p className="text-sm text-gray-500 mt-2 ml-15">{room.description}</p>
      )}
    </Link>
  );
}

export default function Explore() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const { data } = await api.get('/rooms');
        setRooms(data.rooms);
      } catch {
        toast.error('Could not load rooms');
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const isJoined = (roomId) =>
    user?.joinedRooms?.some(r => (r._id || r) === roomId);

  const langRooms = rooms.filter(r => r.type === 'language');
  const topicRooms = rooms.filter(r => r.type === 'topic');

  return (
    <Layout>
      <div className="sticky top-0 z-10 bg-gray-950/80 backdrop-blur border-b border-gray-800 px-4 py-3">
        <h1 className="text-lg font-bold text-white">Explore Rooms</h1>
        <p className="text-sm text-gray-500">Join language and topic rooms</p>
      </div>

      {loading ? (
        <Spinner size="lg" />
      ) : (
        <div className="p-4">
          {/* Language Rooms */}
          <div className="mb-8">
            <h2 className="text-base font-bold text-gray-300 mb-3 flex items-center gap-2">
              🗣️ Language Rooms
              <span className="text-xs text-gray-600 font-normal">Discuss in your language</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {langRooms.map(room => (
                <RoomCard
                  key={room._id}
                  room={room}
                  isJoined={isJoined(room._id)}
                />
              ))}
            </div>
          </div>

          {/* Topic Rooms */}
          <div>
            <h2 className="text-base font-bold text-gray-300 mb-3 flex items-center gap-2">
              🏷️ Topic Rooms
              <span className="text-xs text-gray-600 font-normal">Discuss hot topics</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {topicRooms.map(room => (
                <RoomCard
                  key={room._id}
                  room={room}
                  isJoined={isJoined(room._id)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
