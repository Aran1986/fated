import { useState, useEffect, useCallback, useRef } from 'react';

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  injectedQuestion?: any;
}

export function useChatSocket(roomId: string | undefined, matchProfile?: any, locale = 'en') {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesRef = useRef<ChatMessage[]>([]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    if (!roomId) return;

    let mounted = true;
    setIsConnected(true);
    const isFa = locale.startsWith('fa');
    const isAr = locale.startsWith('ar');

    const timerId = setTimeout(() => {
      if (mounted) {
        const initialThem = isFa
          ? 'سلام! امتیاز هماهنگی‌مون ۹۲٪ شده، خیلی جالبه!'
          : isAr
            ? 'مرحباً! نسبة التوافق بيننا 92%، هذا رائع!'
            : 'Hey, our synastry score was 92%!';
        const initialMe = isFa
          ? 'آره دیدم! خیلی حس خوبی داره ✨'
          : isAr
            ? 'نعم رأيت ذلك! طاقة جميلة ✨'
            : 'I saw that! Total cosmic alignment ✨';

        setMessages((prev) =>
          prev.length > 0 && messagesRef.current.some((m) => m.id !== '1' && m.id !== '2')
            ? prev
            : [
                { id: '1', senderId: 'them', text: initialThem, timestamp: new Date(Date.now() - 100000).toISOString() },
                { id: '2', senderId: 'me', text: initialMe, timestamp: new Date(Date.now() - 50000).toISOString() }
              ]
        );
      }
    }, 300);

    const handleNewMessage = (event: Event) => {
      const customEvent = event as CustomEvent<{ roomId: string; message: ChatMessage }>;
      if (customEvent.detail.roomId === roomId) {
        setMessages(prev => [...prev, customEvent.detail.message]);
      }
    };

    window.addEventListener('astral-chat-message', handleNewMessage);

    return () => {
      mounted = false;
      clearTimeout(timerId);
      setIsConnected(false);
      window.removeEventListener('astral-chat-message', handleNewMessage);
    };
  }, [roomId, locale]);

  const sendMessage = useCallback(async (text: string) => {
    if (!roomId || !text.trim()) return;
    const trimmed = text.trim();

    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      senderId: 'me',
      text: trimmed,
      timestamp: new Date().toISOString()
    };

    window.dispatchEvent(
      new CustomEvent('astral-chat-message', {
        detail: { roomId, message: newMessage }
      })
    );

    setIsTyping(true);
    try {
      const recentHistory = messagesRef.current.slice(-6).map(m => ({
        sender: m.senderId === 'me' ? 'user' : 'them',
        text: m.text
      }));

      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-locale': locale,
          'user_locale': locale
        },
        body: JSON.stringify({
          userId: localStorage.getItem('astralUserId') || 'guest_user',
          message: trimmed,
          lang: locale,
          userLocale: locale,
          matchProfile,
          history: recentHistory
        })
      });

      const data = await res.json().catch(() => ({}));
      const replyText =
        data?.response ||
        (locale.startsWith('fa') ? 'چه جالب! بیشتر برام بگو.' : "That's really interesting—tell me more!");

      const reply: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        senderId: 'them',
        text: replyText,
        timestamp: new Date().toISOString(),
        injectedQuestion: data?.question || undefined
      };

      window.dispatchEvent(
        new CustomEvent('astral-chat-message', {
          detail: { roomId, message: reply }
        })
      );
    } catch {
      const fallbackText = locale.startsWith('fa')
        ? 'الان یکم آنتن ضعیفه، دوباره پیام بده!'
        : 'Connection flickered for a second—send that again!';
      window.dispatchEvent(
        new CustomEvent('astral-chat-message', {
          detail: {
            roomId,
            message: {
              id: Math.random().toString(36).substring(7),
              senderId: 'them',
              text: fallbackText,
              timestamp: new Date().toISOString()
            }
          }
        })
      );
    } finally {
      setIsTyping(false);
    }
  }, [roomId, matchProfile, locale]);

  return {
    messages,
    isConnected,
    isTyping,
    sendMessage
  };
}
