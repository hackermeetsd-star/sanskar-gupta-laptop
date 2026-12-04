import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  PhoneCall,
  User,
  Mail,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ExternalLink,
  Building2,
} from 'lucide-react';
import { CitizenUser, OfficeAppointment, SelectedOffice } from '../types';

export interface AppointmentBookingTarget {
  office: SelectedOffice;
  schemeId?: string;
  schemeTitle?: string;
  documentId?: string;
  documentName?: string;
  department?: string;
  officialAppointmentUrl?: string;
}

interface AppointmentBookingModalProps {
  target: AppointmentBookingTarget | null;
  citizenUser: CitizenUser | null;
  authToken: string | null;
  onClose: () => void;
  onBooked: (appointment: OfficeAppointment) => void;
  onViewAppointments: () => void;
}

const TIME_SLOTS = [
  '10:00 AM - 11:00 AM',
  '11:30 AM - 12:30 PM',
  '02:00 PM - 03:00 PM',
  '03:30 PM - 04:30 PM',
];

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export const AppointmentBookingModal: React.FC<AppointmentBookingModalProps> = ({
  target,
  citizenUser,
  authToken,
  onClose,
  onBooked,
  onViewAppointments,
}) => {
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState(getTomorrowIsoDate());
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<OfficeAppointment | null>(null);

  useEffect(() => {
    if (!target) return;
    setConfirmed(null);
    setError('');
    setApplicantName(citizenUser?.full_name || '');
    setApplicantEmail(citizenUser?.email || '');
    setPreferredDate(getTomorrowIsoDate());
    setPreferredSlot(TIME_SLOTS[0]);
    setNotes('');
  }, [target, citizenUser]);

  useEffect(() => {
    if (!target) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [target, onClose]);

  if (!target) return null;

  const { office } = target;
  const subjectTitle = target.schemeTitle || target.documentName || office.schemeTitle || office.documentName || 'Citizen Services Assistance';
  const department = target.department || office.department || 'District Citizen Facilitation Centre';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = applicantPhone.replace(/\D/g, '');
    if (applicantName.trim().length < 2) {
      setError('Please enter the applicant full name.');
      return;
    }
    if (cleanPhone.length < 10 || cleanPhone.length > 13) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!preferredDate) {
      setError('Please choose a preferred appointment date.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          purpose_type: target.schemeId || target.schemeTitle ? 'scheme' : target.documentId || target.documentName ? 'document' : 'general',
          scheme_id: target.schemeId || office.schemeId || null,
          scheme_title: target.schemeTitle || office.schemeTitle || null,
          document_id: target.documentId || office.documentId || null,
          document_name: target.documentName || office.documentName || null,
          department,
          office_name: office.name,
          office_address: office.address,
          office_phone: office.phone || null,
          office_lat: office.lat ?? null,
          office_lng: office.lng ?? null,
          office_place_id: office.id || null,
          applicant_name: applicantName.trim(),
          applicant_phone: cleanPhone,
          applicant_email: applicantEmail.trim() || null,
          preferred_date: preferredDate,
          preferred_slot: preferredSlot,
          notes: notes.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not confirm appointment. Please verify your inputs.');
        setSubmitting(false);
        return;
      }

      setConfirmed(data.appointment);
      onBooked(data.appointment);
    } catch {
      setError('Network error while saving your appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Book Government Office Assistance Appointment"
    >
      <div className="bg-[#0C0C0C] border border-[#D4AF37]/45 rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.9)]">
        {/* Header */}
        <div className="bg-[#111111] border-b border-[#D4AF37]/25 px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F5D76E]">
              <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Scheme Setu Appointment Desk</span>
            </div>
            <h2 className="text-lg font-black text-white mt-0.5 truncate">
              {confirmed ? 'Appointment Confirmed' : 'Schedule Office Assistance Visit'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment modal"
            className="p-2 rounded-xl bg-[#1A1A1A] hover:bg-[#252525] text-[#B8B8B8] hover:text-white border border-[#2C2C2C] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Selected Office Summary */}
          <div className="bg-[#151515] border border-[#D4AF37]/30 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-[#F5D76E]">{subjectTitle}</p>
                <p className="text-sm font-extrabold text-white mt-0.5">{office.name}</p>
                <p className="text-xs text-[#B8B8B8] mt-0.5 leading-relaxed">{office.address}</p>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-[#D4D4D4]">
                  <span>Dept: {department}</span>
                  {office.phone && (
                    <span className="inline-flex items-center gap-1 text-[#F5D76E]">
                      <PhoneCall className="w-3 h-3" />
                      <span>{office.phone}</span>
                    </span>
                  )}
                  {office.distanceKm !== undefined && (
                    <span className="inline-flex items-center gap-1 text-[#F5D76E]">
                      <MapPin className="w-3 h-3" />
                      <span>{office.distanceKm} km away</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {confirmed ? (
            <div className="bg-[#161207] border border-[#D4AF37]/50 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-[#F5D76E]" />
                </div>
                <div>
                  <p className="text-xs text-[#B8B8B8] font-semibold">Booking Reference Number</p>
                  <p className="text-lg font-mono font-black text-[#F5D76E]">{confirmed.booking_ref}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-[#0B0B0B] border border-[#D4AF37]/20 rounded-xl p-3.5">
                <div>
                  <p className="text-[#888]">Applicant</p>
                  <p className="text-white font-bold mt-0.5">{confirmed.applicant_name}</p>
                </div>
                <div>
                  <p className="text-[#888]">Mobile</p>
                  <p className="text-white font-bold mt-0.5">{confirmed.applicant_phone}</p>
                </div>
                <div>
                  <p className="text-[#888]">Preferred Date</p>
                  <p className="text-[#F5D76E] font-bold mt-0.5">{confirmed.preferred_date}</p>
                </div>
                <div>
                  <p className="text-[#888]">Time Slot</p>
                  <p className="text-[#F5D76E] font-bold mt-0.5">{confirmed.preferred_slot}</p>
                </div>
              </div>

              <p className="text-xs text-[#CCCCCC] leading-relaxed">
                Your assistance visit is saved in Scheme Setu and added to your Notification Center. Please carry original Aadhaar, address/income proof, and scheme-specific documents when visiting the office.
              </p>

              {target.officialAppointmentUrl && (
                <a
                  href={target.officialAppointmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5D76E] underline"
                >
                  <span>Also confirm statutory biometric slot on official portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-[#1A1A1A] hover:bg-[#252525] text-white text-xs font-bold border border-[#333] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewAppointments();
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold cursor-pointer"
                >
                  View in My Appointments
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
                    Applicant Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={e => setApplicantName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
                    10-Digit Mobile Number *
                  </label>
                  <div className="relative">
                    <PhoneCall className="w-3.5 h-3.5 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      maxLength={13}
                      value={applicantPhone}
                      onChange={e => setApplicantPhone(e.target.value.replace(/[^\d+]/g, ''))}
                      placeholder="e.g. 9876543210"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
                    Preferred Visit Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={preferredDate}
                      onChange={e => setPreferredDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
                    Preferred Time Slot *
                  </label>
                  <div className="relative">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={preferredSlot}
                      onChange={e => setPreferredSlot(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
                    >
                      {TIME_SLOTS.map(slot => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
                  Email (Optional)
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={applicantEmail}
                    onChange={e => setApplicantEmail(e.target.value)}
                    placeholder="citizen@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
                  Purpose / Documents Carrying (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. Verification of Aadhaar, income certificate & pension application form"
                  className="w-full px-3 py-2 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white text-xs font-medium focus:outline-none focus:border-[#F5D76E]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-[#1A1A1A] hover:bg-[#252525] text-[#B8B8B8] hover:text-white text-xs font-bold border border-[#333] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808] text-xs font-extrabold inline-flex items-center gap-2 hover:brightness-110 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{submitting ? 'Confirming...' : 'Confirm Appointment'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
