import React, { useEffect, useState } from 'react';
import { OfficeAppointment, SavedScheme, Scheme } from '../types';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import {
  Bookmark,
  ExternalLink,
  Trash2,
  Edit3,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Calendar,
  Clock,
  MapPin,
  PhoneCall,
  Navigation,
  XCircle,
  Plus,
} from 'lucide-react';

interface ApplicationTrackerProps {
  savedSchemes: SavedScheme[];
  appointments?: OfficeAppointment[];
  initialSubTab?: 'schemes' | 'appointments';
  onUpdateStatus: (schemeId: string, status: string, refNum: string) => void;
  onRemoveScheme: (schemeId: string) => void;
  onRescheduleAppointment?: (id: string, preferredDate: string, preferredSlot: string) => Promise<void> | void;
  onCancelAppointment?: (id: string) => Promise<void> | void;
  onDeleteAppointment?: (id: string) => Promise<void> | void;
  onOpenOfficeFinder?: () => void;
  language: string;
}

const TIME_SLOTS = [
  '10:00 AM - 11:00 AM',
  '11:30 AM - 12:30 PM',
  '02:00 PM - 03:00 PM',
  '03:30 PM - 04:30 PM',
];

export const ApplicationTracker: React.FC<ApplicationTrackerProps> = ({
  savedSchemes,
  appointments = [],
  initialSubTab = 'schemes',
  onUpdateStatus,
  onRemoveScheme,
  onRescheduleAppointment,
  onCancelAppointment,
  onDeleteAppointment,
  onOpenOfficeFinder,
  language,
}) => {
  const {
    st,
    tEnum,
    getTranslatedSavedScheme,
    ensureSchemesCardTranslations,
    batchTranslating,
    batchError,
  } = useSchemeTranslation();

  const [subTab, setSubTab] = useState<'schemes' | 'appointments'>(initialSubTab);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusInput, setStatusInput] = useState<any>('Interested');
  const [refInput, setRefInput] = useState('');

  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [nextDate, setNextDate] = useState('');
  const [nextSlot, setNextSlot] = useState(TIME_SLOTS[0]);
  const [aptBusyId, setAptBusyId] = useState<string | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const toSchemeStubs = (items: SavedScheme[]): Scheme[] =>
    items.map(s => ({
      id: s.scheme_id,
      title: s.title,
      name_hi: s.name_hi,
      department: s.department,
      type: s.type as 'Central' | 'State',
      state_applicability: s.state_applicability,
      category: s.category || 'Social Security',
      description: s.benefits || s.title,
      benefits: s.benefits,
      financial_amount: s.financial_amount,
      eligibility_summary: '',
      min_age: 0,
      max_age: 100,
      min_income: 0,
      max_income: 0,
      max_land_acres: 0,
      min_land_acres: 0,
      gender_req: 'All',
      occupation_req: 'All',
      category_req: 'All',
      education_req: 'All',
      documents: [],
      official_link: s.official_link,
      last_verified: '',
      status: 'Open',
      translations: s.translations,
    }));

  useEffect(() => {
    if (language === 'en' || savedSchemes.length === 0) return;
    ensureSchemesCardTranslations(toSchemeStubs(savedSchemes));
  }, [language, savedSchemes, ensureSchemesCardTranslations]);

  const handleEdit = (s: SavedScheme) => {
    setEditingId(s.scheme_id);
    setStatusInput(s.status);
    setRefInput(s.reference_number || '');
  };

  const handleSave = (schemeId: string) => {
    onUpdateStatus(schemeId, statusInput, refInput);
    setEditingId(null);
  };

  const retrySavedTranslations = () => {
    ensureSchemesCardTranslations(toSchemeStubs(savedSchemes), true);
  };

  const startReschedule = (apt: OfficeAppointment) => {
    setReschedulingId(apt.id);
    setNextDate(apt.preferred_date);
    setNextSlot(apt.preferred_slot);
  };

  const saveReschedule = async (id: string) => {
    if (!onRescheduleAppointment || !nextDate) return;
    setAptBusyId(id);
    try {
      await onRescheduleAppointment(id, nextDate, nextSlot);
      setReschedulingId(null);
    } finally {
      setAptBusyId(null);
    }
  };

  const handleCancelApt = async (id: string) => {
    if (!onCancelAppointment) return;
    setAptBusyId(id);
    try {
      await onCancelAppointment(id);
    } finally {
      setAptBusyId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
            {st('trackerBadge')}
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">
            {st('trackerTitle')}
          </h1>
          <p className="text-[#B8B8B8] text-sm mt-1">
            {st('trackerSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('schemes')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold border inline-flex items-center gap-2 transition-colors cursor-pointer ${
              subTab === 'schemes'
                ? 'bg-[#D4AF37] text-[#080808] border-[#F5D76E]'
                : 'bg-[#141414] text-[#B8B8B8] hover:text-white border-[#D4AF37]/25'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved Schemes ({savedSchemes.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('appointments')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold border inline-flex items-center gap-2 transition-colors cursor-pointer ${
              subTab === 'appointments'
                ? 'bg-[#D4AF37] text-[#080808] border-[#F5D76E]'
                : 'bg-[#141414] text-[#B8B8B8] hover:text-white border-[#D4AF37]/25'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>My Office Appointments ({appointments.length})</span>
          </button>

          {onOpenOfficeFinder && (
            <button
              type="button"
              onClick={onOpenOfficeFinder}
              className="px-4 py-2 rounded-xl bg-[#1A1A1A] hover:bg-[#242424] text-[#F5D76E] border border-[#D4AF37]/40 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Find Office & Book Visit</span>
            </button>
          )}
        </div>
      </div>

      {subTab === 'appointments' ? (
        appointments.length === 0 ? (
          <div className="bg-[#111111] rounded-3xl border border-[#D4AF37]/25 py-20 px-6 text-center shadow-sm space-y-4">
            <Calendar className="w-12 h-12 text-[#D4AF37]/60 mx-auto" />
            <div>
              <h3 className="text-lg font-bold text-white">No Scheduled Office Appointments Yet</h3>
              <p className="text-sm text-[#B8B8B8] mt-1 max-w-md mx-auto">
                Find any nearby Government Office or Seva Kendra for a scheme or document and click Book Appointment to schedule your visit.
              </p>
            </div>
            {onOpenOfficeFinder && (
              <button
                type="button"
                onClick={onOpenOfficeFinder}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>Find Nearest Government Office</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {appointments.map(apt => {
              const isBusy = aptBusyId === apt.id;
              const isCancelled = apt.status === 'Cancelled';
              const directionsUrl =
                apt.office_lat !== null && apt.office_lat !== undefined && apt.office_lng !== null && apt.office_lng !== undefined
                  ? `https://www.google.com/maps/dir/?api=1&destination=${apt.office_lat},${apt.office_lng}${apt.office_place_id ? `&destination_place_id=${encodeURIComponent(apt.office_place_id)}` : ''}`
                  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${apt.office_name} ${apt.office_address}`)}`;

              return (
                <article
                  key={apt.id}
                  className="bg-[#171717] rounded-2xl border border-[#D4AF37]/30 p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#F5D76E] bg-[#0B0B0B] px-2.5 py-1 rounded-lg border border-[#D4AF37]/30">
                        {apt.booking_ref}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                          apt.status === 'Confirmed'
                            ? 'bg-[#D4AF37]/20 text-[#F5D76E] border-[#F5D76E]/50'
                            : apt.status === 'Rescheduled'
                            ? 'bg-amber-950/60 text-amber-300 border-amber-500/40'
                            : apt.status === 'Cancelled'
                            ? 'bg-rose-950/50 text-rose-300 border-rose-500/40'
                            : 'bg-[#111111] text-[#B8B8B8] border-[#333]'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
                        {apt.scheme_title || apt.document_name || apt.department}
                      </p>
                      <h3 className="text-base font-extrabold text-white mt-0.5">{apt.office_name}</h3>
                      <p className="text-xs text-[#B8B8B8] mt-1 leading-relaxed">{apt.office_address}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 bg-[#111111] border border-[#D4AF37]/20 rounded-xl p-3 text-xs">
                      <div className="flex items-center gap-1.5 text-white font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{apt.preferred_date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-white font-semibold">
                        <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{apt.preferred_slot}</span>
                      </div>
                      <div className="text-[#B8B8B8] col-span-2">
                        Applicant: <strong className="text-white">{apt.applicant_name}</strong> ({apt.applicant_phone})
                      </div>
                    </div>

                    {reschedulingId === apt.id && (
                      <div className="p-3.5 rounded-xl bg-[#111111] border border-[#D4AF37]/40 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1">New Date</label>
                            <input
                              type="date"
                              min={new Date().toISOString().split('T')[0]}
                              value={nextDate}
                              onChange={e => setNextDate(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-[#1A1A1A] border border-[#D4AF37]/30 text-white text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1">New Slot</label>
                            <select
                              value={nextSlot}
                              onChange={e => setNextSlot(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-[#1A1A1A] border border-[#D4AF37]/30 text-white text-xs"
                            >
                              {TIME_SLOTS.map(s => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setReschedulingId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#B8B8B8] hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => saveReschedule(apt.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#D4AF37] text-[#080808] text-xs font-extrabold cursor-pointer"
                          >
                            {isBusy ? 'Saving...' : 'Save Reschedule'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#D4AF37]/15 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {!isCancelled && onRescheduleAppointment && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => startReschedule(apt)}
                          className="px-3 py-1.5 rounded-lg bg-[#111111] hover:bg-[#222222] text-[#F5D76E] border border-[#D4AF37]/30 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Reschedule</span>
                        </button>
                      )}
                      {!isCancelled && onCancelAppointment && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleCancelApt(apt.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#111111] hover:bg-rose-950/60 text-rose-300 border border-rose-500/30 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}
                      {onDeleteAppointment && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDeleteAppointment(apt.id)}
                          title="Delete record"
                          className="p-1.5 rounded-lg bg-[#111111] hover:bg-rose-950/60 text-rose-400 border border-rose-500/25 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {apt.office_phone && (
                        <a
                          href={`tel:${apt.office_phone.replace(/[^\d+]/g, '')}`}
                          className="px-3 py-1.5 rounded-lg bg-[#111111] border border-[#D4AF37]/30 text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          <PhoneCall className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Call</span>
                        </a>
                      )}
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Directions</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : (
        <>
          {language !== 'en' && savedSchemes.length > 0 && batchTranslating && (
            <div className="mb-5 px-4 py-2.5 rounded-xl bg-[#111111] border border-[#D4AF37]/30 flex items-center gap-2 text-xs text-[#F5D76E]">
              <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37] shrink-0" />
              <span>{st('translatingSchemesNote')}</span>
            </div>
          )}

          {language !== 'en' && savedSchemes.length > 0 && batchError && !batchTranslating && (
            <div className="mb-5 px-4 py-2.5 rounded-xl bg-amber-950/30 border border-amber-500/40 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{st('translationUnavailableNotice')}</span>
              </div>
              <button
                onClick={retrySavedTranslations}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#171717] border border-[#D4AF37]/40 text-[#F5D76E] font-bold hover:border-[#F5D76E]"
              >
                <RefreshCw className="w-3 h-3" />
                <span>{st('retryTranslationBtn')}</span>
              </button>
            </div>
          )}

          {savedSchemes.length === 0 ? (
            <div className="bg-[#111111] rounded-3xl border border-[#D4AF37]/25 py-20 text-center shadow-sm">
              <Bookmark className="w-12 h-12 text-[#D4AF37]/60 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white">
                {st('noSavedYet')}
              </h3>
              <p className="text-sm text-[#B8B8B8] mt-1">
                {st('noSavedYetSub')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {savedSchemes.map(rawItem => {
                const item = getTranslatedSavedScheme(rawItem);
                return (
                  <div
                    key={rawItem.scheme_id}
                    className="bg-[#171717] rounded-2xl border border-[#D4AF37]/25 hover:border-[#D4AF37]/60 shadow-lg p-6 flex flex-col justify-between transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#B8B8B8] mb-2">
                        <div>
                          <span className="font-bold text-[#F5D76E]">{item.type}</span>
                          <span className="mx-1.5 text-[#D4AF37]/50">·</span>
                          <span>{item.state_applicability}</span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                            rawItem.status === 'Approved'
                              ? 'bg-[#D4AF37]/25 text-[#F5D76E] border-[#F5D76E]/60'
                              : rawItem.status === 'Applied'
                              ? 'bg-[#D4AF37]/15 text-[#F5D76E] border-[#D4AF37]/35'
                              : 'bg-[#111111] text-[#B8B8B8] border-[#D4AF37]/20'
                          }`}
                        >
                          {tEnum(rawItem.status)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white">{item.title}</h3>
                      <p className="text-xs text-[#B8B8B8] mt-0.5">{item.department}</p>

                      <p className="text-sm text-[#B8B8B8] mt-3 line-clamp-2">{item.benefits}</p>

                      {rawItem.reference_number && (
                        <div className="mt-4 p-3 bg-[#111111] rounded-xl border border-[#D4AF37]/25 text-xs">
                          <span className="font-semibold text-[#B8B8B8]">{st('appRefLabel')} </span>
                          <span className="font-mono text-[#F5D76E] font-bold">{rawItem.reference_number}</span>
                        </div>
                      )}

                      {editingId === rawItem.scheme_id && (
                        <div className="mt-4 p-4 bg-[#111111] border border-[#D4AF37]/35 rounded-2xl space-y-3">
                          <div>
                            <label className="block text-xs font-bold text-[#B8B8B8] mb-1">{st('statusFieldLabel')}</label>
                            <select
                              value={statusInput}
                              onChange={e => setStatusInput(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-[#D4AF37]/30 text-sm bg-[#171717] text-white"
                            >
                              <option value="Interested">{tEnum('Interested')}</option>
                              <option value="Documents Pending">{tEnum('Documents Pending')}</option>
                              <option value="Ready to Apply">{tEnum('Ready to Apply')}</option>
                              <option value="Applied">{tEnum('Applied')}</option>
                              <option value="Under Review">{tEnum('Under Review')}</option>
                              <option value="Approved">{tEnum('Approved')}</option>
                              <option value="Rejected">{tEnum('Rejected')}</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#B8B8B8] mb-1">
                              {st('appRefInputLabel')}
                            </label>
                            <input
                              type="text"
                              value={refInput}
                              onChange={e => setRefInput(e.target.value)}
                              placeholder={st('appRefPlaceholder')}
                              className="w-full px-3 py-2 rounded-xl border border-[#D4AF37]/30 text-sm bg-[#171717] text-white"
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2">
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1.5 text-xs text-[#B8B8B8] hover:text-white rounded-lg font-semibold"
                            >
                              {st('cancelBtn')}
                            </button>
                            <button
                              onClick={() => handleSave(rawItem.scheme_id)}
                              className="px-4 py-1.5 text-xs bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] rounded-lg font-extrabold"
                            >
                              {st('saveUpdateBtn')}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-6 mt-6 border-t border-[#D4AF37]/15 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(rawItem)}
                          className="p-2 bg-[#111111] hover:bg-[#222222] border border-[#D4AF37]/25 text-[#F5D76E] rounded-xl transition-colors"
                          title={st('statusFieldLabel')}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onRemoveScheme(rawItem.scheme_id)}
                          className="p-2 bg-[#111111] hover:bg-rose-950/60 border border-rose-500/30 text-rose-400 rounded-xl transition-colors"
                          title={st('removeBtn')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <a
                        href={rawItem.official_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 text-xs font-extrabold text-[#080808] bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 rounded-xl transition-all flex items-center gap-1.5"
                      >
                        <span>{st('officialPortalBtn')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
