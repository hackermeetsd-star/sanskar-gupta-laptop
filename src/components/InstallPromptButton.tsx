import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallPromptButton: React.FC = () => {
  const { st } = useSchemeTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    const handleAppInstalled = () => {
      setIsVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;
    if (choiceResult.outcome === 'accepted') {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={handleInstallClick}
      className="px-3 py-1.5 text-xs font-bold text-[#F5D76E] bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/45 hover:border-[#F5D76E] rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
      title="Install SchemeSetu App"
    >
      <Download className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
      <span className="hidden xl:inline">{st('downloadAppBtn') || 'Install App'}</span>
    </button>
  );
};
