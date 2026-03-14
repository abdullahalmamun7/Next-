
import React, { useState, useEffect, useRef } from 'react';
import { Image, Video, ThumbsUp, MessageSquare, Share2, Send, Plus, Trash2, X, Eye, CheckCircle, Clapperboard } from 'lucide-react';
import { useAuth } from '../App';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';

const Feed: React.FC = () => {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [reels, setReels] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'image' | 'video' | 'text'>('text');
  const [loading, setLoading] = useState(true);
  const [activeStory, setActiveStory] = useState<any>(null);
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const storyInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [newPostContent]);

  useEffect(() => {
    fetchEverything();

    const sub = supabase
      .channel('feed_complex')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, fetchEverything)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stories' }, fetchEverything)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reels' }, fetchEverything)
      .subscribe();

    return () => { supabase.removeChannel(sub); };
  }, []);

  const fetchEverything = async () => {
    const { data: postsData } = await supabase
      .from('posts')
      .select('*, profiles:user_id(*), comments(*, profiles:user_id(*)), likes(*)')
      .order('created_at', { ascending: false });
    
    const { data: reelsData } = await supabase
      .from('reels')
      .select('*, profiles:user_id(*), likes:reel_likes(*)')
      .limit(5)
      .order('created_at', { ascending: false });

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: storiesData } = await supabase
      .from('stories')
      .select('*, profiles:user_id(*), story_views(*, profiles:viewer_id(*))')
      .gt('created_at', twentyFourHoursAgo)
      .order('created_at', { ascending: false });

    if (postsData) setPosts(postsData);
    if (reelsData) setReels(reelsData);
    if (storiesData) setStories(storiesData);
    setLoading(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, isStory = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadstart = () => { setIsUploading(true); setUploadProgress(0); };
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const type = file.type.startsWith('video') ? 'video' : 'image';
        if (isStory) {
          await supabase.from('stories').insert([{ user_id: currentUser!.id, media_url: base64, media_type: type }]);
          setIsUploading(false);
          setUploadSuccess(true);
          setTimeout(() => setUploadSuccess(false), 3000);
        } else {
          setSelectedFile(base64);
          setFileType(type);
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim() && !selectedFile) return;
    setIsUploading(true);
    const { error } = await supabase.from('posts').insert([{
      user_id: currentUser!.id,
      content: newPostContent,
      media_url: selectedFile,
      media_type: selectedFile ? fileType : 'text'
    }]);
    if (!error) {
      setNewPostContent('');
      setSelectedFile(null);
      setIsUploading(false);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } else {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-[600px] mx-auto w-full flex flex-col gap-4 pb-10">
      {/* Stories Section */}
      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide py-2 px-1">
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') storyInputRef.current?.click(); }}
          aria-label="Create a story"
          className="relative flex-shrink-0 w-24 h-40 rounded-xl overflow-hidden cursor-pointer border bg-white shadow-sm flex items-center justify-center group focus-within:ring-2 focus-within:ring-[#1877F2] outline-none"
          onClick={() => storyInputRef.current?.click()}
        >
          <div className="bg-[#1877F2] p-1 rounded-full border-2 border-white shadow-lg group-hover:scale-110 transition-transform"><Plus size={20} className="text-white" /></div>
          <input type="file" ref={storyInputRef} hidden onChange={(e) => handleFileSelect(e, true)} accept="image/*,video/*" />
        </div>
        {stories.map(story => (
          <div
            key={story.id}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveStory(story); }}
            aria-label={`View story from ${story.profiles.display_name}`}
            className="relative flex-shrink-0 w-24 h-40 rounded-xl overflow-hidden border bg-black shadow-sm group cursor-pointer focus-within:ring-2 focus-within:ring-[#1877F2] outline-none"
            onClick={() => setActiveStory(story)}
          >
            {story.media_type === 'image' ? <img src={story.media_url} className="w-full h-full object-cover" alt="story" /> : <video src={story.media_url} className="w-full h-full object-cover" />}
            <div className="absolute top-2 left-2 border-2 border-[#1877F2] rounded-full p-0.5 bg-white shadow-md"><img src={story.profiles.avatar_url} className="w-6 h-6 rounded-full object-cover" alt={story.profiles.display_name} /></div>
          </div>
        ))}
      </div>

      {/* Upload Feedback Overlay */}
      {(isUploading || uploadSuccess) && (
        <div className="bg-white border rounded-xl p-3 shadow-md mb-2 animate-in slide-in-from-top-4 duration-300">
          {isUploading ? <div className="text-center font-bold text-gray-500 text-sm">Uploading content...</div> : <div className="flex items-center gap-2 text-green-600 font-bold justify-center py-1"><CheckCircle size={20} /> Successful!</div>}
        </div>
      )}

      {/* Create Post Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4">
          <div className="flex gap-2 mb-4 items-center">
            <textarea
              ref={textareaRef}
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              placeholder={`What's on your mind, ${currentUser?.display_name}?`}
              className="flex-1 bg-[#f0f2f5] rounded-xl px-5 py-3 outline-none resize-none text-[15px] text-gray-800 placeholder-gray-400 font-medium min-h-[44px] max-h-[300px]"
              rows={1}
            />
          </div>
          {selectedFile && <div className="relative mb-4 bg-black rounded-lg overflow-hidden max-h-48 flex justify-center border">{fileType === 'image' ? <img src={selectedFile} className="h-full object-contain" alt="selected" /> : <video src={selectedFile} className="h-full" />}<button onClick={() => setSelectedFile(null)} className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full" aria-label="Remove media" title="Remove media"><X size={14} /></button></div>}
        </div>
        <div className="flex justify-between items-center border-t px-4 py-2 bg-white">
          <div className="flex gap-1">
            <input type="file" ref={fileInputRef} hidden onChange={(e) => handleFileSelect(e)} accept="image/*,video/*" />
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 rounded-lg text-green-500 transition-colors" aria-label="Upload photo or video" title="Upload photo or video"><Image size={24} /><span className="font-bold text-gray-700 text-sm">Photo/Video</span></button>
          </div>
          <button onClick={handleCreatePost} disabled={(!newPostContent.trim() && !selectedFile) || isUploading} className="bg-[#1877F2] text-white px-8 py-1.5 rounded-lg font-bold disabled:opacity-50 transition-all shadow-sm">
            {isUploading ? 'Posting...' : 'Post'}
          </button>
        </div>
      </div>

      {/* Quick Reels Ribbon */}
      {reels.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="font-black flex items-center gap-2 text-gray-900"><Clapperboard size={20} className="text-[#1877F2]" /> Next Reels</h3>
            <Link to="/reels" className="text-[#1877F2] text-xs font-bold hover:underline">View All</Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {reels.map(reel => (
              <Link to="/reels" key={reel.id} className="relative flex-shrink-0 w-32 h-56 rounded-xl overflow-hidden bg-black border shadow-sm">
                {reel.source_type === 'youtube' ? (
                   <img src={`https://img.youtube.com/vi/${reel.youtube_id}/mqdefault.jpg`} className="w-full h-full object-cover" />
                ) : (
                   <video src={reel.video_url} className="w-full h-full object-cover" />
                )}
                <div className="absolute bottom-2 left-2 flex items-center gap-1">
                   <ThumbsUp size={12} className="text-white drop-shadow-md" />
                   <span className="text-white text-[10px] font-bold drop-shadow-md">{reel.likes?.length || 0}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Combined Feed items */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 gap-4"><div className="w-8 h-8 border-4 border-[#1877F2] border-t-transparent rounded-full animate-spin"></div><p className="font-bold text-gray-500">Fast Loading...</p></div>
      ) : posts.map(post => (
        <PostCard key={post.id} post={post} onUpdate={fetchEverything} onDelete={async () => { await supabase.from('posts').delete().eq('id', post.id); fetchEverything(); }} />
      ))}
    </div>
  );
};

const PostCard: React.FC<{ post: any, onUpdate: () => void, onDelete: () => void }> = ({ post, onUpdate, onDelete }) => {
  const { currentUser } = useAuth();
  const [comment, setComment] = useState('');
  const [showComments, setShowComments] = useState(false);
  const isLiked = post.likes?.some((l: any) => l.user_id === currentUser?.id);

  const handleLike = async () => {
    if (isLiked) await supabase.from('likes').delete().match({ post_id: post.id, user_id: currentUser?.id });
    else await supabase.from('likes').insert([{ post_id: post.id, user_id: currentUser?.id }]);
    onUpdate();
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    await supabase.from('comments').insert([{ post_id: post.id, user_id: currentUser?.id, content: comment }]);
    setComment('');
    onUpdate();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all">
      <div className="p-4 flex justify-between items-center">
        <div className="flex gap-3">
          <img src={post.profiles.avatar_url} className="w-10 h-10 rounded-full border shadow-sm object-cover" alt={post.profiles.display_name} />
          <div><p className="font-bold text-[15px] text-gray-900 leading-tight">{post.profiles.display_name}</p><p className="text-[12px] text-gray-500 font-medium">{new Date(post.created_at).toLocaleString()}</p></div>
        </div>
        {post.user_id === currentUser?.id && (
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this post?')) {
                onDelete();
              }
            }}
            className="p-2 text-red-400 hover:bg-red-50 rounded-full transition-colors"
            aria-label="Delete post"
            title="Delete post"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
      <p className="px-4 pb-3 text-[15px] text-gray-800 leading-relaxed font-medium">{post.content}</p>
      {post.media_url && (
        <div className="bg-black flex items-center justify-center">
          {post.media_type === 'image' ? <img src={post.media_url} className="w-full max-h-[600px] object-contain" alt="post media" /> : <video src={post.media_url} controls className="w-full max-h-[600px]" />}
        </div>
      )}
      <div className="px-4 py-1">
        <div className="flex justify-between text-[13px] text-gray-500 py-2 font-bold">
          <div className="flex items-center gap-1.5"><ThumbsUp size={12} className="text-white bg-[#1877F2] p-0.5 rounded-full" /> {post.likes?.length || 0} Likes</div>
          <button onClick={() => setShowComments(!showComments)} className="hover:underline">{post.comments?.length || 0} comments</button>
        </div>
        <div className="flex border-t border-gray-100 py-1 gap-1">
          <button onClick={handleLike} className={`flex-1 flex items-center justify-center gap-2 py-2 font-bold transition-colors rounded-lg hover:bg-gray-50 ${isLiked ? 'text-[#1877F2]' : 'text-gray-600'}`}><ThumbsUp size={20} /> Like</button>
          <button onClick={() => setShowComments(!showComments)} className="flex-1 flex items-center justify-center gap-2 py-2 font-bold text-gray-600 transition-colors rounded-lg hover:bg-gray-50"><MessageSquare size={20} /> Comment</button>
        </div>
      </div>
    </div>
  );
};

export default Feed;
