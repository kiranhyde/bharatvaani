import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../api/axiosInstance';
import { timeAgo } from '../utils/timeAgo';
import Spinner from '../components/common/Spinner';

const typeIcon = { like: '❤️', comment: '💬', follow: '👤', repost: '🔁' };
const typeText = { like: 'liked your post', comment: 'replied to your post', follow: 'followed you', repost: 'reposted your post' };

function NotifItem({ notif }) {
  return (
    <div className={`flex gap-3 p-4 border-b border-gray-800 ${!notif.isRead ? 'bg-gray-900/50' : ''}`}>
      <div className="flex-shrink-0 flex flex-col items-center gap-1">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-saffron-500 to-orange-600 flex items-center justify-center text-white font-bold">
          {notif.sender?.displayName?.[0]?.toUpperCase()}
        </div>
        <span className="text-lg">{typeIcon[notif.type]}</span>
      </div>
      <div className="flex-1">
        <Link to={`/profile/${notif.sender?.username}`} className="font-semibold text-white hover:underline text-sm">
          {notif.sender?.displayName}
        </Link>
        <span className="text-gray-400 text-sm"> {typeText[notif.type]}</span>
        {notif.post && (
          <Link to={`/post/${notif.post._id}`} className="block text-gray-500 text-xs mt-1 hover:text-gray-300 truncate">
            "{notif.post.content}"
          </Link>
        )}
        <p className="text-xs text-gray-600 mt-1">{timeAgo(notif.createdAt)}</p>
      </div>
    </div>
  );
}

export default function Notifications() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get('/users/notifications')
      .then(({ data }) => {
        setNotifications(data.notifications);
        // Mark as read
        api.put('/users/notifications/read').catch(() => {});
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    socket.on('notification:new', (notif) => {
      setNotifications(prev => [notif, ...prev]);
    });
    return () => socket.off('notification:new');
  }, [socket]);

  return (
    <Layout>
      <div className="sticky top-0 z-10 bg-gray-950/80 backdrop-blur border-b border-gray-800 px-4 py-3">
        <h1 className="text-lg font-bold text-white">Notifications</h1>
      </div>
      {loading ? (
        <Spinner size="lg" />
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12">
          <div className="text-5xl mb-4">🔔</div>
          <p className="text-gray-400">No notifications yet</p>
        </div>
      ) : (
        notifications.map(n => <NotifItem key={n._id} notif={n} />)
      )}
    </Layout>
  );
}
