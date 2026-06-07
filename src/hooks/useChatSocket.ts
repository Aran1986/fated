import { useState, useEffect, useCallback } from 'react';

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export function useChatSocket(roomId: string | undefined) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // In a real app, this would be a WebSocket connection.
  // Here we simulate it with custom events for local cross-component testing and a mocked initial load.
  useEffect(() => {
    if (!roomId) return;

    let mounted = true;
    setIsConnected(true);

    // Initial mock fetch
    setTimeout(() => {
      if (mounted) {
         setMessages([
          { id: '1', senderId: 'them', text: 'Hey, our synastry score was 92%!', timestamp: new Date(Date.now() - 100000).toISOString() },
          { id: '2', senderId: 'me', text: 'I saw that! Total cosmic alignment ✨', timestamp: new Date(Date.now() - 50000).toISOString() }
        ]);
      }
    }, 500);

    const handleNewMessage = (event: Event) => {
      const customEvent = event as CustomEvent<{ roomId: string, message: ChatMessage }>;
      if (customEvent.detail.roomId === roomId) {
        setMessages(prev => [...prev, customEvent.detail.message]);
      }
    };

    window.addEventListener('astral-chat-message', handleNewMessage);

    return () => {
      mounted = false;
      setIsConnected(false);
      window.removeEventListener('astral-chat-message', handleNewMessage);
    };
  }, [roomId]);

  const sendMessage = useCallback((text: string) => {
    if (!roomId || !text.trim()) return;

    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      senderId: 'me',
      text: text.trim(),
      timestamp: new Date().toISOString()
    };

    // Dispatch locally (simulating sending to server and broadcasting)
    window.dispatchEvent(
      new CustomEvent('astral-chat-message', {
        detail: { roomId, message: newMessage }
      })
    );

    // Simulate auto-reply from "them"
    setTimeout(() => {
      const reply: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        senderId: 'them',
        text: 'The stars agree with you. 🌌',
        timestamp: new Date().toISOString()
      };
      window.dispatchEvent(
        new CustomEvent('astral-chat-message', {
          detail: { roomId, message: reply }
        })
      );
    }, 2000);

  }, [roomId]);

  return {
    messages,
    isConnected,
    sendMessage
  };
}
