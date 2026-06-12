export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    return false;
  }
  
  if (Notification.permission === 'granted') {
    return true;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
};

export const triggerLocalNotification = async (title: string, body: string, url: string = '/') => {
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return;
  
  if (Notification.permission === 'granted') {
    const registration = await navigator.serviceWorker.ready;
    
    // Instead of using postMessage to the SW like earlier (which is fine, but this is simpler):
    // Actually, registration.showNotification works directly if we have permission!
    registration.showNotification(title, {
      body,
      icon: '/icon.png',
      badge: '/icon.png',
      data: url,
    });
  }
};
