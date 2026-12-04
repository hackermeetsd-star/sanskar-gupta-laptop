import React, { useState, useEffect } from 'react';
import {
  X,
  UserCheck,
  LogIn,
  UserPlus,
  LogOut,
  CheckCircle2,
  Bookmark,
  Shield,
  Compass,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { CitizenUser } from '../types';
import { INDIAN_STATES_AND_UTS } from '../data/indianStatesDistricts';

interface AuthProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  citizenUser: CitizenUser | null;
  authToken: string | null;
  savedCount: number;
  onAuthSuccess: (user: CitizenUser, token: string) => void;
  onProfileUpdated: (user: CitizenUser) => void;
  onLoggedOut: () => void;
  onUseProfileForEligibility: () => void;
  onNavigateTab: (tab: string) => void;
}

export const AuthProfileModal: React.FC<AuthProfileModalProps> = ({
  isOpen,
  onClose,
  citizenUser,
  authToken,
  savedCount,
  onAuthSuccess,
  onProfileUpdated,
  onLoggedOut,
  onUseProfileForEligibility,
  onNavigateTab,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [stateVal, setStateVal] = useState('Chhattisgarh');
  const [districtVal, setDistrictVal] = useState('');
  const [ageVal, setAgeVal] = useState<string>('');
  const [genderVal, setGenderVal] = useState('All');
  const [categoryVal, setCategoryVal] = useState('General');
  const [occupationVal, setOccupationVal] = useState('Farmer');
  const [incomeVal, setIncomeVal] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setError('');
      setSuccessMsg('');
      return;
    }
    if (citizenUser) {
      setFullName(citizenUser.full_name || '');
      setEmail(citizenUser.email || '');
      setStateVal(citizenUser.state || 'Chhattisgarh');
      setDistrictVal(citizenUser.district || '');
      setAgeVal(citizenUser.age !== null && citizenUser.age !== undefined ? String(citizenUser.age) : '');
      setGenderVal(citizenUser.gender || 'All');
      setCategoryVal(citizenUser.category || 'General');
      setOccupationVal(citizenUser.occupation || 'Farmer');
      setIncomeVal(
        citizenUser.annual_income !== null && citizenUser.annual_income !== undefined
          ? String(citizenUser.annual_income)
          : ''
      );
    }
  }, [isOpen, citizenUser]);

  if (!isOpen) return null;

  const selectedStateInfo = INDIAN_STATES_AND_UTS.find(s => s.state === stateVal);
  const districtOptions = selectedStateInfo?.districts || ['All Districts'];

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }
    if (mode === 'register' && fullName.trim().length < 2) {
      setError('Please enter your full name (minimum 2 characters).');
      return;
    }
    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? {
              full_name: fullName.trim(),
              email: email.trim(),
              password,
              state: stateVal,
              district: districtVal.trim() || null,
              occupation: occupationVal,
            }
          : {
              email: email.trim(),
              password,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Authentication failed. Please check your details.');
        return;
      }
      onAuthSuccess(data.user, data.token);
      setPassword('');
      setSuccessMsg(mode === 'register' ? 'Citizen account created and signed in.' : 'Signed in successfully.');
    } catch {
      setError('Unable to reach authentication server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const parsedAge = ageVal.trim() !== '' ? Number(ageVal) : null;
      const parsedIncome = incomeVal.trim() !== '' ? Number(incomeVal) : null;

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          state: stateVal,
          district: districtVal.trim() || null,
          age: Number.isFinite(parsedAge) ? parsedAge : null,
          gender: genderVal,
          category: categoryVal,
          occupation: occupationVal,
          annual_income: Number.isFinite(parsedIncome) ? parsedIncome : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Failed to update profile.');
        return;
      }
      onProfileUpdated(data.user);
      setSuccessMsg('Citizen profile saved.');
    } catch {
      setError('Could not save profile changes right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {
        // Ignore network error during sign out
      });
    }
    onLoggedOut();
    setSuccessMsg('');
    setError('');
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#0B0B0B] border border-[#D4AF37]/30 focus:border-[#F5D76E] focus:outline-none text-sm text-white placeholder-[#777777]';
  const labelCls = 'block text-[11px] font-semibold uppercase tracking-wider text-[#B8B8B8] mb-1.5';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Citizen Sign In and Profile"
    >
      <div className="bg-[#111111] border border-[#D4AF37]/40 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 bg-[#171717] border-b border-[#D4AF37]/25 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0B0B0B] border border-[#D4AF37]/45 flex items-center justify-center">
              {citizenUser ? (
                <UserCheck className="w-4 h-4 text-[#F5D76E]" aria-hidden="true" />
              ) : (
                <LogIn className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {citizenUser ? citizenUser.full_name : 'Citizen Access & Profile'}
              </h2>
              <p className="text-xs text-[#B8B8B8]">
                {citizenUser
                  ? `${citizenUser.email} · ${citizenUser.state || 'India'}`
                  : 'Optional account to save your eligibility profile across sessions'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sign In and Profile dialog"
            className="p-2 rounded-lg text-[#B8B8B8] hover:text-white hover:bg-[#222222] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-[#171717] border border-[#D4AF37]/45 text-[#F5D76E] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {!citizenUser ? (
            <>
              {/* Auth Mode Switcher */}
              <div className="grid grid-cols-2 border border-[#D4AF37]/25 rounded-xl p-1 bg-[#0B0B0B]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                    mode === 'login'
                      ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808]'
                      : 'text-[#B8B8B8] hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                    mode === 'register'
                      ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#080808]'
                      : 'text-[#B8B8B8] hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className={labelCls}>Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="e.g. Rajesh Verma"
                      className={inputCls}
                      required
                    />
                  </div>
                )}

                <div>
                  <label className={labelCls}>Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="citizen@example.com"
                    className={inputCls}
                    required
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    Password {mode === 'register' ? '(min. 8 characters)' : ''}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className={inputCls}
                    required
                  />
                </div>

                {mode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className={labelCls}>State / UT</label>
                      <select
                        value={stateVal}
                        onChange={e => setStateVal(e.target.value)}
                        className={inputCls}
                      >
                        {INDIAN_STATES_AND_UTS.map(s => (
                          <option key={s.state} value={s.state} className="bg-[#111111]">
                            {s.state}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Primary Occupation</label>
                      <select
                        value={occupationVal}
                        onChange={e => setOccupationVal(e.target.value)}
                        className={inputCls}
                      >
                        <option value="Farmer">Farmer</option>
                        <option value="Student">Student</option>
                        <option value="Salaried">Salaried</option>
                        <option value="Self-Employed">Self-Employed / Business</option>
                        <option value="Labour">Worker / Labour</option>
                        <option value="Unemployed">Unemployed</option>
                        <option value="Senior Citizen">Senior Citizen</option>
                        <option value="Homemaker">Homemaker</option>
                      </select>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{mode === 'register' ? 'Create Citizen Account' : 'Sign In to SchemeSetu'}</span>
                </button>
              </form>

              <p className="text-[11px] text-[#B8B8B8] leading-relaxed border-t border-[#D4AF37]/15 pt-4">
                Guest access remains open without registration—you can evaluate scheme eligibility, read document guides, and bookmark schemes anytime.
              </p>
            </>
          ) : (
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className={inputCls}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>State / UT</label>
                  <select
                    value={stateVal}
                    onChange={e => setStateVal(e.target.value)}
                    className={inputCls}
                  >
                    {INDIAN_STATES_AND_UTS.map(s => (
                      <option key={s.state} value={s.state} className="bg-[#111111]">
                        {s.state}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelCls}>District</label>
                  <input
                    type="text"
                    list="citizen-district-suggestions"
                    value={districtVal}
                    onChange={e => setDistrictVal(e.target.value)}
                    placeholder="Enter district"
                    className={inputCls}
                  />
                  <datalist id="citizen-district-suggestions">
                    {districtOptions
                      .filter(d => d !== 'All Districts')
                      .map(d => (
                        <option key={d} value={d} />
                      ))}
                  </datalist>
                </div>

                <div>
                  <label className={labelCls}>Age (Years)</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={ageVal}
                    onChange={e => setAgeVal(e.target.value)}
                    placeholder="e.g. 28"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Gender</label>
                  <select
                    value={genderVal}
                    onChange={e => setGenderVal(e.target.value)}
                    className={inputCls}
                  >
                    <option value="All">Prefer Not to Specify</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Social Category</label>
                  <select
                    value={categoryVal}
                    onChange={e => setCategoryVal(e.target.value)}
                    className={inputCls}
                  >
                    <option value="General">General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="EWS">EWS</option>
                    <option value="Minority">Minority</option>
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Occupation</label>
                  <select
                    value={occupationVal}
                    onChange={e => setOccupationVal(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Farmer">Farmer</option>
                    <option value="Student">Student</option>
                    <option value="Salaried">Salaried</option>
                    <option value="Self-Employed">Self-Employed / Business</option>
                    <option value="Labour">Worker / Labour</option>
                    <option value="Unemployed">Unemployed</option>
                    <option value="Senior Citizen">Senior Citizen</option>
                    <option value="Homemaker">Homemaker</option>
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Annual Family Income (₹)</label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={incomeVal}
                    onChange={e => setIncomeVal(e.target.value)}
                    placeholder="e.g. 180000"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold text-xs transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onUseProfileForEligibility();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#D4AF37]/40 text-[#F5D76E] font-bold text-xs transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Check Eligibility Using My Profile</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-auto px-3.5 py-2.5 rounded-xl bg-transparent hover:bg-[#171717] border border-[#D4AF37]/20 text-[#B8B8B8] hover:text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </form>
          )}

          {/* Quick Account & Workspace Links */}
          <div className="pt-4 border-t border-[#D4AF37]/20 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('tracker');
              }}
              className="px-3.5 py-2.5 rounded-xl bg-[#171717] hover:bg-[#1F1F1F] border border-[#D4AF37]/20 text-left transition-colors flex items-center justify-between"
            >
              <span className="text-xs font-semibold text-white flex items-center gap-2">
                <Bookmark className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Saved Tracker</span>
              </span>
              <span className="text-xs font-mono font-bold text-[#F5D76E] tabular-nums">
                {savedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('services');
              }}
              className="px-3.5 py-2.5 rounded-xl bg-[#171717] hover:bg-[#1F1F1F] border border-[#D4AF37]/20 text-left transition-colors flex items-center gap-2 text-xs font-semibold text-white"
            >
              <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Citizen Services</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('admin');
              }}
              className="px-3.5 py-2.5 rounded-xl bg-[#171717] hover:bg-[#1F1F1F] border border-[#D4AF37]/20 text-left transition-colors flex items-center gap-2 text-xs font-semibold text-[#B8B8B8] hover:text-white"
            >
              <Shield className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Admin Console</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
