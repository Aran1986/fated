import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Stars, ArrowRight, User } from 'lucide-react';

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '', email: '', password: '', birthDate: '', birthTime: '', birthPlace: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    if (!formData.fullName || !formData.email || !formData.password) {
      alert("Please fill out your name, email, and password to continue.");
      return;
    }
    setStep(step + 1);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      alert("Please enter your email and password.");
      return;
    }
    setIsLoading(true);
    try {
      // Simulate login for now
      localStorage.setItem('astralUserId', "test_user_id");
      navigate('/chart');
    } catch(err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.birthDate || !formData.birthTime || !formData.birthPlace) {
      alert("Please select your complete date and time of birth, and enter your city.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('astralUserId', data.user?.id || "test_user_id");
        navigate('/chart');
      } else {
        alert(data.error || "Registration failed.");
      }
    } catch (err) {
      console.error(err);
      alert("Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen p-6 relative">
      <div className="absolute top-0 inset-x-0 h-64 bg-mystic-purple/10 blur-[100px] pointer-events-none rounded-full" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full z-10"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-mystic-purple/20 mb-4">
            <Stars className="text-mystic-purple w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">Discover Your Cosmos</h1>
          <p className="text-gray-400">Enter your precise birth details to align the stars.</p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Name (for registration)</label>
                <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors"
                  placeholder="Your full name" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors"
                  placeholder="you@universe.com" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Password</label>
                <input required type="password" name="password" value={formData.password} onChange={handleChange} 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors"
                  placeholder="••••••••" />
              </div>
              
              <div className="flex gap-3 mt-6">
                <button type="submit" disabled={isLoading}
                  className="bg-white/5 text-white font-medium px-4 py-3.5 rounded-xl hover:bg-white/10 transition-all flex-1">
                  Sign In
                </button>
                <button type="button" onClick={handleNext}
                  className="bg-mystic-purple text-white font-medium py-3.5 rounded-xl hover:bg-mystic-purple/90 transition-all flex-[2] flex items-center justify-center gap-2 group">
                  Register
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Date of Birth</label>
                <div className="flex gap-2">
                  <select 
                    defaultValue=""
                    onChange={(e) => setFormData(p => ({ ...p, birthDate: `${p.birthDate.split('-')[0] || '2000'}-${p.birthDate.split('-')[1] || '01'}-${e.target.value.padStart(2, '0')}` }))}
                    className="w-1/3 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
                    required
                  >
                    <option value="" disabled>Day</option>
                    {Array.from({ length: 31 }).map((_, i) => (
                      <option key={i+1} value={i+1}>{i+1}</option>
                    ))}
                  </select>
                  <select 
                    defaultValue=""
                    onChange={(e) => setFormData(p => ({ ...p, birthDate: `${p.birthDate.split('-')[0] || '2000'}-${e.target.value.padStart(2, '0')}-${p.birthDate.split('-')[2] || '01'}` }))}
                    className="w-1/3 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
                    required
                  >
                    <option value="" disabled>Month</option>
                    {Array.from({ length: 12 }).map((_, i) => (
                      <option key={i+1} value={i+1}>{i+1}</option>
                    ))}
                  </select>
                  <select 
                    defaultValue=""
                    onChange={(e) => setFormData(p => ({ ...p, birthDate: `${e.target.value}-${p.birthDate.split('-')[1] || '01'}-${p.birthDate.split('-')[2] || '01'}` }))}
                    className="w-1/3 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
                    required
                  >
                    <option value="" disabled>Year</option>
                    {Array.from({ length: 100 }).map((_, i) => {
                      const year = new Date().getFullYear() - 18 - i;
                      return <option key={year} value={year}>{year}</option>;
                    })}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Exact Time (24 Hour)</label>
                <div className="flex gap-2">
                  <select 
                    defaultValue=""
                    name="birthHour" 
                    onChange={(e) => setFormData(p => ({ ...p, birthTime: `${e.target.value}:${p.birthTime.split(':')[1] || '00'}` }))}
                    className="w-1/2 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
                    required
                  >
                    <option value="" disabled>Hour</option>
                    {Array.from({ length: 24 }).map((_, i) => (
                      <option key={i} value={i.toString().padStart(2, '0')}>{i.toString().padStart(2, '0')}</option>
                    ))}
                  </select>
                  <select 
                    defaultValue=""
                    name="birthMinute" 
                    onChange={(e) => setFormData(p => ({ ...p, birthTime: `${p.birthTime.split(':')[0] || '12'}:${e.target.value}` }))}
                    className="w-1/2 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
                    required
                  >
                    <option value="" disabled>Minute</option>
                    {Array.from({ length: 60 }).map((_, i) => (
                      <option key={i} value={i.toString().padStart(2, '0')}>{i.toString().padStart(2, '0')}</option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-mystic-purple mt-2 opacity-80">Crucial for Ascendant accuracy.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">City of Birth</label>
                <input required type="text" name="birthPlace" value={formData.birthPlace} onChange={handleChange} 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors"
                  placeholder="e.g. Los Angeles, CA" />
              </div>
              
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setStep(1)}
                  className="bg-white/5 text-white font-medium px-4 py-3.5 rounded-xl hover:bg-white/10 transition-all">
                  Back
                </button>
                <button type="submit" disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-mystic-purple to-cosmic-gold text-white font-medium py-3.5 rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2">
                  {isLoading ? 'Calculating Engine...' : 'Calculate Chart'}
                </button>
              </div>
            </motion.div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
