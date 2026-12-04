import React from 'react';
import {
  ShieldCheck,
  Database,
  Globe2,
  Lock,
  ExternalLink,
  ArrowRight,
  Settings,
} from 'lucide-react';
import { SchemeStats } from '../types';

interface AboutPageProps {
  stats: SchemeStats;
  onOpenDirectory: () => void;
  onOpenServices: () => void;
  onOpenAdmin: () => void;
}

const OFFICIAL_PORTALS = [
  {
    name: 'myScheme Portal',
    domain: 'myscheme.gov.in',
    desc: 'Government of India unified scheme discovery & eligibility portal.',
    href: 'https://www.myscheme.gov.in/',
  },
  {
    name: 'National Portal of India',
    domain: 'india.gov.in',
    desc: 'Central citizen gateway linking Central ministries & State departments.',
    href: 'https://www.india.gov.in/',
  },
  {
    name: 'PM-KISAN Portal',
    domain: 'pmkisan.gov.in',
    desc: 'Direct income transfer registration, e-KYC, and beneficiary installment checks.',
    href: 'https://pmkisan.gov.in/',
  },
  {
    name: 'National Scholarship Portal',
    domain: 'scholarships.gov.in',
    desc: 'Central & State scholarship applications and academic institutional verification.',
    href: 'https://scholarships.gov.in/',
  },
  {
    name: 'National Health Authority (PM-JAY)',
    domain: 'nha.gov.in',
    desc: 'Ayushman Bharat cashless hospital empanelment and beneficiary verification.',
    href: 'https://nha.gov.in/',
  },
  {
    name: 'DigiLocker',
    domain: 'digilocker.gov.in',
    desc: 'Issued digital Aadhaar, PAN, Driving Licence, and academic certificates vault.',
    href: 'https://www.digilocker.gov.in/',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({
  stats,
  onOpenDirectory,
  onOpenServices,
  onOpenAdmin,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Hero Intro */}
      <section className="border-b border-[#D4AF37]/20 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-8 space-y-3">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
            ABOUT SCHEME SETU · CIVIC INFORMATION ARCHITECTURE
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight text-balance">
            Built to Connect Every Indian Citizen With Verified Government Benefits
          </h1>
          <p className="text-sm sm:text-base text-[#B8B8B8] leading-relaxed max-w-3xl">
            Government welfare programs span Central ministries, 28 State portals, and 8 Union Territories—often scattered across dozens of departments and languages. Scheme Setu organizes verified schemes, deterministic eligibility rules, and official document guides into one transparent civic gateway.
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
          <button
            type="button"
            onClick={onOpenDirectory}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-xs inline-flex items-center gap-1.5"
          >
            <span>Explore Schemes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenServices}
            className="px-4 py-3 rounded-xl bg-[#141414] hover:bg-[#1E1E1E] border border-[#D4AF37]/35 text-xs font-bold text-white"
          >
            Citizen Services
          </button>
        </div>
      </section>

      {/* Core Verification Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-6 space-y-3">
          <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
          <h2 className="text-lg font-bold text-white">Verified Primary Sources</h2>
          <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
            Every scheme card and document guide links directly to authentic `.gov.in` portals including myScheme, UIDAI, NSDL, NVSP, Parivahan, and State e-District networks.
          </p>
        </div>

        <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-6 space-y-3">
          <Database className="w-6 h-6 text-[#D4AF37]" />
          <h2 className="text-lg font-bold text-white">Pan-India Database Coverage</h2>
          <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
            Covers {stats.total > 0 ? stats.total.toLocaleString('en-IN') : '4,790+'} welfare programs across {stats.states_count || 36} States & UTs, {stats.categories_count || 35} categories, and {stats.documents_total ? stats.documents_total.toLocaleString('en-IN') : '1,020+'} document procedures.
          </p>
        </div>

        <div className="bg-[#111111] border border-[#D4AF37]/25 rounded-2xl p-6 space-y-3">
          <Lock className="w-6 h-6 text-[#D4AF37]" />
          <h2 className="text-lg font-bold text-white">Privacy-First Architecture</h2>
          <p className="text-xs sm:text-sm text-[#B8B8B8] leading-relaxed">
            Citizens never face mandatory paywalls or forced sign-ups. Optional profile accounts use hashed credentials solely to pre-fill eligibility checks on your request.
          </p>
        </div>
      </section>

      {/* Official Portals Reference */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#D4AF37]/15 pb-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
              OFFICIAL PORTAL DIRECTORY
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white mt-1">
              Trusted Government Submission Gateways
            </h2>
          </div>
          <span className="text-xs text-[#B8B8B8] inline-flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>External official .gov.in links</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {OFFICIAL_PORTALS.map(portal => (
            <a
              key={portal.href}
              href={portal.href}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#111111] hover:bg-[#161616] border border-[#D4AF37]/20 hover:border-[#F5D76E] rounded-2xl p-5 transition-colors group block"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white group-hover:text-[#F5D76E] transition-colors">
                  {portal.name}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              </div>
              <div className="text-[11px] font-mono text-[#D4AF37] mt-1">{portal.domain}</div>
              <p className="text-xs text-[#B8B8B8] mt-2 leading-relaxed">{portal.desc}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Governance & Admin Verification Console Entry */}
      <section className="bg-[#111111] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
            DATA GOVERNANCE & ADMINISTRATORS
          </div>
          <h3 className="text-lg font-bold text-white">
            Scheme Verification, Document Rules & AI Knowledge Console
          </h3>
          <p className="text-xs text-[#B8B8B8] max-w-2xl leading-relaxed">
            Authorized portal maintainers can review schemes, import verified CSV/JSON records, edit State/District document overrides, and audit Scheme Setu AI responses.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="px-5 py-3 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/45 hover:border-[#F5D76E] text-xs font-bold text-[#F5D76E] whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors"
        >
          <Settings className="w-4 h-4 text-[#D4AF37]" />
          <span>Open Admin Console</span>
        </button>
      </section>
    </div>
  );
};
