import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun, Sunrise, Sparkles, Star, Map, Hash, X, Orbit, Send, RefreshCw, MoveUpRight, Zap, Users, Heart } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function ChartGenerator() {
  const [activeTab, setActiveTab] = useState<'deep' | 'calendar' | 'tarot' | 'oracle' | 'synastry'>('deep');
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col p-6 relative pb-32">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cosmic-gold/10 blur-[100px] pointer-events-none rounded-full" />
      
      <div className="z-10 mt-4">
        <h1 className="font-display text-2xl font-bold text-center mb-1">{t('app.title', 'Cosmic Hub')}</h1>
        <p className="text-center text-sm text-gray-400 mb-6">{t('app.subtitle', 'Your profound celestial alignments.')}</p>

        <div className="flex bg-[#1a1a24] p-1.5 rounded-full mb-6 border border-white/5 relative z-20 overflow-x-auto no-scrollbar">
          {(['deep', 'calendar', 'tarot', 'oracle', 'synastry'] as const).map(tab => (
             <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 min-w-[70px] text-[10px] font-bold uppercase tracking-widest py-2.5 rounded-full transition-colors relative z-10 ${activeTab === tab ? 'text-astral-dark' : 'text-gray-400 hover:text-white'}`}
             >
                {activeTab === tab && (
                  <motion.div layoutId="activetab" className="absolute inset-0 bg-cosmic-gold rounded-full -z-10" />
                )}
                {t(`tab.${tab}`, tab)}
             </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
           {activeTab === 'deep' && <DeepChartTab key="deep" />}
           {activeTab === 'calendar' && <CalendarTab key="calendar" />}
           {activeTab === 'tarot' && <TarotTab key="tarot" />}
           {activeTab === 'oracle' && <OracleTab key="oracle" />}
           {activeTab === 'synastry' && <SynastryTab key="synastry" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

function CalendarTab() {
  const [calendarData, setCalendarData] = useState<any>(null);
  const [activeSection, setActiveSection] = useState('daily');
  const { t, locale } = useLanguage();

  useEffect(() => {
    const userId = localStorage.getItem('astralUserId') || 'anonymous';
    fetch('/api/chart/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, locale })
    }).then(res => res.json()).then(data => setCalendarData(data.data));
  }, [locale]);

  if (!calendarData) return <div className="text-center py-10 opacity-50"><Sparkles className="w-8 h-8 animate-spin mx-auto mb-2 text-cosmic-gold"/>{t('calendar.aligning', 'Aligning Timeline...')}</div>;

  const sections = ['daily', 'weekly', 'monthly', 'yearly'];
  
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
              {sec === 'daily' && <Sun className="w-5 h-5" />}
              {sec === 'weekly' && <Moon className="w-5 h-5" />}
              {sec === 'monthly' && <Star className="w-5 h-5" />}
              {sec === 'yearly' && <Orbit className="w-5 h-5" />}
              <span className="text-[10px] font-bold uppercase tracking-wider">{t(`calendar.${sec}`, sec)}</span>
            </button>
         ))}
      </div>

      <motion.div 
        key={activeSection}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-2xl relative overflow-hidden cosmic-border"
      >
        <h2 className="font-display font-bold text-xl mb-4 text-cosmic-gold">{t(`calendar.title.${activeSection}`, calendarData[activeSection].title)}</h2>
        <div className="space-y-4 text-sm text-gray-300 leading-relaxed font-serif">
          {calendarData[activeSection].content.split('\n\n').map((paragraph: string, i: number) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function DeepChartTab() {
  const [deepData, setDeepData] = useState<any>(null);
  const [activeSection, setActiveSection] = useState('core');
  const { t, locale } = useLanguage();

  useEffect(() => {
    fetch(`/api/chart/deep?locale=${locale}`).then(res => res.json()).then(data => setDeepData(data.data));
  }, [locale]);

  if (!deepData) return <div className="text-center py-10 opacity-50"><Sparkles className="w-8 h-8 animate-spin mx-auto mb-2 text-cosmic-gold"/>{t('deep.loading', 'Loading Matrix...')}</div>;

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
              <span className="text-[10px] font-bold uppercase tracking-wider">{t(`deep.${sec}`, deepData[sec].title)}</span>
            </button>
         ))}
      </div>

      <motion.div 
        key={activeSection}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-2xl relative overflow-hidden cosmic-border"
      >
        <h2 className="font-display font-bold text-xl mb-4 text-cosmic-gold">{t(`deep.${activeSection}`, deepData[activeSection].title)}</h2>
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
  const [interpretation, setInterpretation] = useState<string | null>(null);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const { t, locale } = useLanguage();

  useEffect(() => {
    fetch('/api/tarot/3card').then(res => res.json()).then(data => setCards(data.spread));
  }, []);

  const handleReveal = (index: number) => {
    if (revealed[index]) return;
    const next = { ...revealed, [index]: true };
    setRevealed(next);
    if (Object.keys(next).length === 3 && cards.length === 3) {
      setIsInterpreting(true);
      fetch('/api/tarot/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cards, userId: localStorage.getItem('astralUserId'), userLocale: locale })
      })
        .then(async res => {
          window.dispatchEvent(new Event('stardust-update'));
          const data = await res.json();
          if (!res.ok) {
              alert(data.error || "Matrix Error");
          } else {
              setInterpretation(data.interpretation);
          }
          setIsInterpreting(false);
        })
        .catch(() => setIsInterpreting(false));
    }
  };

  if (!cards.length) return <div className="text-center py-10 opacity-50"><Sparkles className="w-8 h-8 animate-spin mx-auto mb-2 text-cosmic-gold"/>{t('tarot.shuffling', 'Shuffling...')}</div>;

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      <p className="text-sm text-gray-300 mb-6 text-center italic">{t('tarot.subtitle', 'Take a deep breath and select each card to reveal your three-part temporal reading.')}</p>
      
      <div className="flex flex-col gap-10 mb-10">
        {cards.map((card, idx) => (
           <div key={card.id || idx} style={{ perspective: 1000 }} className="cursor-pointer" onClick={() => handleReveal(idx)}>
              <div className="text-center mb-2">
                 <span className="text-xs font-bold uppercase tracking-widest text-mystic-purple">{t(`tarot.${card.position.toLowerCase()}`, card.position)}</span>
              </div>
              <motion.div 
                 animate={{ rotateY: revealed[idx] ? 180 : 0 }} 
                 transition={{ duration: 0.8, type: "spring", stiffness: 50 }} 
                 className="relative w-full h-[220px] preserve-3d"
              >
                  {/* Back of Card */}
                  <div className="absolute inset-0 w-full h-full backface-hidden bg-gradient-to-br from-mystic-purple/50 to-astral-dark border border-white/20 rounded-2xl flex flex-col items-center justify-center shadow-xl">
                      <Sparkles className="text-white/30 w-8 h-8 mb-2" />
                      <span className="text-xs uppercase font-medium tracking-widest text-gray-400">{t('tarot.reveal', 'Reveal')}</span>
                  </div>
                  
                  {/* Front of Card */}
                  <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-[#1a1a24] border border-cosmic-gold/50 rounded-2xl flex overflow-hidden shadow-[0_0_20px_rgba(255,215,0,0.15)] relative z-20">
                     <div className="w-[40%] shrink-0 bg-black/50 border-r border-cosmic-gold/20 overflow-hidden">
                       <img src={card.image} alt={card.name} className="w-full h-full object-cover opacity-80" />
                     </div>
                     <div className="w-[60%] p-4 flex flex-col justify-center overflow-y-auto no-scrollbar">
                       <h3 className="font-display font-bold text-cosmic-gold text-lg leading-tight mb-2">{t(`tarot.card.${card.name.toLowerCase().replace(/\s+/g, '')}`, card.name)}</h3>
                       <p className="text-xs text-gray-300 leading-relaxed font-serif">{t(`tarot.meaning.${card.name.toLowerCase().replace(/\s+/g, '')}`, card.meaning)}</p>
                     </div>
                  </div>
              </motion.div>
           </div>
        ))}
      </div>

      <AnimatePresence>
        {isInterpreting && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center py-6 border-t border-white/10">
             <Sparkles className="w-6 h-6 animate-spin mx-auto mb-3 text-mystic-purple" />
             <p className="font-serif text-gray-400 italic">{t('tarot.interpreting', 'The Oracle is interpreting your timeline...')}</p>
          </motion.div>
        )}
        
        {interpretation && !isInterpreting && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 glass-panel p-6 rounded-2xl border border-mystic-purple/30 shadow-[0_0_30px_rgba(157,78,221,0.1)]">
            <h3 className="font-display font-bold text-xl text-center mb-4 text-transparent bg-clip-text bg-gradient-to-r from-mystic-purple to-cosmic-gold">
              {t('tarot.heading', 'Your Cosmic Reading')}
            </h3>
            <div className="space-y-4 text-sm text-gray-200 leading-relaxed font-serif">
              {interpretation.split('\n\n').map((paragraph: string, i: number) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function deduplicateClientResponse(text: string): string {
  if (!text) return "";
  let trimmed = text.trim();
  
  // 1. Division check (e.g. A.A or A A)
  const len = trimmed.length;
  for (let i = Math.floor(len / 2) - 30; i <= Math.floor(len / 2) + 30; i++) {
    if (i <= 0 || i >= len) continue;
    const firstHalf = trimmed.substring(0, i).trim();
    const secondHalf = trimmed.substring(i).trim();
    if (firstHalf === secondHalf || 
        firstHalf.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?!\s]/g, "") === secondHalf.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?!\s]/g, "")) {
      return firstHalf;
    }
  }

  // 2. Paragraph uniqueness
  const paragraphs = trimmed.split(/\n+/);
  const seenParagraphs = new Set<string>();
  const uniqueParagraphs: string[] = [];
  for (const para of paragraphs) {
    const normalized = para.trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?!\s]/g, "");
    if (!normalized) continue;
    if (!seenParagraphs.has(normalized)) {
      seenParagraphs.add(normalized);
      uniqueParagraphs.push(para.trim());
    }
  }
  
  let deduped = uniqueParagraphs.join("\n\n");
  return deduped || trimmed;
}

function OracleTab() {
  const { locale, t } = useLanguage();
  const [messages, setMessages] = useState<{role: 'user'|'oracle', text: string}[]>([
    { role: 'oracle', text: "Welcome, seeker. I have analyzed your planetary transits. What guidance do you seek today regarding love, destiny, or your shadow work?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const initialWelcome = t('oracle.welcome', "Welcome, seeker. I have analyzed your planetary transits. What guidance do you seek today regarding love, destiny, or your shadow work?");

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = input.trim();
    setMessages(p => [...p, { role: 'user', text: userMessage }, { role: 'oracle', text: '' }]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch('/api/oracle/chat', {
        method: 'POST',
        headers: { 
           'Content-Type': 'application/json',
           'user_locale': locale
        },
        body: JSON.stringify({ message: userMessage, userId: localStorage.getItem('astralUserId'), userLocale: locale })
      });
      
      window.dispatchEvent(new Event('stardust-update'));

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        setMessages(p => {
           const newM = [...p];
           newM[newM.length - 1].text = errorData.error || t('oracle.disruption', "A cosmic disruption occurred.");
           return newM;
        });
        setIsTyping(false);
        return;
      }
      
      const reader = res.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      
      if (reader) {
         let done = false;
         while (!done) {
            const { value, done: doneReading } = await reader.read();
            done = doneReading;
            if (value) {
               const chunkValue = decoder.decode(value, { stream: true });
               setMessages(p => {
                  const newM = [...p];
                  newM[newM.length - 1].text += chunkValue;
                  return newM;
               });
            }
         }
      }
    } catch {}
    setIsTyping(false);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-[70vh] bg-black/20 border border-white/5 rounded-2xl p-4 mt-2">
       <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2">
         {messages.map((m, i) => {
           const isLastMessage = i === messages.length - 1;
           const rawText = (i === 0 && m.role === 'oracle') ? initialWelcome : m.text;
           const textToShow = (m.role === 'oracle' && (!isTyping || !isLastMessage)) ? deduplicateClientResponse(rawText) : rawText;
           return (
             <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-2xl max-w-[85%] text-sm ${m.role === 'user' ? 'bg-mystic-purple text-white shadow-md rounded-br-sm' : 'bg-white/10 text-gray-200 border border-white/5 shadow-sm rounded-bl-sm font-serif'}`}>
                   {textToShow}
                </div>
             </div>
           );
         })}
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
           placeholder={t('oracle.placeholder', 'Ask the stars...')}
           className="w-full bg-[#1a1a24] border border-white/10 rounded-full py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-mystic-purple"
         />
         <button onClick={sendMessage} className="absolute right-1.5 top-1.5 p-2 bg-mystic-purple hover:bg-mystic-purple/80 rounded-full transition-colors">
            <Send className="w-4 h-4 text-white" />
         </button>
       </div>
       <p className="text-center text-[10px] text-gray-500 mt-2">{t('oracle.cost', '1 Stardust per message')}</p>
    </motion.div>
  );
}

export function SynastryTab() {
  const { t, locale } = useLanguage();
  const [partnerName, setPartnerName] = useState("");
  const [partnerDob, setPartnerDob] = useState("");
  const [partnerImage, setPartnerImage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [result, setResult] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Debounced Search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (partnerName.length > 1 && !partnerImage) {
        fetch('/api/cosmos/crush/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: partnerName })
        }).then(res => res.json()).then(data => {
            if (data.results) setSuggestions(data.results);
        });
      } else {
        setSuggestions([]);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [partnerName, partnerImage]);

  const selectSuggestion = (sug: any) => {
    setPartnerName(sug.name);
    setPartnerDob(sug.dob);
    setPartnerImage(sug.image);
    setSuggestions([]);
  };

  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDob = e.target.value;
    setPartnerDob(newDob);
    
    // Auto query by dob
    if (newDob && !partnerImage) {
       fetch('/api/cosmos/crush/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dob: newDob })
       }).then(res => res.json()).then(data => {
           if (data.results && data.results.length > 0) {
               setSuggestions(data.results);
           }
       });
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPartnerName(e.target.value);
    setPartnerImage(null); // clear image on edit
  };

  const calculate = async () => {
    if (!partnerName || !partnerDob) return;
    setAnalyzing(true);
    
    try {
        const userId = localStorage.getItem('astralUserId') || 'anonymous';
        const res = await fetch('/api/cosmos/crush/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId,
                partnerName,
                partnerDob,
                partnerImage,
                locale
            })
        });
        const data = await res.json();
        if (!res.ok) {
           alert(data.error);
        } else {
           setResult(data);
        }
    } catch (e) {
        console.error(e);
    } finally {
        setAnalyzing(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      {result ? (
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden cosmic-border text-center">
            <h2 className="font-display text-lg font-bold mb-4 text-cosmic-gold uppercase tracking-wider">{t('synastry.result.title', 'Soul Frequency')}</h2>
            
            {partnerImage && (
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 rounded-full border-2 border-cosmic-gold/50 overflow-hidden shadow-lg object-cover">
                     <img src={partnerImage} alt={partnerName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                </div>
            )}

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

            <button onClick={() => {
                setResult(null);
                setPartnerImage(null);
                setPartnerName("");
                setPartnerDob("");
            }} className="w-full py-3 bg-white/5 border border-white/10 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white/10">{t('crush.try', 'Try Another')}</button>
        </div>
      ) : (
        <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-6">
           <h2 className="font-display font-bold text-center text-lg mb-2">{t('crush.title', 'Crush Synastry Test')}</h2>
           <p className="text-xs text-center text-gray-400 mb-6 font-serif">{t('crush.subtitle', 'Enter the details of a crush or celebrity to calculate your frequency alignment.')}</p>
           
           <div className="space-y-4 mb-6 relative">
             <div className="relative">
               <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">{t('crush.name', 'Entity Name')}</label>
               <input type="text" value={partnerName} onChange={handleNameChange} placeholder={t('crush.namePlaceholder', 'e.g. Taylor Swift')} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors mt-1" />
               {suggestions.length > 0 && (
                 <div className="absolute top-full mt-1 w-full z-50 bg-[#1a1a24] border border-white/10 rounded-xl overflow-hidden shadow-xl">
                    {suggestions.map((s) => (
                       <button key={s.id} onClick={() => selectSuggestion(s)} className="w-full flex items-center gap-3 p-3 text-left hover:bg-white/5 transition-colors">
                          <img src={s.image} alt={s.name} className="w-8 h-8 rounded-full border border-white/20 object-cover" />
                          <div>
                            <p className="text-sm text-white font-medium">{s.name}</p>
                            <p className="text-xs text-gray-500">{s.dob}</p>
                          </div>
                       </button>
                    ))}
                 </div>
               )}
             </div>
             <div>
               <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">{t('crush.dob', 'Birth Date')}</label>
               <input type="date" value={partnerDob} onChange={handleDobChange} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors mt-1 [&::-webkit-calendar-picker-indicator]:invert" />
             </div>
           </div>

           {partnerImage && (
             <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center mb-6">
                 <div className="w-24 h-24 rounded-full border-4 border-mystic-purple/50 bg-black overflow-hidden shadow-[0_0_30px_rgba(157,78,221,0.2)]">
                     <img src={partnerImage} alt={partnerName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                 </div>
             </motion.div>
           )}

           <button 
            onClick={calculate}
            disabled={!partnerName || !partnerDob || analyzing}
            className="w-full bg-gradient-to-r from-mystic-purple to-cosmic-gold text-white font-bold uppercase tracking-widest py-3.5 rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
           >
             {analyzing ? <><Sparkles className="w-4 h-4 animate-spin"/> {t('crush.calculating', 'Calculating Matrix...')}</> : t('crush.btn', 'Synthesize Alignment (1 Token)')}
           </button>
        </div>
      )}
    </motion.div>
  );
}
