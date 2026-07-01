
import React, { useState, useEffect, useRef } from 'react';
import { Search, Trash2, Send, Smile, Paperclip, MessageSquare, ArrowLeft } from 'lucide-react';
import { useAuth } from './App';
import { supabase } from './supabase';

const Messages: React.FC = () => {
  const { currentUser } = useAuth();
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageText, setMessageText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchContacts();
    const sub = supabase.channel('msgs').on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => fetchMessages()).subscribe();
    return () => { supabase.removeChannel(sub); };
  }, [selectedChat]);

  const fetchContacts = async () => {
    // Fetch all users to chat with (In a real app, only friends)
    const { data } = await supabase.from('profiles').select('*').neq('id', currentUser?.id);
    if (data) setContacts(data);
  };

  const fetchMessages = async () => {
    if (!selectedChat) return;
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${currentUser?.id},receiver_id.eq.${selectedChat.id}),and(sender_id.eq.${selectedChat.id},receiver_id.eq.${currentUser?.id})`)
      .order('created_at', { ascending: true });
    if (data) setMessages(data);
  };

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedChat) return;
    
    const newMessage = {
       sender_id: currentUser!.id,
       receiver_id: selectedChat.id,
       content: messageText,
       created_at: new Date().toISOString()
    };
    
    // Optimistic Update
    setMessages(prev => [...prev, { ...newMessage, id: 'temp-' + Date.now() }]);
    setMessageText('');

    const { error } = await supabase.from('messages').insert([newMessage]);
    if (error) fetchMessages(); // Rollback if error
  };

  const deleteMessage = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    // Instant deletion UI update (Optimistic)
    setMessages(prev => prev.filter(m => m.id !== id));
    await supabase.from('messages').delete().eq('id', id);
  };

  return (
    <div className="flex h-[calc(100vh-80px)] bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden max-w-[1200px] mx-auto">
      {/* Contact Sidebar */}
      <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-[350px] border-r border-gray-100 flex flex-col bg-gray-50/50`}>
        <div className="p-4 border-b bg-white">
          <h1 className="text-2xl font-black mb-4 text-gray-900">Chats</h1>
          <div className="bg-[#f0f2f5] rounded-full flex items-center px-4 py-2 border border-transparent focus-within:border-blue-300 transition-all">
            <label htmlFor="contact-search" className="sr-only">Search Messenger</label>
            <Search size={18} className="text-gray-400" />
            <input id="contact-search" placeholder="Search Messenger" className="bg-transparent border-none outline-none ml-2 text-sm w-full font-bold text-gray-700" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {contacts.map(c => (
            <div key={c.id} onClick={() => setSelectedChat(c)} className={`flex items-center gap-3 p-4 cursor-pointer rounded-2xl transition-all ${selectedChat?.id === c.id ? 'bg-[#e7f3ff] text-[#1877F2] shadow-sm' : 'hover:bg-white text-gray-700 hover:shadow-sm'}`}>
              <div className="relative">
                <img src={c.avatar_url} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="font-bold truncate">{c.display_name}</p>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Connected</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Message Area */}
      <div className={`${!selectedChat ? 'hidden md:flex' : 'flex'} flex-1 flex-col bg-white`}>
        {selectedChat ? (
          <>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between shadow-sm bg-white/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedChat(null)}
                  className="md:hidden p-2 rounded-full hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-[#1877F2] outline-none"
                  aria-label="Back to chats"
                  title="Back to chats"
                >
                  <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <img src={selectedChat.avatar_url} className="w-10 h-10 rounded-full object-cover shadow-sm border border-gray-100" />
                <div>
                  <p className="font-bold leading-none text-gray-900">{selectedChat.display_name}</p>
                  <p className="text-[10px] text-green-500 mt-1 font-black tracking-widest">REALTIME ACTIVE</p>
                </div>
              </div>
            </div>
            
            <div className="flex-1 p-6 overflow-y-auto bg-gray-50/30 flex flex-col gap-3">
              <div className="flex flex-col items-center my-10 animate-in fade-in zoom-in duration-300">
                <img src={selectedChat.avatar_url} className="w-24 h-24 rounded-full mb-3 shadow-2xl border-4 border-white object-cover" />
                <h2 className="text-xl font-black text-gray-900">{selectedChat.display_name}</h2>
                <p className="text-gray-500 font-bold bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm mt-2 text-xs">@{selectedChat.username}</p>
              </div>

              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender_id === currentUser?.id ? 'justify-end' : 'justify-start'} group relative animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                  {msg.sender_id === currentUser?.id && (
                    <button
                      onClick={() => deleteMessage(msg.id)}
                      className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-red-200 rounded-full mr-2 self-center text-red-300 hover:text-red-500 transition-all outline-none"
                      aria-label="Delete message"
                      title="Delete message"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                  <div className={`p-3.5 rounded-2xl max-w-[75%] shadow-sm text-[15px] font-medium leading-relaxed ${msg.sender_id === currentUser?.id ? 'bg-[#1877F2] text-white rounded-tr-none' : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'}`}>
                    {msg.content}
                    <p className={`text-[10px] mt-1 text-right opacity-60 ${msg.sender_id === currentUser?.id ? 'text-white' : 'text-gray-400'}`}>
                       {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={scrollRef} />
            </div>
            
            <form onSubmit={handleSendMessage} className="p-5 bg-white border-t border-gray-100 flex items-center gap-3">
              <button
                type="button"
                className="p-2.5 text-[#1877F2] hover:bg-blue-50 rounded-full transition-all focus-visible:ring-2 focus-visible:ring-[#1877F2] outline-none"
                aria-label="Attach file"
                title="Attach file"
              >
                <Paperclip size={22} />
              </button>
              <div className="flex-1 bg-[#f0f2f5] rounded-2xl flex items-center px-4 py-2.5 border border-transparent focus-within:border-blue-300 transition-all">
                 <input 
                  value={messageText} 
                  onChange={e => setMessageText(e.target.value)} 
                  placeholder="Type a message..." 
                  className="bg-transparent border-none outline-none text-[15px] w-full font-bold text-gray-800 placeholder-gray-500" 
                  aria-label="Message content"
                />
                <button
                  type="button"
                  className="text-[#1877F2] focus-visible:ring-2 focus-visible:ring-[#1877F2] rounded-full outline-none"
                  aria-label="Choose emoji"
                  title="Choose emoji"
                >
                  <Smile size={22} />
                </button>
              </div>
              <button
                type="submit"
                disabled={!messageText.trim()}
                className="bg-[#1877F2] text-white p-2.5 rounded-full shadow-md hover:brightness-110 disabled:opacity-30 transition-all focus-visible:ring-2 focus-visible:ring-[#1877F2] focus-visible:ring-offset-2 outline-none"
                aria-label="Send message"
                title="Send message"
              >
                <Send size={24} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-200 bg-gray-50/10">
            <div className="bg-white p-12 rounded-full shadow-2xl mb-8">
               <MessageSquare size={100} strokeWidth={1} className="text-blue-50" />
            </div>
            <p className="text-2xl font-black text-gray-900">Next Messenger</p>
            <p className="mt-2 font-bold text-gray-400">Select a contact to start an instant conversation.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
