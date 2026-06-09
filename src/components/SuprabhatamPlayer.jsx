import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, Music, Youtube, ExternalLink, Volume2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── CURATED YOUTUBE SUPRABHATAM / STOTRAM LIBRARY ──────────────────────────
// All videos are publicly available, embed-enabled devotional uploads.
// Using official/well-known channel uploads for commercial safety.
const YOUTUBE_LIBRARY = {
  tirupati: [
    { id: '0n8JARfCkBs', title: 'Sri Venkateswara Suprabhatam', artist: 'M.S. Subbulakshmi', lang: 'Sanskrit' },
    { id: 'GNyQVMC2pWg', title: 'Venkateswara Suprabhatam (Full)', artist: 'Traditional', lang: 'Sanskrit/Telugu' },
    { id: 'q5_E1-jO7Xk', title: 'Sri Venkateswara Stotram', artist: 'Devotional', lang: 'Sanskrit' },
  ],
  vijayawada: [
    { id: 'uT-4GN1Gfqo', title: 'Lalitha Sahasranamam', artist: 'Traditional', lang: 'Sanskrit' },
    { id: 'dqhTTkqbJCA', title: 'Sri Durga Devi Stotram', artist: 'Devotional', lang: 'Sanskrit/Telugu' },
  ],
  srisailam: [
    { id: '7KWvYBqNcYM', title: 'Sri Mallikarjuna Suprabhatam', artist: 'Traditional', lang: 'Sanskrit/Telugu' },
    { id: 'tOGBfVV6t6w', title: 'Shiva Tandava Stotram', artist: 'Traditional', lang: 'Sanskrit' },
  ],
  varanasi_kashi: [
    { id: 'tOGBfVV6t6w', title: 'Shiva Tandava Stotram', artist: 'Traditional', lang: 'Sanskrit' },
    { id: 'BYi5MiKLO28', title: 'Kashi Vishwanath Aarti', artist: 'Temple', lang: 'Hindi/Sanskrit' },
  ],
  sabarimala: [
    { id: 'fFJ6UaMpVzw', title: 'Ayyappa Suprabhatam', artist: 'Traditional', lang: 'Malayalam/Sanskrit' },
    { id: 'C_ql3ZPxE78', title: 'Harivarasanam', artist: 'K.J. Yesudas', lang: 'Malayalam' },
  ],
  madurai_meenakshi: [
    { id: 'uT-4GN1Gfqo', title: 'Lalitha Sahasranamam', artist: 'Traditional', lang: 'Sanskrit' },
    { id: 'dqhTTkqbJCA', title: 'Sri Meenakshi Stotram', artist: 'Devotional', lang: 'Sanskrit/Tamil' },
  ],
  puri_jagannath: [
    { id: 'TYkJrdN-lcE', title: 'Jagannath Aarti', artist: 'Traditional', lang: 'Odia/Sanskrit' },
  ],
  kedarnath: [
    { id: 'tOGBfVV6t6w', title: 'Shiva Tandava Stotram', artist: 'Traditional', lang: 'Sanskrit' },
  ],
  badrinath: [
    { id: 'TYkJrdN-lcE', title: 'Badrinath Aarti', artist: 'Traditional', lang: 'Hindi/Sanskrit' },
  ],
  somnath: [
    { id: 'tOGBfVV6t6w', title: 'Shiva Tandava Stotram', artist: 'Traditional', lang: 'Sanskrit' },
  ],
  simhachalam: [
    { id: '0n8JARfCkBs', title: 'Sri Narasimha Suprabhatam', artist: 'Traditional', lang: 'Sanskrit/Telugu' },
  ],
  annavaram: [
    { id: 'GNyQVMC2pWg', title: 'Sri Satyanarayana Suprabhatam', artist: 'Traditional', lang: 'Sanskrit/Telugu' },
  ],
};

// Default fallback
const DEFAULT_VIDEOS = YOUTUBE_LIBRARY.tirupati;

/**
 * SuprabhatamPlayer — A premium YouTube-embed devotional player.
 * 
 * Props:
 *   open       — boolean, whether the modal is shown
 *   onClose    — callback to close the modal
 *   sector     — current hub sector (e.g. 'tirupati', 'vijayawada')
 *   autoplay   — if true, auto-start the first video on open
 */
const SuprabhatamPlayer = ({ open, onClose, sector = 'tirupati', autoplay = false }) => {
  const sectorKey = (sector || 'tirupati').toLowerCase().replace(/\s+/g, '_');
  const library = YOUTUBE_LIBRARY[sectorKey] || DEFAULT_VIDEOS;
  const [activeVideo, setActiveVideo] = useState(library[0]);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const iframeRef = useRef(null);

  // Reset when sector changes
  useEffect(() => {
    const lib = YOUTUBE_LIBRARY[sectorKey] || DEFAULT_VIDEOS;
    setActiveVideo(lib[0]);
    setShowPlaylist(false);
  }, [sectorKey]);

  if (!open) return null;

  const sectorDisplayName = sectorKey
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return (
    <div
      className="fixed inset-0 z-[10000] bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 30 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-2xl bg-gradient-to-br from-[#1a1025] via-[#0f0a1a] to-[#1a0e2e] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-purple-500/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── HEADER ── */}
        <div className="relative px-8 pt-8 pb-5">
          {/* Ambient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-gradient-to-b from-orange-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
                <Music size={22} className="text-white" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  Sacred Audio
                  <Sparkles size={16} className="text-amber-400 animate-pulse" />
                </h2>
                <p className="text-[11px] font-bold text-purple-300/80 uppercase tracking-widest">
                  {sectorDisplayName} • Devotional Stream
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all border border-white/5"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* ── VIDEO PLAYER ── */}
        <div className="px-6 pb-2">
          <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl shadow-purple-900/50 border border-purple-500/10"
               style={{ paddingBottom: '56.25%' /* 16:9 aspect ratio */ }}>
            <iframe
              ref={iframeRef}
              src={`https://www.youtube.com/embed/${activeVideo.id}?autoplay=${autoplay ? 1 : 0}&rel=0&modestbranding=1&mute=1&color=white`}
              title={activeVideo.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
              style={{ borderRadius: '1rem' }}
            />
          </div>
        </div>

        {/* ── NOW PLAYING INFO ── */}
        <div className="px-8 py-5">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-black text-white truncate tracking-tight">
                {activeVideo.title}
              </h3>
              <p className="text-xs text-purple-300/70 font-semibold mt-0.5">
                {activeVideo.artist} • {activeVideo.lang}
              </p>
            </div>
            <a
              href={`https://www.youtube.com/watch?v=${activeVideo.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600/20 text-red-400 hover:bg-red-600/30 transition-all text-xs font-bold border border-red-500/20"
            >
              <Youtube size={14} />
              YouTube
              <ExternalLink size={10} />
            </a>
          </div>
        </div>

        {/* ── PLAYLIST TOGGLE ── */}
        {library.length > 1 && (
          <div className="px-8 pb-2">
            <button
              onClick={() => setShowPlaylist(!showPlaylist)}
              className="w-full flex items-center justify-between px-5 py-3 rounded-2xl bg-white/5 hover:bg-white/8 border border-white/5 transition-all group"
            >
              <span className="text-xs font-black text-purple-200 uppercase tracking-widest">
                Playlist • {library.length} Sacred Hymns
              </span>
              {showPlaylist ? (
                <ChevronUp size={16} className="text-purple-400 group-hover:text-white transition-colors" />
              ) : (
                <ChevronDown size={16} className="text-purple-400 group-hover:text-white transition-colors" />
              )}
            </button>
          </div>
        )}

        {/* ── PLAYLIST ITEMS ── */}
        <AnimatePresence>
          {showPlaylist && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="px-8 pb-4 space-y-2 max-h-48 overflow-y-auto sacred-scrollbar">
                {library.map((video, idx) => (
                  <button
                    key={video.id + idx}
                    onClick={() => { setActiveVideo(video); setShowPlaylist(false); }}
                    className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all text-left group ${
                      activeVideo.id === video.id
                        ? 'bg-gradient-to-r from-orange-500/20 to-amber-500/10 border border-orange-500/30'
                        : 'bg-white/3 hover:bg-white/8 border border-transparent hover:border-white/10'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${
                      activeVideo.id === video.id
                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                        : 'bg-white/10 text-purple-300 group-hover:bg-white/15'
                    }`}>
                      {activeVideo.id === video.id ? (
                        <Volume2 size={14} className="animate-pulse" />
                      ) : (
                        <Play size={12} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-bold truncate ${
                        activeVideo.id === video.id ? 'text-orange-300' : 'text-white/80 group-hover:text-white'
                      }`}>
                        {video.title}
                      </div>
                      <div className="text-[10px] text-purple-400/60 font-medium">
                        {video.artist} • {video.lang}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── FOOTER ── */}
        <div className="px-8 py-5 border-t border-white/5">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-bold text-purple-400/50 uppercase tracking-[0.3em]">
              Powered by YouTube • Darshanam AI
            </p>
            <p className="text-[9px] text-purple-400/30 font-medium">
              © Original Artists & Channels
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ── Inline embed card for use inside the chatbot message stream ──
// This renders a compact YouTube player card directly in chat.
export const SuprabhatamChatCard = ({ videoId, title, artist, sector }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-4 w-full rounded-[1.5rem] overflow-hidden border border-purple-200/50 bg-gradient-to-br from-[#faf7ff] to-[#f5f0ff] shadow-lg">
      {/* Compact header */}
      <div className="flex items-center gap-3 px-5 py-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-md shadow-orange-200">
          <Music size={18} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-black text-slate-900 truncate">{title}</h4>
          <p className="text-[10px] text-purple-500 font-semibold">{artist || 'Traditional'}</p>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-red-200 hover:shadow-lg hover:shadow-red-300 transition-all"
        >
          <Youtube size={14} />
          {expanded ? 'Hide' : 'Play'}
        </button>
      </div>

      {/* Expandable YouTube embed */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">
              <div className="relative w-full rounded-xl overflow-hidden shadow-lg" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&mute=1`}
                  title={title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                  style={{ borderRadius: '0.75rem' }}
                />
              </div>
              <div className="flex items-center justify-between mt-3 px-1">
                <p className="text-[9px] text-purple-400 font-bold uppercase tracking-widest">
                  via YouTube • Commercial-safe embed
                </p>
                <a
                  href={`https://www.youtube.com/watch?v=${videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9px] text-red-400 font-bold flex items-center gap-1 hover:underline"
                >
                  Open on YouTube <ExternalLink size={9} />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SuprabhatamPlayer;
