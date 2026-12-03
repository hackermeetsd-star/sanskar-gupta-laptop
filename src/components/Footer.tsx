import React from 'react';
import { Shield, ExternalLink } from 'lucide-react';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

interface FooterProps {
  language: string;
}

export const Footer: React.FC<FooterProps> = () => {
  const { st } = useSchemeTranslation();

  return (
    <footer className="no-print bg-[#111111] text-[#B8B8B8] border-t border-[#D4AF37]/25 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#171717] border border-[#D4AF37]/50 flex items-center justify-center">
                <Shield className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              </div>
              <div>
                <span className="text-lg font-bold text-white">
                  Scheme<span className="text-[#F5D76E]">Setu</span>
                </span>
                <p className="text-xs text-[#B8B8B8]">
                  {st('footerTagline')}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#B8B8B8] leading-relaxed max-w-md">
              {st('footerDesc')}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-[#F5D76E] uppercase tracking-wider mb-4">
              {st('footerPortalsHeading')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="https://www.myscheme.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5D76E] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>myScheme Portal</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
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
                  <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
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
                  <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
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
                  <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
                </a>
              </li>
              <li>
                <a
                  href="https://nha.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5D76E] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>National Health Authority (PM-JAY)</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-[#F5D76E] uppercase tracking-wider mb-4">
              {st('footerPrivacyHeading')}
            </h4>
            <p className="text-xs text-[#B8B8B8] leading-relaxed">
              {st('footerPrivacyDesc')}
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-[#D4AF37]/20 flex flex-col sm:flex-row items-center justify-between text-xs text-[#B8B8B8] gap-4">
          <p>{st('footerRights')}</p>
          <p className="text-[#D4AF37] font-medium">
            {st('footerCoverage')}
          </p>
        </div>
      </div>
    </footer>
  );
};
