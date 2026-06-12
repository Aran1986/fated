import { useEffect } from 'react';
import { triggerLocalNotification } from '../utils/notifications';
import { useLanguage } from '../contexts/LanguageContext';

export default function NotificationManager() {
  const { t } = useLanguage();

  useEffect(() => {
    const handleNewMessage = (event: Event) => {
      const customEvent = event as CustomEvent;
      const message = customEvent.detail?.message;
      if (message && message.senderId !== 'me') {
        const text = message.text || t('notif.newMessage', 'You have a new message.');
        triggerLocalNotification(
          t('notif.chatTitle', 'New Chat Message'),
          text,
          `/chat/${customEvent.detail.roomId}`
        );
      }
    };

    const handleNewMatch = () => {
      triggerLocalNotification(
        t('notif.matchTitle', 'Cosmic Convergence!'),
        t('notif.matchBody', 'A new highly-compatible match was found in your orbit.'),
        '/matches'
      );
    };

    window.addEventListener('astral-chat-message', handleNewMessage);
    window.addEventListener('astral-new-match', handleNewMatch);

    return () => {
      window.removeEventListener('astral-chat-message', handleNewMessage);
      window.removeEventListener('astral-new-match', handleNewMatch);
    };
  }, [t]);

  return null;
}
