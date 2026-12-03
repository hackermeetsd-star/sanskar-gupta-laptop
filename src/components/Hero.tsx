import React from 'react';
import { ShieldCheck, Search, ArrowRight, CheckCircle2, BellRing, ExternalLink } from 'lucide-react';
import { t } from '../i18n';
import { SchemeStats } from '../types';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

interface HeroProps {
  onStartEligibility: () => void;
  onExploreSchemes: () => void;
  stats: SchemeStats;
  language: string;
}

export const Hero: React.FC<HeroProps> = ({
  onStartEligibility,
  onExploreSchemes,
  stats,
  language,
}) => {
  const { st } = useSchemeTranslation();

  const alerts = [
    {
      title: st('alert1Title'),
      detail: st('alert1Detail'),
      href: 'https://pmkisan.gov.in/',
    },
    {
      title: st('alert2Title'),
      detail: st('alert2Detail'),
      href: 'https://scholarships.gov.in/',
    },
    {
      title: st('alert3Title'),
      detail: st('alert3Detail'),
      href: 'https://pmsuryaghar.gov.in/',
    },
  ];

  return (
    <div className="relative overflow-hidden bg-[#080808] text-white border-b border-[#D4AF37]/20 py-14 lg:py-20">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_65%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#171717] border border-[#D4AF37]/35 text-[#F5D76E] text-xs font-semibold tracking-wide">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>{st('verifiedAllIndiaBadge')}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
            {t('heroTitle', language)}
          </h1>

          <p className="text-base sm:text-lg text-[#B8B8B8] max-w-2xl mx-auto leading-relaxed">
            {t('heroSubtitle', language)}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
            <button
              onClick={onStartEligibility}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold rounded-xl shadow-lg shadow-[#D4AF37]/15 transition-all flex items-center justify-center gap-2 group text-base focus:outline-none focus:ring-2 focus:ring-[#F5D76E]"
            >
              <span>{t('startBtn', language)}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-[#080808]" aria-hidden="true" />
            </button>

            <button
              onClick={onExploreSchemes}
              className="w-full sm:w-auto px-8 py-4 bg-[#171717] hover:bg-[#202020] text-white font-semibold rounded-xl border border-[#D4AF37]/40 hover:border-[#F5D76E] transition-all flex items-center justify-center gap-2 text-base focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              <Search className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>{t('exploreBtn', language)}</span>
            </button>
          </div>
        </div>

        {/* 3 Core Platform Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-12 mt-12 border-t border-[#D4AF37]/20">
          <div className="flex items-start gap-3.5 p-5 rounded-2xl bg-[#171717] border border-[#D4AF37]/25 hover:border-[#D4AF37]/60 transition-colors">
            <CheckCircle2 className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-white">{st('pillar1Title')}</h3>
              <p className="text-xs text-[#B8B8B8] mt-1 leading-relaxed">
                {st('pillar1Desc')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-5 rounded-2xl bg-[#171717] border border-[#D4AF37]/25 hover:border-[#D4AF37]/60 transition-colors">
            <CheckCircle2 className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-white">{st('pillar2Title')}</h3>
              <p className="text-xs text-[#B8B8B8] mt-1 leading-relaxed">
                {st('pillar2Desc')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-5 rounded-2xl bg-[#171717] border border-[#D4AF37]/25 hover:border-[#D4AF37]/60 transition-colors">
            <CheckCircle2 className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-white">{st('pillar3Title')}</h3>
              <p className="text-xs text-[#B8B8B8] mt-1 leading-relaxed">
                {st('pillar3Desc')}
              </p>
            </div>
          </div>
        </div>

        {/* Live Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-6">
          <div className="bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-4 text-center">
            <div className="text-3xl font-extrabold text-[#F5D76E] font-mono tabular-nums">
              {stats.total > 0 ? stats.total.toLocaleString('en-IN') : '—'}
            </div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">{t('verifiedSchemes', language)}</div>
          </div>

          <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4 text-center">
            <div className="text-3xl font-extrabold text-white font-mono tabular-nums">
              {stats.central > 0 ? stats.central.toLocaleString('en-IN') : '—'}
            </div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">{t('centralSchemes', language)}</div>
          </div>

          <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4 text-center">
            <div className="text-3xl font-extrabold text-[#D4AF37] font-mono tabular-nums">
              {stats.states > 0 ? stats.states.toLocaleString('en-IN') : '—'}
            </div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">{t('stateSchemes', language)}</div>
          </div>

          <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4 text-center">
            <div className="text-3xl font-extrabold text-white font-mono tabular-nums">{stats.states_count}</div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">{t('statesCovered', language)}</div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-4 text-center">
            <div className="text-3xl font-extrabold text-[#F5D76E] font-mono tabular-nums">{stats.categories_count || 35}</div>
            <div className="text-xs text-[#B8B8B8] mt-1 font-medium">
              {st('categoriesCovered')}
            </div>
          </div>
        </div>

        {/* Important Announcements & Application Cycle Alerts */}
        <div className="mt-8 bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
              <BellRing className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{st('importantAlertsTitle')}</span>
            </div>
            <button
              onClick={onExploreSchemes}
              className="text-xs font-semibold text-[#D4AF37] hover:text-[#F5D76E] transition-colors"
            >
              {st('browseAllArrow')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {alerts.map((alert, i) => (
              <a
                key={i}
                href={alert.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-xl bg-[#171717] border border-[#D4AF37]/20 hover:border-[#D4AF37]/60 transition-all group block"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white group-hover:text-[#F5D76E] transition-colors">
                    {alert.title}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                </div>
                <p className="text-[11px] text-[#B8B8B8] mt-1 leading-relaxed">{alert.detail}</p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
