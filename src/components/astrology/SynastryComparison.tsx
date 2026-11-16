import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function SynastryComparison() {
  const { t, locale } = useLanguage();
  const [activeTab, setActiveTab] = useState<'details' | 'personality'>('details');
  const [partnerName, setPartnerName] = useState("");
  const [partnerDob, setPartnerDob] = useState("");
  const [isAutoDob, setIsAutoDob] = useState(false);
  const [hasSelectedSuggestion, setHasSelectedSuggestion] = useState(false);
  const [partnerImage, setPartnerImage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  const [personalityQuestion, setPersonalityQuestion] = useState<any>(null);

  useEffect(() => {
    if (personalityQuestion) {
      setPersonalityQuestion(null);
    }
  }, [locale]);

  // Debounced Multilingual Celebrity Search
  useEffect(() => {
    const query = partnerName.trim();
    if (query.length < 2 || hasSelectedSuggestion) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/autocomplete/celebrity', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-locale': locale,
          },
          body: JSON.stringify({ query, locale }),
          signal: controller.signal,
        });
        if (!res.ok) {
          setSuggestions([]);
          return;
        }
        const data = await res.json().catch(() => ({ results: [] }));
        if (!controller.signal.aborted) {
          setSuggestions(Array.isArray(data.results) ? data.results : []);
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [partnerName, hasSelectedSuggestion, locale]);

  const fetchPersonalityQuestion = async () => {
    setAnalyzing(true);
    try {
      const userId = localStorage.getItem('astralUserId') || 'anonymous';
      const res = await fetch(`/api/cosmos/crush/personality-question?lang=${locale}&userId=${userId}`);
      const data = await res.json();
      if (data.question) {
        setPersonalityQuestion(data.question);
      }
    } catch (e) {
      console.error(e);
    }
    setAnalyzing(false);
  };

  const handlePersonalityAnswer = async (score: number) => {
    setAnalyzing(true);
    try {
      const userId = localStorage.getItem('astralUserId') || 'anonymous';
      const res = await fetch('/api/cosmos/crush/personality-match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-locale': locale,
        },
        body: JSON.stringify({
          userId,
          locale,
          question_core_id: personalityQuestion.question_core_id,
          variant_id: personalityQuestion.variant_id,
          selected_score: score,
          response_latency_ms: 1500,
          device_battery_pct: 100,
        }),
      });
      const data = await res.json();
      if (data.celebName) {
        setResult({
          score: data.score,
          text:
            data.text ||
            (locale.startsWith('fa')
              ? `بر اساس ویژگی‌های شخصیتی تو، بیشترین هماهنگی را با ${data.celebName} داری.`
              : `Based on your deeper psychological alignment, your frequency closely mirrors ${data.celebName}.`),
          celebName: data.celebName,
          type: 'personality',
        });
        setPartnerName(data.celebName);
        setPartnerImage(null);
        setPersonalityQuestion(null);
      }
    } catch (e) {
      console.error(e);
    }
    setAnalyzing(false);
  };

  const selectSuggestion = (sug: any) => {
    setHasSelectedSuggestion(true);
    setPartnerName(sug.name);
    if (sug.dob) {
      setPartnerDob(sug.dob);
      setIsAutoDob(true);
    }
    setPartnerImage(sug.image || null);
    setSuggestions([]);
    setSearchMessage(null);
  };

  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPartnerDob(e.target.value);
    setIsAutoDob(false);
    setSearchMessage(null);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPartnerName(val);
    setHasSelectedSuggestion(false);
    setPartnerImage(null);
    setSearchMessage(null);
    if (isAutoDob) {
      setPartnerDob("");
      setIsAutoDob(false);
    }
  };

  const calculate = async () => {
    const trimmedName = partnerName.trim();
    if (!trimmedName) return;

    setAnalyzing(true);
    setSearchMessage(null);

    try {
      let dobToUse = partnerDob.trim();
      let imageToUse = partnerImage;

      // If user typed a name without knowing/entering DOB, try resolving the celebrity's DOB automatically
      if (!dobToUse) {
        let topMatch = suggestions[0];
        if (!topMatch) {
          const autoRes = await fetch('/api/autocomplete/celebrity', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-user-locale': locale,
            },
            body: JSON.stringify({ query: trimmedName, locale }),
          });
          if (autoRes.ok) {
            const autoData = await autoRes.json().catch(() => ({ results: [] }));
            topMatch = autoData?.results?.[0];
          }
        }

        if (topMatch?.dob) {
          dobToUse = topMatch.dob;
          imageToUse = topMatch.image || imageToUse;
          setPartnerDob(topMatch.dob);
          setIsAutoDob(true);
          setHasSelectedSuggestion(true);
          if (topMatch.image) setPartnerImage(topMatch.image);
          setSuggestions([]);
        } else {
          setSearchMessage(
            locale.startsWith('fa')
              ? 'تاریخ تولد این شخص پیدا نشد؛ لطفاً تاریخ تولد را دستی وارد کنید.'
              : 'Birth date not found automatically — please enter their birth date below.'
          );
          setAnalyzing(false);
          return;
        }
      }

      const userId = localStorage.getItem('astralUserId') || 'guest_user';
      const userDob = localStorage.getItem('astralDOB') || '';
      const userSunSign = localStorage.getItem('astralSunSign') || '';
      const res = await fetch('/api/cosmos/crush/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-locale': locale,
        },
        body: JSON.stringify({
          userId,
          partnerName: trimmedName,
          partnerDob: dobToUse,
          partnerImage: imageToUse,
          userDob,
          userSunSign,
          locale,
        }),
      });
      const data = await res.json();
      window.dispatchEvent(new Event('stardust-update'));
      if (!res.ok) {
        setSearchMessage(data.error || 'Failed to calculate.');
      } else {
        setResult({ ...data, type: 'details' });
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
          <h2 className="font-display text-lg font-bold mb-4 text-cosmic-gold uppercase tracking-wider">
            {t('synastry.result.title', 'Soul Frequency')}
          </h2>

          {partnerImage && result.type === 'details' && (
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full border-2 border-cosmic-gold/50 overflow-hidden shadow-lg object-cover">
                <img src={partnerImage} alt={partnerName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            </div>
          )}

          {result.type === 'details' && result.userSign && result.partnerSign && (
            <p className="text-xs text-gray-400 mb-3 tracking-wide">
              {result.userSign} × {result.partnerSign}
            </p>
          )}

          {result.type === 'personality' && (
            <div className="mb-4">
              <h3 className="text-xl font-display font-medium text-white mb-1">{result.celebName}</h3>
            </div>
          )}

          <div className="flex justify-center items-center mb-6">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-cosmic-gold/30 rounded-full animate-pulse"></div>
              <div className="absolute inset-2 border-4 border-dashed border-mystic-purple/50 rounded-full animate-[spin_10s_linear_infinite]"></div>
              <span className="font-display font-black text-4xl text-white drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]">
                {result.score}%
              </span>
            </div>
          </div>

          <p dir="auto" className="text-sm text-gray-300 leading-relaxed font-serif italic mb-6">
            {result.text}
          </p>

          <button
            onClick={() => {
              setResult(null);
              setPartnerImage(null);
              setPartnerName("");
              setPartnerDob("");
              setIsAutoDob(false);
              setHasSelectedSuggestion(false);
              setSuggestions([]);
              setSearchMessage(null);
            }}
            className="w-full py-3 bg-white/5 border border-white/10 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white/10"
          >
            {t('crush.try', 'Try Another')}
          </button>
        </div>
      ) : (
        <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-6">
          <h2 className="font-display font-bold text-center text-lg mb-2">{t('crush.title', 'Crush Synastry Test')}</h2>
          <p className="text-xs text-center text-gray-400 mb-6 font-serif">
            {t('crush.subtitle', 'Calculate your alignment either by known entity details or deep psychological profiling.')}
          </p>

          <div className="flex bg-black/40 p-1 rounded-full mb-6">
            <button
              onClick={() => setActiveTab('details')}
              className={`flex-1 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors ${
                activeTab === 'details' ? 'bg-white/10 text-cosmic-gold' : 'text-gray-500 hover:text-white'
              }`}
            >
              {t('crush.byDetails', 'By Details')}
            </button>
            <button
              onClick={() => setActiveTab('personality')}
              className={`flex-1 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors ${
                activeTab === 'personality' ? 'bg-white/10 text-mystic-purple' : 'text-gray-500 hover:text-white'
              }`}
            >
              {t('crush.byPersonality', 'By Personality')}
            </button>
          </div>

          {activeTab === 'details' && (
            <>
              <div className="space-y-4 mb-6 relative">
                <div className="relative">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">
                    {t('crush.name', 'Entity Name')}
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    value={partnerName}
                    onChange={handleNameChange}
                    placeholder={t('crush.namePlaceholder', 'e.g. Taylor Swift')}
                    className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors mt-1"
                  />
                  {(suggestions.length > 0 || isSearching) && (
                    <div className="absolute top-full mt-1 w-full z-50 bg-[#1a1a24] border border-white/10 rounded-xl overflow-hidden shadow-xl max-h-64 overflow-y-auto">
                      {isSearching && suggestions.length === 0 ? (
                        <div className="p-3 text-xs text-gray-400 flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5 animate-spin text-cosmic-gold" />
                          <span>{locale.startsWith('fa') ? 'در حال جستجو...' : 'Searching...'}</span>
                        </div>
                      ) : (
                        suggestions.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => selectSuggestion(s)}
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-white/5 transition-colors"
                          >
                            <img
                              src={s.image}
                              alt={s.name}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full border border-white/20 object-cover shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p dir="auto" className="text-sm text-white font-medium truncate">{s.name}</p>
                              <p className="text-xs text-gray-500">{s.dob}</p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">
                    {t('crush.dob', 'Birth Date')}
                  </label>
                  <input
                    type={partnerDob ? 'date' : 'text'}
                    onFocus={(e) => {
                      e.target.type = 'date';
                    }}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = 'text';
                    }}
                    placeholder={t('crush.dateFormatPlaceholder', 'YYYY-MM-DD')}
                    value={partnerDob}
                    onChange={handleDobChange}
                    className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors mt-1 [&::-webkit-calendar-picker-indicator]:invert"
                  />
                </div>
                {searchMessage && (
                  <p dir="auto" className="text-xs text-amber-400 px-1">
                    {searchMessage}
                  </p>
                )}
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
                disabled={!partnerName.trim() || analyzing}
                className="w-full bg-gradient-to-r from-mystic-purple to-cosmic-gold text-white font-bold uppercase tracking-widest py-3.5 rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {analyzing ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" /> {t('crush.calculating', 'Calculating Matrix...')}
                  </>
                ) : (
                  t('crush.btn', 'Synthesize Alignment (1 Token)')
                )}
              </button>
            </>
          )}

          {activeTab === 'personality' && (
            <div className="flex flex-col items-center justify-center p-4">
              {!personalityQuestion ? (
                <button
                  onClick={fetchPersonalityQuestion}
                  disabled={analyzing}
                  className="w-full bg-mystic-purple/20 border border-mystic-purple/50 text-mystic-purple hover:bg-mystic-purple/30 font-bold uppercase tracking-widest py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {analyzing ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" /> {t('crush.fetching', 'Fetching...')}
                    </>
                  ) : (
                    t('crush.startProfiling', 'Start Psychological Profiling')
                  )}
                </button>
              ) : (
                <div className="w-full text-center">
                  <div className="bg-white/5 p-5 rounded-2xl border border-white/10 mb-6">
                    <p dir="auto" className="text-white font-serif leading-relaxed italic">"{personalityQuestion.text}"</p>
                  </div>
                  <div className="space-y-3">
                    {personalityQuestion.options.map((opt: any, i: number) => (
                      <button
                        key={i}
                        disabled={analyzing}
                        onClick={() => handlePersonalityAnswer(opt.score)}
                        className="w-full py-3 bg-black/40 border border-white/5 hover:border-mystic-purple/50 rounded-xl text-sm text-gray-300 font-medium transition-colors"
                      >
                        {opt.labelKey ? t(opt.labelKey, opt.label) : opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-[10px] text-gray-500 mt-4 px-2 uppercase tracking-widest text-center">
                {t('crush.profilingNote', 'Answer honestly. Repeated interactions will refine your profile and match you to a celebrity soulmate.')}
              </p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
