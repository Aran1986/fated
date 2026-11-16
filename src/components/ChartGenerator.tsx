import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun, Sunrise, Sparkles, Star, Map, Hash, X, Orbit, Send, RefreshCw, MoveUpRight, Zap, Users, Heart } from 'lucide-react';
import NatalChartRenderer from './astrology/NatalChartRenderer';
import PlanetPlacementsList, { Placement } from './astrology/PlanetPlacementsList';
import TimeframeTabs from './astrology/TimeframeTabs';
import HoroscopePassage from './astrology/HoroscopePassage';
import TarotDeckView from './astrology/TarotDeckView';
import SynastryComparison from './astrology/SynastryComparison';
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
           {activeTab === 'tarot' && <TarotDeckView key="tarot" />}
           {activeTab === 'oracle' && <OracleTab key="oracle" />}
           {activeTab === 'synastry' && <SynastryComparison key="synastry" />}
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
    const userId = localStorage.getItem('astralUserId') || 'guest_user';
    fetch('/api/chart/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, locale, dateOfBirth: localStorage.getItem('astralDOB') || undefined })
    })
      .then(res => res.json())
      .then(data => setCalendarData(data.data))
      .catch(() => {});
  }, [locale]);

  if (!calendarData) return <div className="text-center py-10 opacity-50"><Sparkles className="w-8 h-8 animate-spin mx-auto mb-2 text-cosmic-gold"/>{t('calendar.aligning', 'Aligning Timeline...')}</div>;

  const sections = ['daily', 'weekly', 'monthly', 'yearly'];
  
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      {/* Tab Selectors */}
      <TimeframeTabs sections={sections} activeSection={activeSection} onSelect={setActiveSection} />

      <HoroscopePassage 
        activeSectionId={activeSection}
        title={t(`calendar.title.${activeSection}`, calendarData[activeSection].title)}
        content={calendarData[activeSection].content}
      />
    </motion.div>
  );
}

function DeepChartTab() {
  const [deepData, setDeepData] = useState<any>(null);
  const [activeSection, setActiveSection] = useState('core');
  const { t, locale } = useLanguage();

  useEffect(() => {
    const userId = localStorage.getItem('astralUserId') || 'guest_user';
    const dob = localStorage.getItem('astralDOB') || '2000-01-01';
    const time = localStorage.getItem('astralTime') || '12:00';
    fetch(`/api/chart/deep?locale=${locale}&userId=${userId}&dob=${dob}&time=${time}`)
      .then(res => res.json())
      .then(data => setDeepData(data.data))
      .catch(() => {});
  }, [locale]);

  if (!deepData) return <div className="text-center py-10 opacity-50"><Sparkles className="w-8 h-8 animate-spin mx-auto mb-2 text-cosmic-gold"/>{t('deep.loading', 'Loading Matrix...')}</div>;

  const sections = ['core', 'shadow', 'career', 'romantic'];

  const sampleAspects = [
    { p1: 45, p2: 135, color: '#ff6b6b' }, // Square
    { p1: 135, p2: 240, color: '#4ecdc4' }, // Trine
    { p1: 240, p2: 45, color: '#ffe66d' }, // Opposition
    { p1: 10, p2: 190, color: '#9d4edd' }, // Conjunction
    { p1: 80, p2: 300, color: '#ff6b6b' }
  ];

  const samplePlanets = [
    { angle: 45, label: '☉', color: '#ffd700' }, // Sun
    { angle: 135, label: '☽', color: '#93c5fd' }, // Moon
    { angle: 240, label: '☿', color: '#c084fc' }, // Mercury
    { angle: 10, label: '♀', color: '#f472b6' }, // Venus
    { angle: 190, label: '♂', color: '#ef4444' }, // Mars
    { angle: 80, label: '♃', color: '#fcd34d' }, // Jupiter
    { angle: 300, label: '♄', color: '#9ca3af' }, // Saturn
  ];

  const samplePlacements: Placement[] = [
    { planet: 'Sun', sign: (localStorage.getItem('astralSunSign') || 'Taurus').replace(/^\w/, c => c.toUpperCase()), house: 1, degree: '12° 44\'' },
    { planet: 'Moon', sign: (localStorage.getItem('astralMoonSign') || 'Cancer').replace(/^\w/, c => c.toUpperCase()), house: 3, degree: '04° 11\'' },
    { planet: 'Ascendant', sign: (localStorage.getItem('astralRisingSign') || 'Leo').replace(/^\w/, c => c.toUpperCase()), house: 1, degree: '00° 00\'' },
    { planet: 'Mercury', sign: 'Gemini', house: 2, degree: '29° 52\'' },
    { planet: 'Venus', sign: 'Aries', house: 12, degree: '18° 03\'', isRetrograde: true },
    { planet: 'Mars', sign: 'Leo', house: 4, degree: '01° 22\'' },
  ];
  
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      {/* Visual Chart Section */}
      <div className="bg-[#1a1a24] border border-white/5 rounded-3xl p-6 flex flex-col items-center cosmic-border relative overflow-hidden mb-6 mt-2">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(157,78,221,0.05)_0%,transparent_70%)] pointer-events-none" />
        <h2 className="text-sm font-bold tracking-widest text-cosmic-gold uppercase mb-6 z-10 w-full text-center">{t('deep.natalTitle', 'Natal Birth Chart')}</h2>
        
        <NatalChartRenderer size={window.innerWidth > 400 ? 360 : Math.max(window.innerWidth - 60, 300)} lines={sampleAspects} planets={samplePlanets} />
        
        {/* Chart Legend */}
        <div className="w-full mt-6 grid grid-cols-2 gap-4 z-10 bg-black/30 p-4 rounded-2xl border border-white/5">
          <div>
             <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">{t('deep.legendPlanets', 'Planets')}</h4>
             <ul className="text-[11px] text-gray-300 space-y-1.5 font-serif">
               <li><span className="text-[#ffd700] font-sans font-bold">☉</span> {t('planet.sun', 'Sun')}: {t('deep.identity', 'Identity')}</li>
               <li><span className="text-[#93c5fd] font-sans font-bold">☽</span> {t('planet.moon', 'Moon')}: {t('deep.emotions', 'Emotions')}</li>
               <li><span className="text-[#c084fc] font-sans font-bold">☿</span> {t('planet.mercury', 'Mercury')}: {t('deep.intellect', 'Intellect')}</li>
               <li><span className="text-[#f472b6] font-sans font-bold">♀</span> {t('planet.venus', 'Venus')}: {t('deep.love', 'Love')}</li>
               <li><span className="text-[#ef4444] font-sans font-bold">♂</span> {t('planet.mars', 'Mars')}: {t('deep.action', 'Action')}</li>
               <li><span className="text-[#fcd34d] font-sans font-bold">♃</span> {t('planet.jupiter', 'Jupiter')}: {t('deep.growth', 'Growth')}</li>
               <li><span className="text-[#9ca3af] font-sans font-bold">♄</span> {t('planet.saturn', 'Saturn')}: {t('deep.structure', 'Structure')}</li>
             </ul>
          </div>
          <div>
             <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">{t('deep.legendAspects', 'Aspects (Lines)')}</h4>
             <ul className="text-[11px] text-gray-300 space-y-1.5 font-serif mb-3">
               <li className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#4ecdc4] inline-block"></span> {t('deep.trine', 'Trine')}</li>
               <li className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#ff6b6b] inline-block"></span> {t('deep.square', 'Square')}</li>
               <li className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#ffe66d] inline-block"></span> {t('deep.oppose', 'Oppose')}</li>
               <li className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#9d4edd] inline-block"></span> {t('deep.conjunct', 'Conjunct')}</li>
             </ul>
             <h4 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">{t('deep.legendZodiac', 'Zodiac Ring')}</h4>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <PlanetPlacementsList placements={samplePlacements} />
      </div>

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
  const [messages, setMessages] = useState<{role: 'user'|'oracle', text: string, type?: 'question' | 'normal', isAttunement?: boolean, payload?: any}[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [freeMessageUsed, setFreeMessageUsed] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const getUserId = () => localStorage.getItem('astralUserId') || 'guest_user';
  const getUserProfile = () => ({
    dob: localStorage.getItem('astralDOB') || '',
    sunSign: localStorage.getItem('astralSunSign') || '',
    moonSign: localStorage.getItem('astralMoonSign') || '',
    risingSign: localStorage.getItem('astralRisingSign') || '',
  });
  
  useEffect(() => {
    // Initial connect sequence
    const initConnect = async () => {
      try {
        const userId = getUserId();
        const res = await fetch(`/api/oracle/connect?lang=${locale}&userId=${userId}`);
        const data = await res.json();
        
        setIsTyping(false);
        if (data.question) {
           setMessages([{
             role: 'oracle', 
             text: data.message, 
             type: 'question', 
             payload: data.question 
           }]);
        } else {
           setMessages([{
             role: 'oracle', 
             text: data.message || t('oracle.welcome', "Welcome, seeker. I have analyzed your planetary transits. What guidance do you seek today?"), 
             type: 'normal' 
           }]);
        }
      } catch (err) {
        setIsTyping(false);
        setMessages([{
          role: 'oracle', 
          text: t('oracle.disruption', "The stars are silent right now. Try again later."), 
          type: 'normal' 
        }]);
      }
    };
    initConnect();
  }, [locale]);

  const sendQuestionAnswer = async (score: number, question: any) => {
    const opt = question.options.find((o: any) => o.score === score);
    const answerLabel = opt?.label || String(score);
    const userId = getUserId();

    // Optimistic UI update
    setMessages(p => {
       const newM = [...p];
       newM.push({ role: 'user', text: answerLabel, type: 'normal', isAttunement: true });
       newM.push({ role: 'oracle', text: '', type: 'normal', isAttunement: true });
       return newM;
    });
    setIsTyping(true);
    
    try {
      const res = await fetch('/api/oracle/chat', {
        method: 'POST',
        headers: { 
           'Content-Type': 'application/json',
           'user_locale': locale,
           'x-user-locale': locale
        },
        body: JSON.stringify({ 
          message: answerLabel,
          isAttunement: true,
          userId,
          userLocale: locale,
          userProfile: getUserProfile(),
        })
      });
      // Record directly to Oracle's answer endpoint
      fetch('/api/oracle/answer', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
            userId,
            question_core_id: question.question_core_id,
            variant_id: question.variant_id,
            selected_score: score,
            response_latency_ms: 1000,
            device_battery_pct: 100
         })
      }).catch(() => {});

      const data = await res.json();
      if (typeof data.freeMessageUsed === 'boolean') {
        setFreeMessageUsed(data.freeMessageUsed);
      }
      setMessages(p => {
         const newM = [...p];
         newM[newM.length - 1].text = data.response || t('oracle.welcome', "Vibrations aligned. Ask me anything.");
         return newM;
      });
    } catch {
       setMessages(p => {
         const newM = [...p];
         newM[newM.length - 1].text = t('oracle.disruption', "A cosmic disruption occurred.");
         return newM;
      });
    }
    setIsTyping(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;
    const userMessage = input.trim();
    const userId = getUserId();
    const recentHistory = messages
      .filter(m => m.text && m.text.trim())
      .slice(-8)
      .map(m => ({ role: m.role, text: m.text, isAttunement: Boolean(m.isAttunement) }));

    setMessages(p => [...p, { role: 'user', text: userMessage, type: 'normal' }, { role: 'oracle', text: '', type: 'normal' }]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch('/api/oracle/chat', {
        method: 'POST',
        headers: { 
           'Content-Type': 'application/json',
           'user_locale': locale,
           'x-user-locale': locale
        },
        body: JSON.stringify({
          message: userMessage,
          userId,
          userLocale: locale,
          userProfile: getUserProfile(),
          history: recentHistory
        })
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
      
      const data = await res.json();
      if (typeof data.freeMessageUsed === 'boolean') {
        setFreeMessageUsed(data.freeMessageUsed);
      }
      window.dispatchEvent(new Event('stardust-update'));
      setMessages(p => {
         const newM = [...p];
         newM[newM.length - 1].text = data.response || t('oracle.disruption', "A cosmic disruption occurred.");
         return newM;
      });
    } catch {
      setMessages(p => {
         const newM = [...p];
         newM[newM.length - 1].text = t('oracle.disruption', "A cosmic disruption occurred.");
         return newM;
      });
    }
    setIsTyping(false);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const costHint = !freeMessageUsed
    ? (locale.startsWith('fa') ? 'پیام اول رایگان است • از پیام دوم ۱ استارداست' : 'First message is free • 1 Stardust per message after')
    : t('oracle.cost', '1 Stardust per message');

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-[70vh] bg-black/20 border border-white/5 rounded-2xl p-4 mt-2">
       <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2">
         {messages.map((m, i) => {
           const isLastMessage = i === messages.length - 1;
           const textToShow = (m.role === 'oracle' && (!isTyping || !isLastMessage)) ? deduplicateClientResponse(m.text) : m.text;
           return (
             <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className="flex flex-col gap-2 max-w-[85%]">
                  <div dir="auto" className={`p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-mystic-purple text-white shadow-md rounded-br-sm' : 'bg-white/10 text-gray-200 border border-white/5 shadow-sm rounded-bl-sm font-serif'} ${!textToShow ? 'hidden' : ''}`}>
                     {textToShow}
                  </div>
                  {m.type === 'question' && m.payload && isLastMessage && !isTyping && (
                     <div dir="auto" className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3 mt-1">
                       <p className="text-sm font-medium text-cosmic-gold italic">{m.payload.text}</p>
                       <div className="flex flex-col gap-2">
                         {m.payload.options.map((opt:any, idx:number) => (
                           <button 
                             key={idx} 
                             onClick={() => sendQuestionAnswer(opt.score, m.payload)}
                             className="py-2 px-3 bg-black/30 hover:bg-mystic-purple/30 border border-white/5 hover:border-mystic-purple/50 rounded-lg text-xs font-semibold uppercase tracking-wider text-white transition-colors"
                           >
                             {opt.label}
                           </button>
                         ))}
                       </div>
                     </div>
                  )}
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
           dir="auto"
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
       <p className="text-center text-[10px] text-gray-500 mt-2">{costHint}</p>
    </motion.div>
  );
}


