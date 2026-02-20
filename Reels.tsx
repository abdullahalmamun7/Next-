
import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, Link as LinkIcon, ThumbsUp, MessageSquare, Share2, Music, UserPlus, Send, Video, Trash2 } from 'lucide-react';
import { useAuth } from '../App';
import { supabase } from '../lib/supabase';
import { Reel } from '../types';

const Reels: React.FC = () => {
  const { currentUser } = useAuth();
  const [reels, setReels] = useState<Reel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [ytLink, setYtLink] = useState('');
  const [caption, setCaption] = useState('');
  const [localFile, setLocalFile] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchReels();
    const sub = supabase.channel('reels_rt').on('postgres_changes', { event: '*', schema: 'public', table: 'reels' }, fetchReels).subscribe();
    return () => { supabase.removeChannel(sub); };
  }, []);

  const fetchReels = async () => {
    const { data } = await supabase
      .from('reels')
      .select('*, profiles:user_id(*), likes:reel_likes(user_id), comments:reel_comments(*)')
      .order('created_at', { ascending: false });
    if (data) setReels(data as any);
    setLoading(false);
  };

  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLocalFile(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCreateReel = async () => {
    if (!caption.trim() && !ytLink && !localFile) return;
    setIsUploading(true);

    let payload: any = {
      user_id: currentUser?.id,
      caption,
      source_type: 'local',
      video_url: localFile || ''
    };

    const ytId = getYoutubeId(ytLink);
    if (ytId) {
      payload.source_type = 'youtube';
      payload.youtube_id = ytId;
      payload.video_url = `https://www.youtube.com/embed/${ytId}`;
    }

    const { error } = await supabase.from('reels').insert([payload]);
    setIsUploading(false);
    if (!error) {
      setIsUploadModalOpen(false);
      setYtLink('');
      setCaption('');
      setLocalFile(null);
      fetchReels();
    }
  };

  const deleteReel = async (id: string) => {
    if (!confirm('Delete this reel?')) return;
    await supabase.from('reels').delete().eq('id', id);
    fetchReels();
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-[#1877F2] font-black">Loading Reels...</div>;

  return (
    <div className="h-[calc(100vh-56px)] overflow-y-scroll snap-y snap-mandatory bg-black">
      {/* Upload Button */}
      <button 
        onClick={() => setIsUploadModalOpen(true)}
        className="fixed top-20 right-4 z-50 bg-white p-3 rounded-full shadow-2xl hover:scale-110 transition-transform"
      >
        <Plus size={24} className="text-[#1877F2]" />
      </button>

      {reels.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-white/50 px-10 text-center">
          <Video size={80} strokeWidth={1} className="mb-4 opacity-20" />
          <p className="text-xl font-bold">No Reels Yet</p>
          <p className="text-sm">Be the first to share a moment on Next Media!</p>
        </div>
      ) : reels.map(reel => (
        <ReelItem key={reel.id} reel={reel} onDelete={() => deleteReel(reel.id)} />
      ))}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="font-black text-xl">Create Reel</h2>
              <button onClick={() => setIsUploadModalOpen(false)} className="p-1 hover:bg-gray-100 rounded-full"><X /></button>
            </div>
            <div className="p-4 space-y-4">
              <textarea 
                placeholder="Write a caption..." 
                value={caption}
                onChange={e => setCaption(e.target.value)}
                className="w-full p-3 bg-gray-50 rounded-xl outline-none border focus:border-blue-300 min-h-[100px]"
              />
              
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Paste YouTube Link (Shorts supported)" 
                  value={ytLink}
                  onChange={e => setYtLink(e.target.value)}
                  className="flex-1 p-3 bg-gray-50 rounded-xl outline-none border focus:border-blue-300 text-sm"
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-gray-100 p-3 rounded-xl hover:bg-gray-200 transition-colors"
                >
                  <Video size={20} className="text-gray-600" />
                </button>
              </div>

              <input type="file" ref={fileInputRef} hidden accept="video/*" onChange={handleFileUpload} />

              {localFile && (
                <div className="p-2 bg-blue-50 text-[#1877F2] rounded-lg text-xs font-bold flex items-center justify-between">
                  <span>Video Selected Ready to Upload</span>
                  <button onClick={() => setLocalFile(null)}><X size={14}/></button>
                </div>
              )}

              <button 
                onClick={handleCreateReel}
                disabled={isUploading}
                className="w-full bg-[#1877F2] text-white py-3 rounded-xl font-bold hover:brightness-110 disabled:opacity-50"
              >
                {isUploading ? 'Publishing...' : 'Share Reel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ReelItem: React.FC<{ reel: Reel, onDelete: () => void }> = ({ reel, onDelete }) => {
  const { currentUser } = useAuth();
  const [isLiked, setIsLiked] = useState(reel.likes?.some(l => l.user_id === currentUser?.id));
  const [likesCount, setLikesCount] = useState(reel.likes?.length || 0);
  const [showComments, setShowComments] = useState(false);
  const [isYtDead, setIsYtDead] = useState(false);

  const handleLike = async () => {
    if (isLiked) {
      setLikesCount(prev => prev - 1);
      setIsLiked(false);
      await supabase.from('reel_likes').delete().match({ reel_id: reel.id, user_id: currentUser?.id });
    } else {
      setLikesCount(prev => prev + 1);
      setIsLiked(true);
      await supabase.from('reel_likes').insert([{ reel_id: reel.id, user_id: currentUser?.id }]);
    }
  };

  // Logic: "if main video have removes from YouTube then it will automatically delete From feed"
  // Note: True automatic deletion requires a worker. Here we handle it if the iframe fails to load.
  const handleIframeError = () => {
    setIsYtDead(true);
    // Silent delete from DB
    supabase.from('reels').delete().eq('id', reel.id);
  };

  if (isYtDead) return null;

  return (
    <div className="h-full w-full snap-start relative flex items-center justify-center group">
      {/* Background/Video Layer */}
      <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
        {reel.source_type === 'youtube' ? (
          <iframe 
            src={`${reel.video_url}?autoplay=0&controls=0&modestbranding=1&loop=1&playlist=${reel.youtube_id}`}
            className="w-full h-full md:w-[450px] aspect-[9/16]"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            onError={handleIframeError}
          />
        ) : (
          <video 
            src={reel.video_url} 
            loop 
            autoPlay 
            muted 
            className="w-full h-full md:w-[450px] object-cover"
          />
        )}
      </div>

      {/* Overlay UI */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end p-4 bg-gradient-to-t from-black/60 to-transparent">
        <div className="flex items-end justify-between">
          <div className="space-y-4 max-w-[80%]">
            <div className="flex items-center gap-3">
              <img src={reel.profiles.avatar_url} className="w-10 h-10 rounded-full border-2 border-white shadow-lg" />
              <div className="flex flex-col">
                <span className="text-white font-bold text-sm drop-shadow-md">@{reel.profiles.username}</span>
                <button className="flex items-center gap-1 text-[10px] text-white/80 bg-white/20 px-2 py-0.5 rounded-full border border-white/30 backdrop-blur-sm">
                   <UserPlus size={10} /> Follow
                </button>
              </div>
            </div>
            <p className="text-white text-sm drop-shadow-md leading-snug">{reel.caption}</p>
            <div className="flex items-center gap-2 text-white/70 text-xs">
              <Music size={14} className="animate-spin duration-[4s]" />
              <span className="truncate">Original audio • {reel.profiles.display_name}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-6 mb-10">
            <div className="flex flex-col items-center gap-1 group">
              <button 
                onClick={handleLike}
                className={`p-3 rounded-full backdrop-blur-md transition-all ${isLiked ? 'bg-[#1877F2] text-white' : 'bg-black/40 text-white hover:bg-black/60'}`}
              >
                <ThumbsUp size={24} fill={isLiked ? "currentColor" : "none"} />
              </button>
              <span className="text-white text-xs font-bold">{likesCount}</span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button 
                onClick={() => setShowComments(!showComments)}
                className="p-3 bg-black/40 rounded-full text-white backdrop-blur-md hover:bg-black/60 transition-all"
              >
                <MessageSquare size={24} />
              </button>
              <span className="text-white text-xs font-bold">{reel.comments?.length || 0}</span>
            </div>

            <button className="p-3 bg-black/40 rounded-full text-white backdrop-blur-md hover:bg-black/60 transition-all">
              <Share2 size={24} />
            </button>

            {reel.user_id === currentUser?.id && (
              <button 
                onClick={onDelete}
                className="p-3 bg-red-500/40 rounded-full text-white backdrop-blur-md hover:bg-red-500/60 transition-all"
              >
                <Trash2 size={24} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Comment Drawer (Simplified) */}
      {showComments && (
        <div className="absolute inset-0 z-50 bg-black/90 flex flex-col animate-in slide-in-from-bottom duration-300">
           <div className="p-4 border-b border-white/10 flex justify-between items-center">
             <h3 className="text-white font-bold">Comments</h3>
             <button onClick={() => setShowComments(false)} className="text-white"><X/></button>
           </div>
           <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {reel.comments?.length === 0 ? (
                <p className="text-white/40 text-center mt-10">No comments yet.</p>
              ) : reel.comments?.map((c: any) => (
                <div key={c.id} className="flex gap-2 text-white">
                   <div className="w-8 h-8 bg-gray-600 rounded-full flex-shrink-0" />
                   <div className="bg-white/10 rounded-xl px-3 py-1.5 flex-1">
                      <p className="text-[14px]">{c.content}</p>
                   </div>
                </div>
              ))}
           </div>
           <div className="p-4 bg-black border-t border-white/10 flex gap-2">
             <input placeholder="Add a comment..." className="flex-1 bg-white/10 rounded-full px-4 py-2 text-white outline-none" />
             <button className="text-[#1877F2] font-bold"><Send/></button>
           </div>
        </div>
      )}
    </div>
  );
};

export default Reels;
