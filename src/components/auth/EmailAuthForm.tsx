import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import TextInput from '../ui/TextInput';
import Button from '../ui/Button';

export interface EmailAuthFormProps {
  key?: React.Key;
  formData: {
    fullName?: string;
    email: string;
    password?: string;
  };
  isRegister?: boolean;
  isLoading?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onToggleMode: () => void;
}

export default function EmailAuthForm({ 
  formData, 
  isRegister = true, 
  isLoading = false,
  onChange, 
  onSubmit,
  onToggleMode
}: EmailAuthFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <motion.div 
        initial={{ opacity: 0, x: isRegister ? -20 : 20 }} 
        animate={{ opacity: 1, x: 0 }} 
        exit={{ opacity: 0, x: isRegister ? 20 : -20 }}
        className="space-y-4"
      >
        {isRegister && (
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Name</label>
            <TextInput 
              type="text" 
              name="fullName" 
              value={formData.fullName || ''} 
              onChange={onChange} 
              placeholder="Your full name" 
              required
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email</label>
          <TextInput 
            required 
            type="email" 
            name="email" 
            value={formData.email} 
            onChange={onChange} 
            placeholder="you@universe.com" 
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Password</label>
          <TextInput 
            required 
            type="password" 
            name="password" 
            value={formData.password || ''} 
            onChange={onChange} 
            placeholder="••••••••" 
          />
        </div>
        
        <div className="flex gap-3 mt-6">
          <Button 
            type="button" 
            onClick={onToggleMode}
            disabled={isLoading}
            variant="glass"
            className="flex-1"
          >
            {isRegister ? 'Sign In' : 'Register'}
          </Button>
          <Button 
            type="submit" 
            disabled={isLoading}
            variant="primary"
            className="flex-[2] flex items-center justify-center gap-2 group"
          >
            {isLoading ? 'Processing...' : (isRegister ? 'Continue' : 'Sign In')}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </motion.div>
    </form>
  );
}
