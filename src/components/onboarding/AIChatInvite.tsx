import { useLanguage } from '../../contexts/LanguageContext';
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sparkles, MessageCircle, ArrowRight } from 'lucide-react';
import LanguageDropdown from '../ui/LanguageDropdown';

export default function AIChatInvite() {
  const { t } = useLanguage();

  const { code } = useParams();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(0);
  const [messages, setMessages] = useState<{sender: 'ai' | 'user', text: string}[]>([
    { sender: 'ai', text: t('invite.aiHello', "Hello... I sense a unique signature in your cosmic aura. I am the Astral Oracle.") },
    { sender: 'ai', text: t('invite.aiAskName', "A friend sensed our realms should cross. Tell me, what is your name?") }
  ]);
  const [inputVal, setInputVal] = useState("");
  
  // Data harvested smoothly
  const [userData, setUserData] = useState({ name: '', birthDate: '', time: '', color: '' });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const newMsgs = [...messages, { sender: 'user' as const, text: inputVal }];
    setMessages(newMsgs);
    setInputVal("");

    setTimeout(() => {
      progressFlow(newMsgs);
    }, 1000);
  };

  const progressFlow = (currentMsgs: {sender: 'ai' | 'user', text: string}[]) => {
    const lastUserMsg = currentMsgs[currentMsgs.length - 1].text;
    
    if (step === 0) {
      setUserData(prev => ({ ...prev, name: lastUserMsg }));
      setMessages(prev => [...prev, { sender: 'ai', text: t('invite.aiAskDate', `Ah, {name}. A name carrying hidden frequencies. Now, tell me the exact date you descended into this vessel? (YYYY-MM-DD)`).replace('{name}', lastUserMsg) }]);
      setStep(1);
    } else if (step === 1) {
      setUserData(prev => ({ ...prev, birthDate: lastUserMsg }));
      setMessages(prev => [...prev, { sender: 'ai', text: t('invite.aiAskTime', "Fascinating planetary alignments that day. And at what precise time did you take your first breath? (HH:MM) - if unknown, guess your morning/night feeling.") }]);
      setStep(2);
    } else if (step === 2) {
      setUserData(prev => ({ ...prev, time: lastUserMsg }));
      setMessages(prev => [...prev, { sender: 'ai', text: t('invite.aiAskColor', "Finally, without thinking... what color comes to your mind when you close your eyes and seek peace?") }]);
      setStep(3);
    } else if (step === 3) {
      setUserData(prev => ({ ...prev, color: lastUserMsg }));
      setMessages(prev => [...prev, 
        { sender: 'ai', text: t('invite.aiCompiling', `I am compiling your matrix...`) },
        { sender: 'ai', text: t('invite.aiReveal', `Your birth configuration combined with the psychological anchor of {color} reveals a shadow self that is powerfully creative, yet often hesitant to claim its throne.`).replace('{color}', lastUserMsg) },
        { sender: 'ai', text: t('invite.aiFinal', `Your journey requires unlocking this potential. Your friend invited you to see your full deep-matrix chart, and to find the souls mathematically bound to it.`) }
      ]);
      setStep(4);
    }
  };

  const confirmAndSignup = () => {
    navigate(`/onboarding?ref=${code}&name=${encodeURIComponent(userData.name)}&date=${encodeURIComponent(userData.birthDate)}&time=${encodeURIComponent(userData.time)}`);
  };

  return (
    <div className="flex flex-col h-full bg-black text-white relative overflow-hidden font-serif">
      <div className="absolute top-4 right-4 z-50">
        <LanguageDropdown />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(157,78,221,0.1)_0%,transparent_80%)] pointer-events-none" />
      
      <div className="p-6 text-center z-10 border-b border-white/5 bg-black/50 backdrop-blur-md pb-4 pt-10">
        <Sparkles className="w-6 h-6 text-cosmic-gold mx-auto mb-2 text-glow" />
        <h1 className="text-xl font-display font-medium tracking-widest text-mystic-purple">{t("onboard.gateway", "Astral Gateway")}</h1>
        <p className="text-xs text-gray-500 tracking-wider">{t("onboard.secureConn", "Secure Encrypted Connection")}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 z-10">
        {messages.map((msg, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`max-w-[80%] p-4 rounded-2xl ${msg.sender === 'ai' ? 'self-start bg-mystic-purple/10 border border-mystic-purple/20' : 'self-end bg-white/10 border border-white/5'}`}
          >
            {msg.text}
          </motion.div>
        ))}
        {step === 4 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex justify-center">
            <button 
              onClick={confirmAndSignup}
              className="bg-cosmic-gold text-black font-bold py-3 px-8 rounded-full flex items-center gap-2 hover:bg-yellow-400 transition-all font-sans"
            >
              Reveal My Destiny <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </div>

      {step < 4 && (
        <form onSubmit={handleSend} className="p-4 z-10 bg-black/50 pb-8">
          <div className="relative">
            <input 
              type="text"
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              placeholder="Communicate with the Oracle..."
              className="w-full bg-[#1a1a24] border border-white/10 rounded-full py-3 px-5 text-sm text-white focus:outline-none focus:border-mystic-purple/50 font-sans"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-mystic-purple rounded-full">
               <MessageCircle className="w-4 h-4 text-white" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
