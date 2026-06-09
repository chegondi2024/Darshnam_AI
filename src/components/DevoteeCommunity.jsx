import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, MessageSquare, Share2, Heart, Shield, Zap, TrendingUp, X, Filter, Send, Loader2, Volume2 } from 'lucide-react';
import { speakIndian, stopSpeech } from '../services/indianVoiceService';

const DevoteeCommunity = ({ isOpen, onClose, sector = 'global' }) => {
  const [filter, setFilter] = useState('All');
  const [newPost, setNewPost] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
     if (isOpen) {
        fetchPosts();
     }
  }, [isOpen, sector]);

  const fetchPosts = async () => {
      try {
        setLoading(true);
        const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
        const url = `${base}/api/community${sector !== 'global' ? `?sector=${sector}` : ''}`;
        const res = await fetch(url);
        const data = await res.json();
        // Map backend fields to frontend fields
        const mapped = data.map(p => ({
           id: p.id,
           user: p.user_name || p.user || 'Pilgrim',
           text: p.content,
           time: new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
           likes: p.likes || 0,
           category: p.aura || 'Update',
           sector: p.sector
        }));
        setPosts(mapped);
     } catch (e) {
        console.error("Failed to fetch community posts:", e);
     } finally {
        setLoading(false);
     }
  };

  const handlePost = async () => {
     if (!newPost.trim()) return;
     try {
        setPosting(true);
        const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
        const res = await fetch(`${base}/api/community`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({
              user: `Pilgrim_${Math.floor(Math.random() * 999)}`,
              sector: sector,
              content: newPost,
              aura: filter === 'All' ? 'Update' : filter
           })
        });
        if (res.ok) {
           const responseData = await res.json();
           const postData = {
              user: responseData.user_name || `Pilgrim_${Math.floor(Math.random() * 999)}`,
              sector: sector,
              content: newPost,
              aura: filter === 'All' ? 'Update' : filter
           };
           
           // Trigger Global Mission Notification
           window.dispatchEvent(new CustomEvent('COMMUNITY_ALERT', { detail: postData }));
           
           setNewPost('');
           fetchPosts();
        }
     } catch (e) {
        console.error("Failed to post:", e);
     } finally {
        setPosting(false);
     }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[7000] bg-slate-50/40 backdrop-blur-xl flex items-center justify-center p-8" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 30 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl h-[85vh] bg-white rounded-[3.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-100 flex flex-col"
      >
        {/* HEADER */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-8 flex items-center justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('/noise.png')] mix-blend-overlay" />
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-white/20 rounded-[1.5rem] flex items-center justify-center border border-white/30 shadow-2xl backdrop-blur-md">
              <Users size={32} className="text-white" />
            </div>
            <div>
              <div className="text-[11px] font-black text-indigo-100 uppercase tracking-[0.5em] mb-1 opacity-80">Retention Engine v1.0</div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none font-outfit">Devotee Community</h2>
            </div>
          </div>
          <button onClick={onClose} className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-rose-500/20 transition-all active:scale-90 text-white relative z-10 border border-white/10">
            <X size={20} />
          </button>
        </div>

        {/* FEED CONTENT */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
          {/* POST BOX */}
          <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 shadow-sm">
            <textarea
              className="w-full bg-transparent border-none text-slate-900 font-bold placeholder:text-slate-400 resize-none focus:outline-none mb-4"
              placeholder={`Share your ${sector} experience...`}
              value={newPost}
              onChange={e => setNewPost(e.target.value)}
            />
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <button className="p-3 bg-white rounded-xl text-slate-400 hover:text-indigo-600 border border-slate-100 transition-colors shadow-sm"><Share2 size={16} /></button>
                <button className="p-3 bg-white rounded-xl text-slate-400 hover:text-indigo-600 border border-slate-100 transition-colors shadow-sm"><Filter size={16} /></button>
              </div>
              <button 
                 onClick={handlePost}
                 disabled={posting || !newPost.trim()}
                 className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-500 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20"
              >
                {posting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Post
              </button>
            </div>
          </div>

          {/* TRENDING TICKER */}
          <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {['All', 'Update', 'Mission Alert', 'Question', 'Experience'].map(t => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`whitespace-nowrap px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${filter === t ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'}`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* POSTS */}
          <div className="space-y-4">
            {loading ? (
               <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 size={32} className="text-indigo-500 animate-spin" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Syncing Feed...</span>
               </div>
            ) : posts.length === 0 ? (
               <div className="text-center py-20 text-slate-400 text-xs font-black uppercase tracking-widest">No posts in this sector yet.</div>
            ) : (
               <AnimatePresence>
               {posts.filter(p => filter === 'All' || p.category === filter).map((post, idx) => (
                 <motion.div
                   key={post.id}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: idx * 0.05 }}
                   className="bg-white border border-slate-100 p-6 rounded-[2.5rem] hover:bg-slate-50 hover:border-indigo-200 transition-all group shadow-sm hover:shadow-xl"
                 >
                   <div className="flex justify-between items-start mb-4">
                     <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black text-white">
                         {post.user[0]}
                       </div>
                       <div>
                         <div className="text-xs font-black text-slate-900 tracking-wide">{post.user}</div>
                         <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{post.time} {post.sector && `• ${post.sector.toUpperCase()}`}</div>
                       </div>
                     </div>
                     <span className={`text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-tighter ${post.category === 'Mission Alert' ? 'bg-rose-50 text-rose-500 border border-rose-100' : 'bg-indigo-50 text-indigo-600 border border-indigo-100'}`}>
                       {post.category}
                     </span>
                   </div>
                   <p className="text-sm font-bold text-slate-600 leading-relaxed mb-4 font-outfit">
                     {post.text}
                   </p>
                     <div className="flex gap-6 items-center">
                       <button className="flex items-center gap-2 text-slate-400 hover:text-rose-500 transition-colors">
                         <Heart size={14} className="group-hover:scale-125 transition-transform" />
                         <span className="text-[10px] font-black">{post.likes}</span>
                       </button>
                       <button className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors">
                         <MessageSquare size={14} />
                         <span className="text-[10px] font-black">Reply</span>
                       </button>
                       <button 
                         onClick={() => speakIndian(post.text)}
                         className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors"
                         title="Listen to post"
                       >
                         <Volume2 size={14} />
                         <span className="text-[10px] font-black">Listen</span>
                       </button>
                     </div>
                 </motion.div>
               ))}
               </AnimatePresence>
            )}
          </div>
        </div>

        {/* FOOTER STATS */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-around">
           <div className="flex items-center gap-3">
              <TrendingUp size={16} className="text-emerald-500" />
              <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">1.2k Live Devotees</div>
           </div>
           <div className="flex items-center gap-3">
              <Zap size={16} className="text-amber-500" />
              <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">45 Missions Syncing</div>
           </div>
           <div className="flex items-center gap-3">
              <Shield size={16} className="text-indigo-600" />
              <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Secured Grid</div>
           </div>
        </div>
      </motion.div>
    </div>
  );
};

export default DevoteeCommunity;
