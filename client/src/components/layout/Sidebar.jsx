import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

const NavItem = ({ to, icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
        isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
      }`
    }
  >
    <span className="text-xl">{icon}</span>
    <span className="hidden lg:block">{label}</span>
  </NavLink>
);

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    api.get('/rooms').then(({ data }) => setRooms(data.rooms)).catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const langRooms = rooms.filter(r => r.type === 'language');
  const topicRooms = rooms.filter(r => r.type === 'topic');

  return (
    <aside className="w-16 lg:w-64 flex flex-col h-screen sticky top-0 border-r border-gray-800 px-2 lg:px-4 py-4 overflow-y-auto">
      {/* Logo */}
      <div className="mb-6 px-2 lg:px-0">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-saffron-500 via-white to-india-green rounded-full flex items-center justify-center text-gray-900 font-bold text-lg flex-shrink-0">
            भ
          </div>
          <div className="hidden lg:block">
            <div className="font-bold text-white text-lg leading-tight">BharatVaani</div>
            <div className="text-gray-500 text-xs">भारत वाणी</div>
          </div>
        </NavLink>
      </div>

      {/* Main nav */}
      <nav className="flex flex-col gap-1 mb-4">
        <NavItem to="/" icon="🏠" label="Home" />
        <NavItem to="/explore" icon="🧭" label="Explore" />
        {user && <NavItem to="/notifications" icon="🔔" label="Notifications" />}
        {user && <NavItem to={`/profile/${user.username}`} icon="👤" label="Profile" />}
      </nav>

      {user && (
        <>
          {/* Language Rooms */}
          <div className="mb-2">
            <p className="hidden lg:block text-xs text-gray-500 uppercase tracking-wide px-2 mb-2">Language Rooms</p>
            <div className="flex flex-col gap-0.5">
              {langRooms.map(room => (
                <NavLink
                  key={room.slug}
                  to={`/room/${room.slug}`}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-colors ${
                      isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                    }`
                  }
                >
                  <span className="text-base flex-shrink-0">{room.icon}</span>
                  <span className="hidden lg:block truncate">{room.nativeName}</span>
                </NavLink>
              ))}
            </div>
          </div>

          {/* Topic Rooms */}
          <div className="mb-4">
            <p className="hidden lg:block text-xs text-gray-500 uppercase tracking-wide px-2 mb-2">Topic Rooms</p>
            <div className="flex flex-col gap-0.5">
              {topicRooms.map(room => (
                <NavLink
                  key={room.slug}
                  to={`/room/${room.slug}`}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-colors ${
                      isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                    }`
                  }
                >
                  <span className="text-base flex-shrink-0">{room.icon}</span>
                  <span className="hidden lg:block truncate">{room.name}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </>
      )}

      {/* User section */}
      <div className="mt-auto">
        {user ? (
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-800 cursor-pointer group"
            onClick={handleLogout} title="Logout">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-saffron-500 to-orange-600 flex items-center justify-center text-white font-bold flex-shrink-0">
              {user.displayName?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="hidden lg:block flex-1 min-w-0">
              <div className="text-sm font-semibold text-white truncate">{user.displayName}</div>
              <div className="text-xs text-gray-500 truncate">@{user.username}</div>
            </div>
            <span className="hidden lg:block text-gray-500 group-hover:text-gray-300 text-sm">↩</span>
          </div>
        ) : (
          <NavLink to="/login" className="btn-primary w-full text-center block">
            Sign In
          </NavLink>
        )}
      </div>
    </aside>
  );
}
