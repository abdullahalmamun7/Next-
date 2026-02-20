
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Camera, Edit2, Plus, Save, X, MessageCircle, UserPlus, Check, Trash2, ThumbsUp, MessageSquare } from 'lucide-react';
import { useAuth } from '../App';
import { supabase } from '../lib/supabase';

const Profile: React.FC = () => {
  const { username } = useParams();
  const { currentUser, setCurrentUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ display_name: '', bio: '', avatar_url: '' });
  const [friendStatus, setFriendStatus] = useState<'none' | 'pending' | 'accepted'>('none');
  const [loading, setLoading] = useState(true);

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').eq('username', username).single();
    if (data) {
      setProfile(data);
      setEditData({ display_name: data.display_name, bio: data.bio, avatar_url: data.avatar_url });
      fetchUserPosts(data.id);
      checkFriendStatus(data.id);
    } else {
      setLoading(false);
    }
  };

  const fetchUserPosts = async (userId: string) => {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles:user_id(*), comments(*, profiles:user_id(*)), likes(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (data) setUserPosts(data);
    setLoading(false);
  };

  const checkFriendStatus = async (targetId: string) => {
    if (isOwnProfile) return;
    const { data } = await supabase.from('friendships')
      .select('*')
      .or(`and(sender_id.eq.${currentUser?.id},receiver_id.eq.${targetId}),and(sender_id.eq.${targetId},receiver_id.eq.${currentUser?.id})`)
      .single();
    if (data) setFriendStatus(data.status);
    else setFriendStatus('none');
  };

  const handleSendRequest = async () => {
    if (friendStatus !== 'none') return;
    await supabase.from('friendships').insert([{ sender_id: currentUser?.id, receiver_id: profile.id }]);
    setFriendStatus('pending');
  };

  const handleUpdate = async () => {
    const { data, error } = await supabase.from('profiles').update(editData).eq('id', currentUser?.id).select().single();
    if (!error) { setProfile(data); setCurrentUser(data); setIsEditing(false); }
  };

  const deletePost = async (id: string) => {
    if (!confirm('Delete this post?')) return;
    setUserPosts(prev => prev.filter(p => p.id !== id));
    await supabase.from('posts').delete().eq('id', id);
  };

  if (loading) return <div className="flex flex-col items-center justify-center p-40 gap-4"><div className="w-10 h-10 border-4 border-[#1877F2] border-t-transparent rounded-full animate-spin"></div><p className="font-bold text-gray-500">Loading profile data...</p></div>;
  if (!profile) return <div className="p-20 text-center text-gray-500 font-bold">Profile not found.</div>;

  return (
    <div className="bg-white -mt-4 min-h-screen">
      <div className="max-w-[1100px] mx-auto">
        <div className="relative h-[200px] md:h-[350px] bg-gradient-to-b from-[#1877F2] to-[#8eb8f1] rounded-b-xl overflow-hidden shadow-sm">
          <button className="absolute bottom-4 right-4 bg-white/90 hover:bg-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg text-gray-800 transition-all"><Camera size={18} /> Edit Cover</button>
          
          <div className="absolute -bottom-10 left-4 md:left-10 flex flex-col md:flex-row items-center md:items-end gap-6 w-full">
            <div className="relative group">
              <img src={isEditing ? editData.avatar_url : profile.avatar_url} className="w-36 h-36 md:w-44 md:h-44 rounded-full border-4 border-white shadow-2xl object-cover bg-white" />
              {isOwnProfile && (
                <button onClick={() => { const u = prompt('Enter Avatar URL:'); if(u) setEditData({...editData, avatar_url: u}) }} className="absolute bottom-2 right-2 bg-gray-100 p-2.5 rounded-full border-2 border-white shadow-md hover:bg-gray-200 transition-colors"><Camera size={18} className="text-gray-600" /></button>
              )}
            </div>
            <div className="flex-1 text-center md:text-left md:pb-12">
              {isEditing ? (
                <div className="flex flex-col gap-2 mt-2">
                  <input value={editData.display_name} onChange={e => setEditData({...editData, display_name: e.target.value})} className="text-3xl font-black border rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-blue-300 text-gray-900" />
                </div>
              ) : (
                <h1 className="text-4xl font-black text-gray-900 drop-shadow-md">{profile.display_name}</h1>
              )}
              <p className="text-gray-700 font-bold bg-white/30 backdrop-blur-sm inline-block px-2 rounded-md mt-1">@{profile.username}</p>
            </div>
            <div className="flex gap-2 md:pb-12 mr-10">
              {isOwnProfile ? (
                isEditing ? (
                  <>
                    <button onClick={handleUpdate} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-md hover:bg-green-700 transition-all"><Save size={18}/> Save</button>
                    <button onClick={() => setIsEditing(false)} className="bg-gray-100 text-gray-800 px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-md hover:bg-gray-200 transition-all"><X size={18}/> Cancel</button>
                  </>
                ) : (
                  <button onClick={() => setIsEditing(true)} className="bg-gray-100 text-gray-800 px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-md hover:bg-gray-200 transition-all"><Edit2 size={18}/> Edit Profile</button>
                )
              ) : (
                <>
                  <button onClick={handleSendRequest} className={`${friendStatus === 'accepted' ? 'bg-gray-100 text-gray-800' : 'bg-[#1877F2] text-white'} px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-md hover:brightness-110 transition-all`}>
                    {friendStatus === 'none' ? <><UserPlus size={18}/> Add Friend</> : <><Check size={18}/> {friendStatus.toUpperCase()}</>}
                  </button>
                  <button onClick={() => navigate('/messages')} className="bg-gray-100 text-gray-800 px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-md hover:bg-gray-200 transition-all"><MessageCircle size={18}/> Message</button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Profile Details & Posts */}
        <div className="mt-20 px-4 md:px-10 flex flex-col md:flex-row gap-6 p-8 bg-[#f0f2f5] rounded-t-3xl">
          <div className="w-full md:w-[350px] flex flex-col gap-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-black mb-4 text-gray-900">Intro</h2>
              {isEditing ? (
                <textarea value={editData.bio} onChange={e => setEditData({...editData, bio: e.target.value})} className="w-full border rounded-lg p-2 text-center italic text-gray-800 focus:ring-2 focus:ring-blue-200 outline-none" rows={3}/>
              ) : (
                <p className="text-center italic font-medium text-gray-700">"{profile.bio}"</p>
              )}
              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-3 text-gray-600 font-medium"><Plus className="text-gray-400" size={20} /> Member since {new Date(profile.created_at).getFullYear()}</div>
                <div className="flex items-center gap-3 text-gray-600 font-medium"><ThumbsUp className="text-gray-400" size={20} /> Active Next Media User</div>
              </div>
              <button onClick={() => setIsEditing(true)} className="w-full bg-[#f0f2f5] hover:bg-gray-200 py-2.5 rounded-xl font-bold mt-6 text-gray-800 transition-colors">Edit Bio</button>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            <h2 className="text-2xl font-black text-gray-900 mb-2">Recent Posts</h2>
            {userPosts.length === 0 ? (
              <div className="bg-white p-20 rounded-2xl text-center border-2 border-dashed border-gray-200 text-gray-400 font-bold flex flex-col items-center gap-4">
                <Plus size={48} className="opacity-20" />
                <p>No posts published by {profile.display_name} yet.</p>
              </div>
            ) : userPosts.map(post => (
              <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 flex justify-between items-center">
                  <div className="flex gap-3">
                    <img src={profile.avatar_url} className="w-10 h-10 rounded-full object-cover shadow-sm border" />
                    <div>
                      <p className="font-bold text-gray-900">{profile.display_name}</p>
                      <p className="text-xs text-gray-500">{new Date(post.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  {isOwnProfile && <button onClick={() => deletePost(post.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-full"><Trash2 size={18} /></button>}
                </div>
                {post.content && <p className="px-4 pb-3 text-gray-800 leading-relaxed">{post.content}</p>}
                {post.media_url && (
                  <div className="bg-black">
                    {post.media_type === 'image' ? <img src={post.media_url} className="w-full max-h-[500px] object-contain" /> : <video src={post.media_url} controls className="w-full max-h-[500px]" />}
                  </div>
                )}
                <div className="px-4 py-2 border-t flex justify-between items-center bg-gray-50">
                   <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-gray-600 font-bold text-sm"><ThumbsUp size={16} /> {post.likes?.length || 0}</div>
                      <div className="flex items-center gap-1.5 text-gray-600 font-bold text-sm"><MessageSquare size={16} /> {post.comments?.length || 0}</div>
                   </div>
                   <button onClick={() => navigate('/')} className="text-[#1877F2] font-bold text-sm hover:underline">View in Feed</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
