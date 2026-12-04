import React, { useEffect } from 'react';
import { X, Building2, Calendar, CheckCircle2, ShieldCheck } from 'lucide-react';
import { GovernmentOfficeFinder } from './GovernmentOfficeFinder';
import { resolveOfficeGuidance } from '../data/officeGuidanceResolver';
import { Scheme, SelectedOffice, UserLocationContext } from '../types';

export interface SchemeOfficeFinderTarget {
  scheme?: Scheme;
  contextTitle?: string;
  department?: string;
  officeTypeLabel?: string;
  officeSearchQuery?: string;
  officeServices?: string[];
  officialAuthorityNote?: string;
  officialPortalUrl?: string;
  initialState?: string;
  initialDistrict?: string;
  initialCity?: string;
  initialPin?: string;
}

interface SchemeOfficeFinderModalProps {
  target: SchemeOfficeFinderTarget | null;
  selectedOffice: SelectedOffice | null;
  userLocation: UserLocationContext | null;
  language: string;
  onClose: () => void;
  onSelectOffice: (office: SelectedOffice) => void;
  onBookAppointment: (office: SelectedOffice) => void;
  onLocationResolved: (loc: UserLocationContext) => void;
}

export const SchemeOfficeFinderModal: React.FC<SchemeOfficeFinderModalProps> = ({
  target,
  selectedOffice,
  userLocation,
  language,
  onClose,
  onSelectOffice,
  onBookAppointment,
  onLocationResolved,
}) => {
  useEffect(() => {
    if (!target) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [target, onClose]);

  if (!target) return null;

  const scheme = target.scheme;
  const resolved = resolveOfficeGuidance({
    schemeTitle: scheme?.title || target.contextTitle,
    department: target.department || scheme?.department,
    category: scheme?.category,
    subcategory: scheme?.subcategory,
    type: scheme?.type,
    state: target.initialState || userLocation?.state || scheme?.state_applicability,
    documents: scheme?.documents,
    officialLink: target.officialPortalUrl || scheme?.official_link,
    officeSearchQuery: target.officeSearchQuery,
    officeServices: target.officeServices,
  });

  const effectiveState =
    target.initialState && target.initialState !== 'All'
      ? target.initialState
      : userLocation?.state && userLocation.state !== 'All'
      ? userLocation.state
      : scheme?.state_applicability && scheme.state_applicability !== 'All'
      ? scheme.state_applicability
      : 'Chhattisgarh';

  const effectiveDistrict =
    target.initialDistrict || userLocation?.district || 'All Districts';

  const shouldAutoSearch = Boolean(
    userLocation?.lat !== undefined ||
      target.initialPin ||
      userLocation?.pinCode ||
      target.initialCity ||
      userLocation?.city ||
      (userLocation?.state && userLocation.state !== 'All')
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Government Office Location Finder"
    >
      <div className="bg-[#0C0C0C] border border-[#D4AF37]/40 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="bg-[#111111] border-b border-[#D4AF37]/25 px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#F5D76E] mb-1">
              <Building2 className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Government Office & Destination Locator</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white truncate">
              {scheme?.title || target.contextTitle || 'Nearby Government Office & Service Centre'}
            </h2>
            <p className="text-xs text-[#B8B8B8] mt-0.5">
              Department: <span className="text-white font-semibold">{resolved.department}</span> · Office Type:{' '}
              <span className="text-[#F5D76E] font-semibold">{target.officeTypeLabel || resolved.officeType}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Office Finder"
            className="p-2 rounded-xl bg-[#1A1A1A] hover:bg-[#252525] text-[#B8B8B8] hover:text-white border border-[#2C2C2C] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Verified Department Guidance & Services */}
          <div className="bg-[#151515] border border-[#D4AF37]/25 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-start gap-2 text-xs text-[#D4D4D4]">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>{target.officialAuthorityNote || resolved.officialAuthorityNote}</span>
            </div>
            {resolved.availableServices.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {resolved.availableServices.map((srv, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-[#080808] border border-[#D4AF37]/25 text-[11px] font-semibold text-[#F5D76E]"
                  >
                    {srv}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Active Selected Office Banner */}
          {selectedOffice && (
            <div className="bg-[#191408] border border-[#D4AF37]/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#F5D76E]">
                  <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>Selected Office: {selectedOffice.name}</span>
                </div>
                <p className="text-xs text-[#D4D4D4] mt-0.5 truncate">{selectedOffice.address}</p>
              </div>
              <button
                type="button"
                onClick={() => onBookAppointment(selectedOffice)}
                className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5D76E] text-[#080808] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment at Selected Office</span>
              </button>
            </div>
          )}

          {/* Embedded Google Maps Office Finder */}
          <GovernmentOfficeFinder
            contextTitle={scheme?.title || target.contextTitle}
            schemeId={scheme?.id}
            schemeTitle={scheme?.title}
            departmentName={resolved.department}
            officeTypeLabel={target.officeTypeLabel || resolved.officeType}
            officeSearchQuery={target.officeSearchQuery || resolved.searchQuery}
            officeServices={resolved.availableServices}
            officialOfficeFinderUrl={target.officialPortalUrl || scheme?.official_link}
            selectedState={effectiveState}
            selectedDistrict={effectiveDistrict}
            initialCity={target.initialCity || userLocation?.city}
            initialPin={target.initialPin || userLocation?.pinCode}
            initialCoords={
              userLocation?.lat !== undefined && userLocation?.lng !== undefined
                ? { lat: userLocation.lat, lng: userLocation.lng }
                : null
            }
            autoSearchOnMount={shouldAutoSearch}
            selectedOfficeId={selectedOffice?.id || null}
            onSelectOffice={onSelectOffice}
            onBookAppointment={onBookAppointment}
            onLocationResolved={onLocationResolved}
            language={language}
          />
        </div>
      </div>
    </div>
  );
};
