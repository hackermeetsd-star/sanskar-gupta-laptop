import React from 'react';
import { Shield, ExternalLink } from 'lucide-react';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

interface FooterProps {
  language: string;
  onNavigate?: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { st } = useSchemeTranslation();

  const handleNav = (tab: string) => {
    if (onNavigate) {
      onNavigate(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="no-print bg-[#0C0C0C] text-[#B8B8B8] border-t border-[#D4AF37]/20 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-10">
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#171717] border border-[#D4AF37]/50 flex items-center justify-center">
                <Shield className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              </div>
              <div>
                <span className="text-lg font-display font-bold text-white">
                  Scheme<span className="text-[#F5D76E]">Setu</span>
                </span>
                <p className="text-[11px] text-[#B8B8B8]">
                  {st('footerTagline')}
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed max-w-md">
              {st('footerDesc')}
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-bold text-[#F5D76E] uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {[
                { id: 'home', label: 'Home' },
                { id: 'directory', label: 'Government Schemes' },
                { id: 'documents', label: 'Document Centre' },
                { id: 'services', label: 'Citizen Services' },
                { id: 'tracker', label: 'Saved Tracker' },
                { id: 'about', label: 'About SchemeSetu' },
              ].map(link => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(link.id)}
                    className="hover:text-[#F5D76E] transition-colors text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold text-[#F5D76E] uppercase tracking-wider mb-4">
              {st('footerPortalsHeading')}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <a
                  href="https://www.myscheme.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5D76E] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>myScheme Portal</span>
                  <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.india.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5D76E] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>National Portal of India</span>
                  <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmkisan.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5D76E] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>PM-KISAN Portal</span>
                  <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
                </a>
              </li>
              <li>
                <a
                  href="https://scholarships.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5D76E] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>National Scholarship Portal</span>
                  <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
                </a>
              </li>
              <li>
                <a
                  href="https://nha.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5D76E] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>National Health Authority</span>
                  <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-bold text-[#F5D76E] uppercase tracking-wider mb-4">
              {st('footerPrivacyHeading')}
            </h4>
            <p className="text-xs text-[#B8B8B8] leading-relaxed">
              {st('footerPrivacyDesc')}
            </p>
          </div>
        </div>

        <div className="pt-7 border-t border-[#D4AF37]/15 flex flex-col sm:flex-row items-center justify-between text-xs text-[#B8B8B8] gap-4">
          <p>{st('footerRights')}</p>
          <p className="text-[#D4AF37] font-medium">
            {st('footerCoverage')}
          </p>
        </div>
      </div>
    </footer>
  );
};
