import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

interface OfflineIndicatorProps {
  language: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = () => {
  const { st } = useSchemeTranslation();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2.5 bg-[#171717] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-[#D4AF37]/60 text-xs font-semibold">
      <WifiOff className="w-4 h-4 text-[#F5D76E]" />
      <span>{st('offlineModeBanner')}</span>
    </div>
  );
};

