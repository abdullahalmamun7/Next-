
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Home, Users, MessageCircle, Bell, User, LogOut, Menu, Clapperboard } from 'lucide-react';
import { useAuth } from './App';

const Navbar: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 h-14 bg-white border-b z-50 px-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-2 flex-1">
        <Link
          to="/"
          aria-label="Next Media Home"
          className="text-[#1877F2] font-extrabold text-3xl tracking-tighter hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-[#1877F2] focus-visible:ring-offset-2 rounded-md outline-none px-1"
        >
          next
        </Link>
        <div className="hidden md:flex items-center bg-[#f0f2f5] rounded-full px-3 py-1.5 w-64 focus-within:ring-2 focus-within:ring-[#1877F2] transition-shadow">
          <Search size={18} className="text-gray-500" />
          <input 
            type="text" 
            placeholder="Search Next Media" 
            aria-label="Search Next Media"
            className="bg-transparent border-none outline-none ml-2 text-sm w-full text-gray-800"
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 md:gap-4 flex-1 h-full">
        <Link
          to="/"
          aria-label="Home"
          title="Home"
          className={`p-2 md:px-6 hover:bg-gray-100 rounded-lg group transition-colors focus-visible:ring-2 focus-visible:ring-[#1877F2] focus-visible:ring-inset outline-none ${isActive('/') ? 'border-b-4 border-[#1877F2] rounded-none' : ''}`}
        >
          <Home className={isActive('/') ? "text-[#1877F2]" : "text-gray-500"} strokeWidth={2.5} />
        </Link>
        <Link
          to="/reels"
          aria-label="Reels"
          title="Reels"
          className={`p-2 md:px-6 hover:bg-gray-100 rounded-lg group transition-colors focus-visible:ring-2 focus-visible:ring-[#1877F2] focus-visible:ring-inset outline-none ${isActive('/reels') ? 'border-b-4 border-[#1877F2] rounded-none' : ''}`}
        >
          <Clapperboard className={isActive('/reels') ? "text-[#1877F2]" : "text-gray-500"} />
        </Link>
        <Link
          to="/friends"
          aria-label="Friends"
          title="Friends"
          className={`p-2 md:px-6 hover:bg-gray-100 rounded-lg group transition-colors focus-visible:ring-2 focus-visible:ring-[#1877F2] focus-visible:ring-inset outline-none ${isActive('/friends') ? 'border-b-4 border-[#1877F2] rounded-none' : ''}`}
        >
          <Users className={isActive('/friends') ? "text-[#1877F2]" : "text-gray-500"} />
        </Link>
        <Link
          to="/messages"
          aria-label="Messages"
          title="Messages"
          className={`p-2 md:px-6 hover:bg-gray-100 rounded-lg group relative transition-colors focus-visible:ring-2 focus-visible:ring-[#1877F2] focus-visible:ring-inset outline-none ${isActive('/messages') ? 'border-b-4 border-[#1877F2] rounded-none' : ''}`}
        >
          <MessageCircle className={isActive('/messages') ? "text-[#1877F2]" : "text-gray-500"} />
          <span className="absolute top-1 right-3 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">2</span>
        </Link>
      </div>

      <div className="flex items-center justify-end gap-3 flex-1">
        <div className="flex items-center border-[3px] border-[#a0c4ff] rounded-md overflow-hidden bg-white">
          <button
            aria-label="Notifications"
            title="Notifications"
            className="p-2 hover:bg-gray-100 text-gray-400 border-r border-[#a0c4ff] focus-visible:ring-2 focus-visible:ring-[#1877F2] focus-visible:ring-inset outline-none"
          >
            <Bell size={22} fill="currentColor" className="opacity-20" />
          </button>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            aria-label="Account Menu"
            title="Account Menu"
            className="p-2 hover:bg-gray-100 text-gray-400 focus-visible:ring-2 focus-visible:ring-[#1877F2] focus-visible:ring-inset outline-none"
          >
            <Menu size={22} />
          </button>
        </div>

        {showDropdown && (
          <div className="absolute top-14 right-4 w-64 bg-white rounded-xl shadow-2xl border p-2 animate-in fade-in zoom-in-95 duration-150">
            <Link to={`/profile/${currentUser?.username}`} className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg" onClick={() => setShowDropdown(false)}>
              <img src={currentUser?.avatar_url} className="w-10 h-10 rounded-full object-cover" alt="profile" />
              <div>
                <p className="font-bold text-sm text-gray-900">See Profile</p>
                <p className="text-xs text-gray-500">{currentUser?.display_name}</p>
              </div>
            </Link>
            <div className="h-px bg-gray-100 my-2" />
            <button 
              onClick={() => { logout(); setShowDropdown(false); navigate('/login'); }}
              className="flex items-center gap-3 w-full p-3 hover:bg-gray-100 rounded-lg text-left text-red-600"
            >
              <div className="bg-red-50 p-2 rounded-full"><LogOut size={20} /></div>
              <span className="font-bold text-sm">Log Out</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
