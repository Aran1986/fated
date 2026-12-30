import React, { useState, useEffect } from 'react';
import { Navigation } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import RadarCanvas from './nearby/RadarCanvas';
import RadarUserPin from './nearby/RadarUserPin';
import NearbyProfilePreview from './nearby/NearbyProfilePreview';
import LocationPermissionGate from './nearby/LocationPermissionGate';

export default function NearbyScan() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [hasPermission, setHasPermission] = useState(false);
  const [askingPermission, setAskingPermission] = useState(false);
  const [scanning, setScanning] = useState(true);
  const [foundMatches, setFoundMatches] = useState<any[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const timersRef = React.useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const requestLocation = () => {
    setAskingPermission(true);
    const id = setTimeout(() => {
      setAskingPermission(false);
      setHasPermission(true);
      startScan();
    }, 1000);
    timersRef.current.push(id);
  };

  const startScan = () => {
    setScanning(true);
    const id = setTimeout(() => {
      setScanning(false);
      fetch('/api/matches').then(res => res.json()).then(data => {
        const generated = (data.matches || []).map((m: any, idx: number) => ({
          ...m,
          distance: (0.8 + ((idx * 1.3) % 4.5)).toFixed(1),
          radarRadius: 78 + ((idx * 11) % 24),
        }));
        setFoundMatches(generated);
        if (generated.length > 0) {
          window.dispatchEvent(new CustomEvent('astral-new-match'));
        }
      }).catch(() => setFoundMatches([]));
    }, 2000);
    timersRef.current.push(id);
  };

  const handleConnect = async (matchId: string) => {
     const userId = localStorage.getItem('astralUserId') || 'guest_user';
     setErrorMsg(null);
     try {
       const res = await fetch('/api/nearby/unlock-location', {
         method: 'POST',
         headers: {'Content-Type': 'application/json'},
         body: JSON.stringify({ userId, matchId })
       });
       const data = await res.json();
       if (!res.ok) {
         setErrorMsg(data.error || 'Could not connect.');
       } else {
         navigate(`/chat/${matchId}`);
       }
     } catch (e) {
       console.error(e);
       setErrorMsg('Network error. Please try again.');
     }
  };

  if (!hasPermission) {
    return (
      <div className="min-h-screen flex flex-col relative overflow-hidden bg-astral-dark px-6 pb-20 pt-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-mystic-purple/5 via-astral-dark to-astral-dark pointer-events-none" />
        <div className="relative z-10 flex-1">
          <LocationPermissionGate 
            onGrantPermission={requestLocation} 
            isLoading={askingPermission} 
            onDeny={() => navigate(-1)} 
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-astral-dark px-6 pb-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-mystic-purple/10 via-astral-dark to-astral-dark pointer-events-none" />
      
      <div className="text-center z-10 mb-12 pointer-events-none">
        <h1 className="font-display font-bold text-2xl mb-2 flex items-center justify-center gap-2">
          <Navigation className="w-6 h-6 text-mystic-purple" />
          Cosmic Radar
        </h1>
        <p className="text-sm text-gray-400">
          {scanning ? t('nearby.scanning', 'Scanning celestial frequencies nearby...') : t('nearby.desc', 'Discover energies in your immediate orbit.')}
        </p>
        {errorMsg && (
          <p className="mt-3 text-xs text-red-300 bg-red-500/15 border border-red-500/30 px-3 py-1.5 rounded-xl inline-block">
            {errorMsg}
          </p>
        )}
      </div>

      <RadarCanvas>
        {!scanning && foundMatches.map((match, i) => {
          const angle = (i * 72) * (Math.PI / 180);
          const radius = match.radarRadius || 85;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          const isActive = selectedProfile?.id === match.id;

          return (
            <RadarUserPin
              key={match.id}
              id={match.id}
              imageUrl={match.profile_picture_url}
              distance={match.distance}
              x={x}
              y={y}
              delay={i * 0.2}
              isActive={isActive}
              onClick={() => setSelectedProfile(isActive ? null : match)}
            />
          );
        })}
      </RadarCanvas>

      <NearbyProfilePreview 
        profile={selectedProfile} 
        onClose={() => setSelectedProfile(null)} 
        onConnect={handleConnect} 
      />
    </div>
  );
}
