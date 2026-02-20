
import React, { useState } from 'react';
import { User, Lock, Bell, Shield, Globe, HelpCircle } from 'lucide-react';
import { useAuth } from '../App';

const Settings: React.FC = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('account');

  const settingsTabs = [
    { id: 'account', icon: <User size={20} />, label: 'Account' },
    { id: 'security', icon: <Lock size={20} />, label: 'Security & Login' },
    { id: 'privacy', icon: <Shield size={20} />, label: 'Privacy' },
    { id: 'notifications', icon: <Bell size={20} />, label: 'Notifications' },
    { id: 'language', icon: <Globe size={20} />, label: 'Language' },
    { id: 'help', icon: <HelpCircle size={20} />, label: 'Help & Support' },
  ];

  return (
    <div className="max-w-[1000px] mx-auto bg-white rounded-xl shadow-md flex h-[calc(100vh-100px)] overflow-hidden border">
      <div className="w-80 border-r bg-gray-50 flex flex-col p-4">
        <h1 className="text-2xl font-bold mb-6 px-2">Settings</h1>
        <div className="flex flex-col gap-1">
          {settingsTabs.map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 p-3 rounded-lg font-semibold transition-colors ${activeTab === tab.id ? 'bg-[#e7f3ff] text-[#1877F2]' : 'text-gray-600 hover:bg-gray-200'}`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'account' && (
          <div className="flex flex-col gap-8">
            <h2 className="text-xl font-bold">Account Settings</h2>
            
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">Display Name</p>
                  <p className="text-gray-500 text-sm">{currentUser?.display_name}</p>
                </div>
                <button className="text-[#1877F2] font-semibold">Edit</button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">Username</p>
                  <p className="text-gray-500 text-sm">@{currentUser?.username}</p>
                </div>
                <button className="text-gray-400 font-semibold" disabled>Locked</button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">Backup PIN</p>
                  <p className="text-gray-500 text-sm">Used for account recovery</p>
                </div>
                <button className="text-[#1877F2] font-semibold">Change PIN</button>
              </div>

              <div className="flex flex-col gap-4 border-t pt-6">
                <h3 className="font-bold text-red-500">Danger Zone</h3>
                <button className="bg-red-50 text-red-600 border border-red-200 py-3 rounded-lg font-bold hover:bg-red-100 transition-colors">
                  Deactivate Account
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab !== 'account' && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Lock size={60} strokeWidth={1} />
            <p className="mt-4 text-lg">Detailed settings for {activeTab} coming soon.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
