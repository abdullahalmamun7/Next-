
import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Bookmark, Flag, Calendar, Settings, ChevronDown, UserCircle } from 'lucide-react';
import { useAuth } from './App';

const SidebarItem: React.FC<{ icon: React.ReactNode, label: string, to: string }> = ({ icon, label, to }) => (
  <Link to={to} className="flex items-center gap-3 p-3 hover:bg-gray-200 rounded-lg transition-colors">
    <div className="text-[#1877F2]">{icon}</div>
    <span className="font-medium text-sm text-gray-700">{label}</span>
  </Link>
);

const Sidebar: React.FC = () => {
  const { currentUser } = useAuth();

  return (
    <aside className="hidden lg:flex flex-col w-[360px] h-[calc(100vh-56px)] sticky top-14 p-2 overflow-y-auto scrollbar-hide">
      <SidebarItem 
        icon={<img src={currentUser?.avatar_url} className="w-8 h-8 rounded-full" alt="me" />} 
        label={currentUser?.display_name || 'Profile'} 
        to={`/profile/${currentUser?.username}`}
      />
      <SidebarItem icon={<Users size={24} />} label="Friends" to="/friends" />
      <SidebarItem icon={<UserCircle size={24} />} label="Groups" to="/" />
      <SidebarItem icon={<Flag size={24} />} label="Pages" to="/" />
      <SidebarItem icon={<Bookmark size={24} />} label="Saved" to="/" />
      <SidebarItem icon={<Calendar size={24} />} label="Events" to="/" />
      <SidebarItem icon={<Settings size={24} />} label="Settings" to="/settings" />
      
      <button aria-label="See more" title="See more" className="flex items-center gap-3 p-3 hover:bg-gray-200 rounded-lg transition-colors">
        <div className="bg-gray-200 p-1.5 rounded-full"><ChevronDown size={18} /></div>
        <span className="font-medium text-sm">See more</span>
      </button>

      <div className="mt-auto p-4 text-[13px] text-gray-500">
        <p>Privacy · Terms · Advertising · Cookies · Meta © 2024</p>
      </div>
    </aside>
  );
};

export default Sidebar;
