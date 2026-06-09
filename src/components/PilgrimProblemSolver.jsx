import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Brain, HelpCircle, ArrowLeft, Loader2, CheckCircle2, AlertTriangle, Lightbulb, HelpCircle as HelpIcon, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PilgrimProblemSolver = ({ open, onClose, sector = 'tirupati' }) => {
  const [mode, setMode] = useState('browse'); // 'browse' | 'solving'
  const [categories, setCategories] = useState([]);
  const [problems, setProblems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProblem, setSelectedProblem] = useState(null);
  
  // Animation states for solving
  const [thinkingSteps, setThinkingSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isThinking, setIsThinking] = useState(false);
  const [showSolutions, setShowSolutions] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fallback data when API is offline
  const fallbackCategories = [
    { id: "lost_and_navigation", name: "Lost & Navigation", icon: "🧭", problemCount: 4 },
    { id: "health_and_medical", name: "Health & Medical", icon: "🏥", problemCount: 3 },
    { id: "accommodation", name: "Accommodation & Rest", icon: "🏨", problemCount: 2 },
    { id: "food_and_water", name: "Food & Water", icon: "🍲", problemCount: 2 },
    { id: "luggage_and_lockers", name: "Luggage & Lockers", icon: "💼", problemCount: 2 },
    { id: "queue_and_darshan", name: "Queue & Darshan", icon: "🚶", problemCount: 2 }
  ];

  const fallbackProblems = {
    lost_and_navigation: [
      {
        id: "lost_in_crowd",
        title: "Lost in the Temple Crowd",
        description: "Separated from your group or family members in a highly congested area of the temple.",
        severity: "high",
        humanThinking: [
          { step: 1, thought: "Stop moving immediately and look for a safe corner out of the main flow of the crowd.", reasoning: "Wandering around aimlessly in a panic makes it harder for others to find you and risks stampede conditions." },
          { step: 2, thought: "Look around for major physical landmarks like Gopurams, high towers, or color-coded gates.", reasoning: "Using prominent structures helps you identify your relative location and gives a concrete point of reference." },
          { step: 3, thought: "Check if mobile network is working and attempt to send a text or pin location.", reasoning: "In high crowds, internet calls often fail, but standard SMS text messages usually squeeze through." },
          { step: 4, thought: "Identify temple security staff, volunteers in uniform, or look for public announcement kiosks.", reasoning: "Official staff are trained to deal with lost pilgrims and have access to intercom systems." }
        ],
        solutions: [
          { action: "Head to the Nearest Public Announcement Desk", details: "Go to the temple information center and request a public broadcast announcement of your name and group members." },
          { action: "Move to a Pre-agreed Meeting Point", details: "If you agreed on a meeting spot (like the main entrance or shoe counter) prior to entering, head there and wait." },
          { action: "Share SMS Coordinates", details: "If network is weak, send a simple SMS stating: 'I am near [Landmark Name]' rather than calling." }
        ],
        applicableSectors: ["all"],
        sectorSpecific: {
          tirupati: { tip: "TTD has massive Narayanagiri gardens and VQC compartments. Look for the board number (e.g., Compartment 12) or the nearest massive LED display board." },
          sabarimala: { tip: "The Pamba base camp and Sannidhanam paths are single-channel but crowded. Seek the police assistance booth at Valiyanadappanthal." }
        }
      }
    ]
  };

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/problems/categories');
      const data = await response.json();
      if (data.ok && data.categories && data.categories.length > 0) {
        setCategories(data.categories);
      } else {
        setCategories(fallbackCategories);
      }
    } catch (err) {
      console.warn('[Problem Solver] API offline, using fallback categories');
      setCategories(fallbackCategories);
    }
  };

  const selectCategory = async (cat) => {
    setSelectedCategory(cat);
    setLoading(true);
    try {
      const response = await fetch(`/api/problems/category/${cat.id}`);
      const data = await response.json();
      if (data.ok) {
        setProblems(data.problems);
      } else {
        setProblems(fallbackProblems[cat.id] || []);
      }
    } catch (err) {
      setProblems(fallbackProblems[cat.id] || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setSelectedCategory(null);
    try {
      const response = await fetch('/api/problems/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, sector })
      });
      const data = await response.json();
      if (data.ok && data.matches && data.matches.length > 0) {
        setProblems(data.matches);
      } else {
        // Fallback simple search
        const matches = [];
        Object.keys(fallbackProblems).forEach(catId => {
          fallbackProblems[catId].forEach(prob => {
            if (prob.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                prob.description.toLowerCase().includes(searchQuery.toLowerCase())) {
              matches.push(prob);
            }
          });
        });
        setProblems(matches);
      }
    } catch (err) {
      // Fallback simple search
      const matches = [];
      Object.keys(fallbackProblems).forEach(catId => {
        fallbackProblems[catId].forEach(prob => {
          if (prob.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
              prob.description.toLowerCase().includes(searchQuery.toLowerCase())) {
            matches.push(prob);
          }
        });
      });
      setProblems(matches);
    } finally {
      setLoading(false);
    }
  };

  const startSolving = (problem) => {
    setSelectedProblem(problem);
    setMode('solving');
    setIsThinking(true);
    setThinkingSteps([]);
    setCurrentStepIndex(-1);
    setShowSolutions(false);
  };

  useEffect(() => {
    if (mode === 'solving' && selectedProblem && isThinking) {
      const steps = selectedProblem.humanThinking;
      let i = -1;
      
      const timer = setInterval(() => {
        i++;
        if (i < steps.length) {
          setThinkingSteps(prev => [...prev, steps[i]]);
          setCurrentStepIndex(i);
        } else {
          clearInterval(timer);
          setIsThinking(false);
          setShowSolutions(true);
        }
      }, 1200); // 1.2s delay to simulate a human processing the thought

      return () => clearInterval(timer);
    }
  }, [mode, selectedProblem, isThinking]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        transition={{ type: 'spring', damping: 25, stiffness: 120 }}
        className="max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-[2rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white shadow-lg shadow-violet-500/20">
              <Brain size={20} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight uppercase">Pilgrim Problem Solver</h2>
              <p className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                Local Reasoning Engine • Sector: {sector.toUpperCase()}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-xl hover:bg-slate-850 text-slate-400 hover:text-white transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* SEARCH BAR (Only show when not in solving mode) */}
        {mode !== 'solving' && (
          <div className="p-6 bg-slate-900/40 border-b border-slate-800/50">
            <form onSubmit={handleSearch} className="relative flex gap-2">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Describe what went wrong... (e.g., 'separated from family', 'lost mobile')"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-violet-600 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-slate-650 outline-none transition-all"
                />
              </div>
              <button 
                type="submit" 
                className="px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-xl uppercase tracking-wider transition-all shadow-lg shadow-violet-600/20"
              >
                Analyze
              </button>
            </form>
          </div>
        )}

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-900/20 min-h-[40vh]">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
              <p className="text-xs font-bold text-violet-400 uppercase tracking-widest">Consulting Local Guides...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {mode === 'browse' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* CATEGORIES GRID */}
                  {!selectedCategory && !problems.length && (
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Browse by Issue Category</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {categories.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => selectCategory(cat)}
                            className="bg-slate-950/40 border border-slate-850 hover:border-violet-600/50 p-5 rounded-2xl flex flex-col items-start text-left gap-3 transition-all hover:translate-y-[-2px] group"
                          >
                            <span className="text-3xl filter drop-shadow-md group-hover:scale-110 transition-transform">{cat.icon}</span>
                            <div>
                              <h4 className="text-sm font-bold text-white leading-tight">{cat.name}</h4>
                              <p className="text-[10px] text-slate-500 mt-1 font-semibold">{cat.problemCount || 0} issues documented</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PROBLEMS LIST */}
                  {(selectedCategory || problems.length > 0) && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <button 
                          onClick={() => {
                            setSelectedCategory(null);
                            setProblems([]);
                            setSearchQuery('');
                          }} 
                          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-wider"
                        >
                          <ArrowLeft size={14} /> Back to Categories
                        </button>
                        {selectedCategory && (
                          <span className="text-xs font-bold text-violet-400 uppercase tracking-wider">
                            {selectedCategory.icon} {selectedCategory.name}
                          </span>
                        )}
                      </div>

                      {problems.length === 0 ? (
                        <div className="bg-slate-950/20 border border-slate-850 rounded-2xl p-8 text-center">
                          <HelpCircle size={40} className="text-slate-700 mx-auto mb-3" />
                          <p className="text-sm text-slate-400 font-bold">No documented issues match your query.</p>
                          <p className="text-xs text-slate-550 mt-1">Try searching with simpler terms like 'luggage', 'heat', or 'elderly'.</p>
                        </div>
                      ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                          {problems.map((prob) => (
                            <div 
                              key={prob.id}
                              onClick={() => startSolving(prob)}
                              className="bg-slate-950/30 border border-slate-850 hover:border-violet-600/40 p-5 rounded-2xl cursor-pointer hover:bg-slate-950/50 transition-all flex flex-col justify-between"
                            >
                              <div className="space-y-2">
                                <div className="flex items-start justify-between gap-3">
                                  <h4 className="text-sm font-bold text-white leading-snug">{prob.title}</h4>
                                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                                    prob.severity === 'high' ? 'bg-red-950/40 text-red-400 border border-red-900/50' : 
                                    prob.severity === 'medium' ? 'bg-amber-950/40 text-amber-400 border border-amber-900/50' : 
                                    'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50'
                                  }`}>
                                    {prob.severity}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{prob.description}</p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                                <span>Resolve Issue</span>
                                <span>🧠 human reasoning →</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {mode === 'solving' && selectedProblem && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* PROBLEM BANNER */}
                  <div className="bg-slate-950/40 border border-slate-850 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                          selectedProblem.severity === 'high' ? 'bg-red-950/40 text-red-400 border border-red-900/50' : 
                          selectedProblem.severity === 'medium' ? 'bg-amber-950/40 text-amber-400 border border-amber-900/50' : 
                          'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50'
                        }`}>
                          {selectedProblem.severity} SEVERITY
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white">{selectedProblem.title}</h3>
                      <p className="text-xs text-slate-400">{selectedProblem.description}</p>
                    </div>
                    <button 
                      onClick={() => setMode('browse')} 
                      className="px-4 py-2 border border-slate-800 hover:bg-slate-850 hover:text-white rounded-xl text-xs font-bold text-slate-400 uppercase tracking-wider transition-all"
                    >
                      Browse Other Issues
                    </button>
                  </div>

                  {/* HUMAN REASONING FLOW */}
                  <div className="bg-slate-950/20 border border-slate-850 rounded-[1.5rem] p-6 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain size={16} className="text-violet-400" />
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Guide's Mental Analysis Monologue</h4>
                    </div>

                    <div className="relative border-l border-slate-800 pl-6 ml-3 space-y-6">
                      {thinkingSteps.map((step, idx) => (
                        <motion.div 
                          key={step.step}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4 }}
                          className="relative"
                        >
                          {/* Dot indicator */}
                          <div className={`absolute -left-[31px] w-4 h-4 rounded-full border-2 flex items-center justify-center text-[8px] font-black ${
                            idx === currentStepIndex && isThinking ? 'bg-violet-600 border-violet-500 animate-pulse text-white' : 'bg-slate-900 border-slate-700 text-slate-400'
                          }`}>
                            {step.step}
                          </div>
                          
                          <div className="space-y-1">
                            <h5 className="text-xs font-bold text-slate-100 italic">" {step.thought} "</h5>
                            <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                              💡 <span className="text-slate-500 uppercase text-[9px] font-black tracking-widest">Reasoning:</span> {step.reasoning}
                            </p>
                          </div>
                        </motion.div>
                      ))}

                      {isThinking && (
                        <div className="flex items-center gap-2 pl-2 text-xs text-slate-500 font-bold italic animate-pulse">
                          <Loader2 size={12} className="animate-spin text-violet-500" />
                          Analyzing next step...
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SOLUTIONS AND TIPS PANEL */}
                  {showSolutions && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      className="space-y-4"
                    >
                      {/* LOCAL TIP IF EXISTS */}
                      {(selectedProblem.localTip || (selectedProblem.sectorSpecific && selectedProblem.sectorSpecific[sector])) && (
                        <div className="bg-amber-950/20 border border-amber-900/30 p-5 rounded-2xl flex gap-3 text-amber-300">
                          <Lightbulb size={20} className="text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <h5 className="text-xs font-black uppercase tracking-wider text-amber-400 mb-1">Local Temple Protocol ({sector})</h5>
                            <p className="text-xs leading-relaxed font-semibold">
                              {selectedProblem.localTip || selectedProblem.sectorSpecific[sector]?.tip}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* SOLUTION ACTION STEPS */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Actionable Solutions</h4>
                        {selectedProblem.solutions.map((sol, i) => (
                          <div 
                            key={i} 
                            className="bg-slate-950/40 border border-slate-850 rounded-2xl p-5 flex items-start gap-4 hover:border-emerald-600/30 transition-all"
                          >
                            <div className="w-8 h-8 rounded-lg bg-emerald-950/40 text-emerald-400 flex items-center justify-center border border-emerald-900/50 shrink-0">
                              <CheckCircle2 size={16} />
                            </div>
                            <div className="space-y-1">
                              <h5 className="text-sm font-bold text-white leading-tight">{sol.action}</h5>
                              <p className="text-xs text-slate-400 leading-relaxed">{sol.details}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-slate-950 border-t border-slate-850/50 text-center flex items-center justify-center gap-2">
          <Brain size={12} className="text-violet-500" />
          <span className="text-[9px] font-black text-slate-550 uppercase tracking-[0.2em]">Powered by Local Minded Reasoner V1.2</span>
        </div>
      </motion.div>
    </div>
  );
};

export default PilgrimProblemSolver;
