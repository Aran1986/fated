import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, Loader2 } from 'lucide-react';
import QRCode from 'react-qr-code';

interface SolanaPayModalProps {
  isOpen: boolean;
  onClose: () => void;
  amountUSD: number;
  userId: string;
}

type TokenType = 'USDC' | 'SOL' | 'ARP_CASH' | 'ARP_GOLD';

export default function SolanaPayModal({ isOpen, onClose, amountUSD, userId }: SolanaPayModalProps) {
  const [tokenType, setTokenType] = useState<TokenType>('USDC');
  const [qrUrl, setQrUrl] = useState('');
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<'pending' | 'success' | 'failed'>('pending');
  const [warning, setWarning] = useState('');

  useEffect(() => {
    if (isOpen) {
      generatePayment();
    } else {
      setQrUrl('');
      setReference('');
      setStatus('pending');
      setWarning('');
    }
  }, [isOpen, tokenType, amountUSD]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    let isMounted = true;
    let inFlight = false;
    if (qrUrl && status === 'pending' && !warning) {
      interval = setInterval(async () => {
        if (!isMounted || inFlight) return;
        inFlight = true;
        try {
          const res = await fetch('/api/solana/verify-tx', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reference, tokenType, amountInUSD: amountUSD, userId })
          });
          if (!res.ok) return;
          const data = await res.json();
          if (isMounted && data.success) {
            setStatus('success');
            window.dispatchEvent(new Event('stardust-update'));
            if (interval) clearInterval(interval);
          }
        } catch {
          // keep polling, waiting for payment
        } finally {
          inFlight = false;
        }
      }, 5000); // Check every 5 seconds
    }
    return () => {
      isMounted = false;
      if (interval) clearInterval(interval);
    };
  }, [qrUrl, status, reference, tokenType, amountUSD, userId, warning]);

  const generatePayment = async () => {
    setLoading(true);
    setStatus('pending');
    setWarning('');
    try {
      const res = await fetch('/api/solana/create-tx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, amountInUSD: amountUSD, tokenType })
      });
      const data = await res.json();
      
      if (data.warning) {
        setWarning(data.warning);
        setQrUrl('');
        setReference('');
      } else if (data.url) {
        setQrUrl(data.url);
        setReference(data.reference);
      } else if (data.error) {
        setWarning(data.error);
      }
    } catch (err) {
      console.error(err);
      setWarning('Failed to generate payment request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (qrUrl) {
      navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const tokenButtons = [
    { id: 'USDC', label: 'USDC', colorClass: 'bg-mystic-purple text-white' },
    { id: 'SOL', label: 'SOL', colorClass: 'bg-cosmic-gold text-black' },
    { id: 'ARP_CASH', label: 'aUSD', colorClass: 'bg-emerald-500 text-white' },
    { id: 'ARP_GOLD', label: 'ARPG', colorClass: 'bg-yellow-500 text-black' }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <React.Fragment>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-[#1a1a24] border border-white/10 rounded-3xl overflow-hidden z-50 p-6 flex flex-col items-center"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display font-bold text-xl text-white mb-1">Solana Pay</h3>
            <p className="text-sm text-gray-400 mb-4 text-center">Pay ${amountUSD.toFixed(2)} instantly via Solana.</p>

            <div className="grid grid-cols-4 gap-1 w-full p-1 bg-black/40 rounded-xl mb-4">
              {tokenButtons.map(tb => (
                <button
                  key={tb.id}
                  onClick={() => setTokenType(tb.id as TokenType)}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-colors ${
                    tokenType === tb.id ? `${tb.colorClass} shadow-lg` : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tb.label}
                </button>
              ))}
            </div>
            
            {warning ? (
               <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 w-full mb-4 text-center">
                 <p className="text-sm text-red-200">{warning}</p>
               </div>
            ) : null}

            {status === 'success' ? (
              <div className="flex flex-col items-center justify-center p-8 bg-green-500/10 rounded-2xl w-full border border-green-500/30">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-4 text-white shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                  <Check className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-white text-lg">Payment Confirmed!</h4>
                <p className="text-gray-400 text-sm mt-1">Stardust has been added.</p>
              </div>
            ) : !warning ? (
              <div className="bg-white p-4 rounded-2xl w-full mb-4 relative flex flex-col items-center justify-center aspect-square shadow-xl">
                {loading ? (
                  <Loader2 className="w-8 h-8 text-mystic-purple animate-spin" />
                ) : qrUrl ? (
                  <React.Fragment>
                    <QRCode value={qrUrl} size={200} level="M" />
                    <button
                       onClick={handleCopy}
                       className="absolute bottom-2 right-2 bg-gray-900/80 text-white p-2 rounded-xl backdrop-blur flex items-center justify-center hover:bg-black transition-colors"
                    >
                      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </React.Fragment>
                ) : null}
              </div>
            ) : null}

            {status === 'pending' && (!warning) && qrUrl && (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin text-cosmic-gold" />
                <span>Waiting for transaction...</span>
              </div>
            )}
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
