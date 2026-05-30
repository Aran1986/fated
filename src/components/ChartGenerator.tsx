import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun, Sunrise, Sparkles, Star, Map, Hash, X, Orbit, Send, RefreshCw, MoveUpRight, Zap, Users, Heart } from 'lucide-react';

export default function ChartGenerator() {
  const [activeTab, setActiveTab] = useState<'deep' | 'tarot' | 'oracle' | 'synastry'>('deep');

  return (
    <div className="min-h-screen flex flex-col p-6 relative pb-32">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cosmic-gold/10 blur-[100px] pointer-events-none rounded-full" />
      
      <div className="z-10 mt-4">
        <h1 className="font-display text-2xl font-bold text-center mb-1">Cosmic Hub</h1>
        <p className="text-center text-sm text-gray-400 mb-6">Your profound celestial alignments.</p>

        <div className="flex bg-[#1a1a24] p-1.5 rounded-full mb-6 border border-white/5 relative z-20">
          {(['deep', 'tarot', 'oracle', 'synastry'] as const).map(tab => (
             <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 text-[10px] font-bold uppercase tracking-widest py-2.5 rounded-full transition-colors relative z-10 ${activeTab === tab ? 'text-astral-dark' : 'text-gray-400 hover:text-white'}`}
             >
                {activeTab === tab && (
                  <motion.div layoutId="activetab" className="absolute inset-0 bg-cosmic-gold rounded-full -z-10" />
                )}
                {tab === 'deep' ? 'Chart' : tab === 'tarot' ? 'Tarot' : tab === 'oracle' ? 'Oracle' : 'Crush'}
             </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
           {activeTab === 'deep' && <DeepChartTab key="deep" />}
           {activeTab === 'tarot' && <TarotTab key="tarot" />}
           {activeTab === 'oracle' && <OracleTab key="oracle" />}
           {activeTab === 'synastry' && <SynastryTab key="synastry" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

function DeepChartTab() {
  const [deepData, setDeepData] = useState<any>(null);
  const [activeSection, setActiveSection] = useState('core');

  useEffect(() => {
    fetch('/api/chart/deep').then(res => res.json()).then(data => setDeepData(data.data));
  }, []);

  if (!deepData) return <div className="text-center py-10 opacity-50"><Sparkles className="w-8 h-8 animate-spin mx-auto mb-2 text-cosmic-gold"/>Loading Matrix...</div>;

  const sections = ['core', 'shadow', 'career', 'romantic'];
  
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      {/* Tab Selectors */}
      <div className="grid grid-cols-2 gap-2 mb-6">
         {sections.map(sec => (
            <button 
              key={sec} 
              onClick={() => setActiveSection(sec)}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors ${activeSection === sec ? 'bg-mystic-purple/20 border-mystic-purple text-white shadow-[0_0_15px_rgba(157,78,221,0.2)]' : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'}`}
            >
              {sec === 'core' && <Star className="w-5 h-5" />}
              {sec === 'shadow' && <Moon className="w-5 h-5" />}
              {sec === 'career' && <MoveUpRight className="w-5 h-5" />}
              {sec === 'romantic' && <Zap className="w-5 h-5" />}
              <span className="text-[10px] font-bold uppercase tracking-wider">{deepData[sec].title}</span>
            </button>
         ))}
      </div>

      <motion.div 
        key={activeSection}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-2xl relative overflow-hidden cosmic-border"
      >
        <h2 className="font-display font-bold text-xl mb-4 text-cosmic-gold">{deepData[activeSection].title}</h2>
        <div className="space-y-4 text-sm text-gray-300 leading-relaxed font-serif">
          {deepData[activeSection].content.split('\n\n').map((paragraph: string, i: number) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function TarotTab() {
  const [cards, setCards] = useState<any[]>([]);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    fetch('/api/tarot/3card').then(res => res.json()).then(data => setCards(data.spread));
  }, []);

  const handleReveal = (index: number) => {
    setRevealed(prev => ({ ...prev, [index]: true }));
  };

  if (!cards.length) return <div className="text-center py-10 opacity-50"><Sparkles className="w-8 h-8 animate-spin mx-auto mb-2 text-cosmic-gold"/>Shuffling...</div>;

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      <p className="text-sm text-gray-300 mb-6 text-center italic">Take a deep breath and select each card to reveal your three-part temporal reading.</p>
      
      <div className="flex flex-col gap-6">
        {cards.map((card, idx) => (
           <div key={idx} className="perspective-1000 cursor-pointer" onClick={() => handleReveal(idx)}>
              <div className="text-center mb-2">
                 <span className="text-xs font-bold uppercase tracking-widest text-mystic-purple">{card.position}</span>
              </div>
              <motion.div 
                 animate={{ rotateY: revealed[idx] ? 180 : 0 }} 
                 transition={{ duration: 0.8, type: "spring", stiffness: 50 }} 
                 className="w-full h-40 preserve-3d"
              >
                  {/* Back of Card */}
                  <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-mystic-purple/50 to-astral-dark border border-white/20 rounded-2xl flex flex-col items-center justify-center shadow-xl">
                      <Sparkles className="text-white/30 w-8 h-8 mb-2" />
                      <span className="text-xs uppercase font-medium tracking-widest text-gray-400">Reveal</span>
                  </div>
                  
                  {/* Front of Card */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#1a1a24] border border-cosmic-gold/50 rounded-2xl flex relative overflow-hidden shadow-[0_0_20px_rgba(255,215,0,0.15)]">
                     <div className="w-1/3 bg-black/50 border-r border-cosmic-gold/20 overflow-hidden">
                       <img src={card.image} alt={card.name} className="w-full h-full object-cover opacity-80" />
                     </div>
                     <div className="w-2/3 p-4 flex flex-col justify-center">
                       <h3 className="font-display font-bold text-cosmic-gold text-lg leading-tight mb-2">{card.name}</h3>
                       <p className="text-xs text-gray-300 leading-relaxed font-serif">{card.meaning}</p>
                     </div>
                  </div>
              </motion.div>
           </div>
        ))}
      </div>
    </motion.div>
  );
}

function OracleTab() {
  const [messages, setMessages] = useState<{role: 'user'|'oracle', text: string}[]>([
    { role: 'oracle', text: "Welcome, seeker. I have analyzed your planetary transits. What guidance do you seek today regarding love, destiny, or your shadow work?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = input.trim();
    setMessages(p => [...p, { role: 'user', text: userMessage }]);
    setInput("");
    setIsTyping(true);

    // deduct stardust
    const current = parseInt(localStorage.getItem('astralStardust') || '10');
    if (current > 0) {
      localStorage.setItem('astralStardust', (current - 1).toString());
      window.dispatchEvent(new Event('stardust-update'));
    }

    try {
      const res = await fetch('/api/oracle/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });
      const data = await res.json();
      setMessages(p => [...p, { role: 'oracle', text: data.reply }]);
    } catch {}
    setIsTyping(false);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-[60vh] bg-black/20 border border-white/5 rounded-2xl p-4">
       <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2">
         {messages.map((m, i) => (
           <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`p-3 rounded-2xl max-w-[85%] text-sm ${m.role === 'user' ? 'bg-mystic-purple text-white shadow-md rounded-br-sm' : 'bg-white/10 text-gray-200 border border-white/5 shadow-sm rounded-bl-sm font-serif'}`}>
                 {m.text}
              </div>
           </div>
         ))}
         {isTyping && (
           <div className="flex justify-start">
             <div className="p-3 bg-white/10 text-gray-200 border border-white/5 rounded-2xl rounded-bl-sm flex gap-1">
               <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
               <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}} />
               <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}} />
             </div>
           </div>
         )}
         <div ref={endRef} />
       </div>
       
       <div className="relative">
         <input 
           type="text" 
           value={input}
           onKeyDown={e => e.key === 'Enter' && sendMessage()}
           onChange={e => setInput(e.target.value)}
           placeholder="Ask the stars..."
           className="w-full bg-[#1a1a24] border border-white/10 rounded-full py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-mystic-purple"
         />
         <button onClick={sendMessage} className="absolute right-1.5 top-1.5 p-2 bg-mystic-purple hover:bg-mystic-purple/80 rounded-full transition-colors">
            <Send className="w-4 h-4 text-white" />
         </button>
       </div>
       <p className="text-center text-[10px] text-gray-500 mt-2">1 Stardust per message</p>
    </motion.div>
  );
}

function SynastryTab() {
  const [partnerName, setPartnerName] = useState("");
  const [partnerDob, setPartnerDob] = useState("");
  const [result, setResult] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const calculate = () => {
    if (!partnerName || !partnerDob) return;
    setAnalyzing(true);
    setTimeout(() => {
       setResult({
          score: Math.floor(Math.random() * 30 + 70), // 70 to 99 percent
          text: `Your energetic frequency aligns incredibly well with ${partnerName}. Their planetary transits indicate a powerful soul-contract meant for this lifetime. While your communication styles may clash initially during a Mercury retrograde, your profound emotional depth creates a resilient bond.`
       });
       setAnalyzing(false);
    }, 2500);
  };

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      {result ? (
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden cosmic-border text-center">
            <h2 className="font-display text-lg font-bold mb-4 text-cosmic-gold uppercase tracking-wider">Soul Frequency</h2>
            
            <div className="flex justify-center items-center mb-6">
               <div className="relative w-32 h-32 flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-cosmic-gold/30 rounded-full animate-pulse"></div>
                  <div className="absolute inset-2 border-4 border-dashed border-mystic-purple/50 rounded-full animate-[spin_10s_linear_infinite]"></div>
                  <span className="font-display font-black text-4xl text-white drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]">{result.score}%</span>
               </div>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed font-serif italic mb-6">
              {result.text}
            </p>

            <button onClick={() => setResult(null)} className="w-full py-3 bg-white/5 border border-white/10 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white/10">Try Another</button>
        </div>
      ) : (
        <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-6">
           <h2 className="font-display font-bold text-center text-lg mb-2">Crush Synastry Test</h2>
           <p className="text-xs text-center text-gray-400 mb-6 font-serif">Enter the details of a crush or celebrity to calculate your frequency alignment.</p>
           
           <div className="space-y-4 mb-6">
             <div>
               <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Entity Name</label>
               <input type="text" value={partnerName} onChange={e => setPartnerName(e.target.value)} placeholder="e.g. Taylor Swift" className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors mt-1" />
             </div>
             <div>
               <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">Birth Date</label>
               <input type="date" value={partnerDob} onChange={e => setPartnerDob(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors mt-1 [&::-webkit-calendar-picker-indicator]:invert" />
             </div>
           </div>

           <button 
            onClick={calculate}
            disabled={!partnerName || !partnerDob || analyzing}
            className="w-full bg-gradient-to-r from-mystic-purple to-cosmic-gold text-white font-bold uppercase tracking-widest py-3.5 rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
           >
             {analyzing ? <><Sparkles className="w-4 h-4 animate-spin"/> Calculating Matrix...</> : 'Synthesize Alignment'}
           </button>
        </div>
      )}
    </motion.div>
  );
}
