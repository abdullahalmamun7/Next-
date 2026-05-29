
import React, { useState, useEffect } from 'react';
import { UserMinus, MessageSquare, Check, X, UserPlus, Search, Users } from 'lucide-react';
import { useAuth } from './App';
import { supabase } from './supabase';
import { useNavigate } from 'react-router-dom';

const Friends: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [discovery, setDiscovery] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFriendsData();
    const sub = supabase.channel('friendship_updates').on('postgres_changes', { event: '*', schema: 'public', table: 'friendships' }, () => fetchFriendsData()).subscribe();
    return () => { supabase.removeChannel(sub); };
  }, []);

  const fetchFriendsData = async () => {
    // 1. Pending requests
    const { data: reqs } = await supabase.from('friendships').select('*, profiles:sender_id(*)').eq('receiver_id', currentUser?.id).eq('status', 'pending');
    setRequests(reqs || []);

    // 2. Current friends
    const { data: frs } = await supabase.from('friendships')
      .select('*, sender:sender_id(*), receiver:receiver_id(*)')
      .eq('status', 'accepted')
      .or(`sender_id.eq.${currentUser?.id},receiver_id.eq.${currentUser?.id}`);
    
    const friendProfiles = frs?.map(f => f.sender_id === currentUser?.id ? f.receiver : f.sender) || [];
    setFriends(friendProfiles);

    // 3. User Discovery (Real users not yet friends)
    const friendIds = friendProfiles.map(f => f.id).concat([currentUser?.id || '']);
    const { data: disc } = await supabase.from('profiles').select('*').not('id', 'in', `(${friendIds.join(',')})`).limit(10);
    setDiscovery(disc || []);

    setLoading(false);
  };

  const handleStatus = async (id: string, status: 'accepted' | 'delete') => {
    if (status === 'accepted') await supabase.from('friendships').update({ status }).eq('id', id);
    else await supabase.from('friendships').delete().eq('id', id);
    fetchFriendsData();
  };

  const sendRequest = async (targetId: string) => {
    await supabase.from('friendships').insert([{ sender_id: currentUser?.id, receiver_id: targetId }]);
    fetchFriendsData();
  };

  return (
    <div className="max-w-[1000px] mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black text-gray-900">Friends Center</h1>
        <div className="bg-[#f0f2f5] px-4 py-2 rounded-full flex items-center gap-2 text-gray-600 font-bold border border-gray-200">
          <Users size={20} /> {friends.length} Friends
        </div>
      </div>

      {requests.length > 0 && (
        <section className="mb-12 animate-in fade-in duration-500">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-900">Friend Requests <span className="bg-red-500 text-white text-[11px] px-2 py-0.5 rounded-full">{requests.length}</span></h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {requests.map(r => (
              <div key={r.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 flex flex-col items-center transition-all hover:shadow-md">
                <img src={r.profiles.avatar_url} className="w-24 h-24 rounded-full object-cover shadow-lg border-2 border-white mb-4" />
                <p className="font-bold text-gray-900 text-lg mb-4">{r.profiles.display_name}</p>
                <div className="flex gap-2 w-full">
                  <button
                    onClick={() => handleStatus(r.id, 'accepted')}
                    className="flex-1 bg-[#1877F2] text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm hover:bg-[#166fe5] transition-all"


                  >
                    <Check size={18}/> Accept
                  </button>
                  <button
                    onClick={() => handleStatus(r.id, 'delete')}
                    className="bg-gray-100 text-gray-700 px-4 rounded-xl font-bold hover:bg-gray-200 transition-all"


                  >
                    <X size={18}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {discovery.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-bold mb-6 text-gray-900">Discover People</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {discovery.map(p => (
              <div key={p.id} className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col items-center text-center transition-all hover:shadow-md">
                <img src={p.avatar_url} onClick={() => navigate(`/profile/${p.username}`)} className="w-20 h-20 rounded-full object-cover shadow-md mb-3 cursor-pointer border-2 border-white" />
                <p className="font-bold text-gray-900 truncate w-full">{p.display_name}</p>
                <p className="text-xs text-gray-500 mb-4 font-medium italic">@{p.username}</p>
                <button onClick={() => sendRequest(p.id)} className="w-full bg-[#f0f2f5] text-gray-800 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-all"><UserPlus size={16}/> Add Friend</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xl font-bold mb-6 text-gray-900">Your Friend List</h2>
        {loading ? (
          <div className="text-[#1877F2] font-bold p-10 flex flex-col items-center gap-3 animate-pulse">
            <div className="w-6 h-6 border-2 border-[#1877F2] border-t-transparent rounded-full animate-spin"></div>
            Searching Friends...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {friends.length === 0 ? (
              <div className="text-gray-400 font-bold col-span-2 text-center py-24 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center gap-3">
                 <Search size={40} className="opacity-10" />
                 <p>You haven't added any friends yet.</p>
                 <p className="text-sm font-medium">Use the discovery section above to find real people!</p>
              </div>
            ) : friends.map(f => (
              <div key={f.id} className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/profile/${f.username}`)}>
                  <img src={f.avatar_url} className="w-16 h-16 rounded-full border shadow-sm object-cover" />
                  <div>
                    <p className="font-bold text-gray-900 text-lg group-hover:text-[#1877F2] transition-colors">{f.display_name}</p>
                    <p className="text-sm text-gray-500 font-bold">Connected Friend</p>
                  </div>
                </div>
                <div className="flex gap-2">
                   <button
                    onClick={() => navigate('/messages')}
                    className="bg-[#f0f2f5] p-3 rounded-full hover:bg-[#1877F2] hover:text-white transition-all text-[#1877F2]"

                    title="Message"
                  >
                    <MessageSquare size={22}/>
                  </button>
                   <button
                    onClick={() => handleStatus(f.id, 'delete')}
                    className="bg-[#f0f2f5] p-3 rounded-full hover:bg-red-50 hover:text-red-600 transition-all text-gray-400"

                    title="Unfriend"
                  >
                    <UserMinus size={22}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Friends;
