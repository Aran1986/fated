import { useState, useEffect } from 'react';

export interface LocationData {
  latitude: number | null;
  longitude: number | null;
  isTracking: boolean;
  error: string | null;
}

export function useLocationTracking(enabled: boolean = true) {
  const [location, setLocation] = useState<LocationData>({
    latitude: null,
    longitude: null,
    isTracking: false,
    error: null
  });

  useEffect(() => {
    if (!enabled || !("geolocation" in navigator)) {
      setLocation(prev => ({ ...prev, error: "Geolocation is not supported by your browser", isTracking: false }));
      return;
    }

    setLocation(prev => ({ ...prev, isTracking: true, error: null }));

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          isTracking: true,
          error: null
        });
        
        // Theoretically: update server with new coordinates here
        // syncLocationWithServer(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        setLocation(prev => ({
          ...prev,
          error: error.message,
          isTracking: false
        }));
      },
      {
        enableHighAccuracy: true,
        maximumAge: 30000,
        timeout: 27000
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      setLocation(prev => ({ ...prev, isTracking: false }));
    };
  }, [enabled]);

  return location;
}
