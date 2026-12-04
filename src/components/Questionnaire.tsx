import React, { useState, useEffect } from 'react';
import { UserProfile, EligibilityResults, CitizenUser } from '../types';
import { ChevronRight, ChevronLeft, CheckCircle2, AlertCircle, UserCheck } from 'lucide-react';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

interface QuestionnaireProps {
  onResultsEvaluated: (results: EligibilityResults, profile: UserProfile) => void;
  language: string;
  prefillUser?: CitizenUser | null;
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands',
  'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi',
  'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const Questionnaire: React.FC<QuestionnaireProps> = ({
  onResultsEvaluated,
  prefillUser = null,
}) => {
  const { st, tState, tEnum } = useSchemeTranslation();
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [profile, setProfile] = useState<UserProfile>({
    age: prefillUser?.age ?? 30,
    state: prefillUser?.state || 'Chhattisgarh',
    district: prefillUser?.district || 'Raipur',
    residence_type: 'Rural',
    gender: prefillUser?.gender || 'All',
    marital_status: 'Married',
    annual_income: prefillUser?.annual_income ?? 180000,
    category: prefillUser?.category || 'OBC',
    occupation: prefillUser?.occupation || 'Farmer',
    land_ownership_acres: 2,
    education_level: 'High School',
  });

  useEffect(() => {
    if (!prefillUser) return;
    setProfile(prev => ({
      ...prev,
      ...(prefillUser.age !== null && prefillUser.age !== undefined ? { age: prefillUser.age } : {}),
      ...(prefillUser.state ? { state: prefillUser.state } : {}),
      ...(prefillUser.district ? { district: prefillUser.district } : {}),
      ...(prefillUser.gender ? { gender: prefillUser.gender } : {}),
      ...(prefillUser.category ? { category: prefillUser.category } : {}),
      ...(prefillUser.occupation ? { occupation: prefillUser.occupation } : {}),
      ...(prefillUser.annual_income !== null && prefillUser.annual_income !== undefined
        ? { annual_income: prefillUser.annual_income }
        : {}),
    }));
  }, [prefillUser]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: keyof UserProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/eligibility/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error('Failed to evaluate eligibility');
      const data = await res.json();
      onResultsEvaluated(data, profile);
    } catch {
      setError(st('qEvalError'));
    } finally {
      setLoading(false);
    }
  };

  const progressPercentage = (step / totalSteps) * 100;

  const inputClass =
    'w-full px-4 py-3 rounded-xl bg-[#171717] border border-[#D4AF37]/30 focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] text-white font-medium outline-none';
  const labelClass = 'block text-xs font-bold uppercase tracking-wider text-[#B8B8B8] mb-1.5';

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-[#111111] rounded-3xl shadow-2xl border border-[#D4AF37]/30 overflow-hidden">
        {/* Header & Progress Bar */}
        <div className="bg-[#171717] border-b border-[#D4AF37]/25 p-8 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase tracking-wider bg-[#111111] text-[#F5D76E] font-bold px-3 py-1 rounded-lg border border-[#D4AF37]/40">
              {`${st('qStepOf')} ${step} ${st('qOfWord')} ${totalSteps}`}
            </span>
            <span className="text-xs text-[#D4AF37] font-mono font-bold">
              {Math.round(progressPercentage)}% {st('qCompleted')}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            {st('qTitle')}
          </h2>
          <p className="text-sm text-[#B8B8B8] mt-1">
            {st('qSubtitle')}
          </p>

          <div className="w-full bg-[#080808] h-2 rounded-full mt-6 overflow-hidden border border-[#D4AF37]/20">
            <div
              className="bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] h-full transition-all duration-300 rounded-full"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Form Body */}
        <div className="p-8 space-y-6">
          {prefillUser && (
            <div className="p-3.5 bg-[#171717] border border-[#D4AF37]/30 text-[#F5D76E] rounded-xl text-xs flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>
                Pre-filled from {prefillUser.full_name}&apos;s Citizen Profile · Adjust any details below before evaluating.
              </span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-950/60 border border-rose-500/40 text-rose-200 rounded-xl text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h3 className="text-lg font-bold text-[#F5D76E] border-b border-[#D4AF37]/20 pb-2">
                {st('qStep1Title')}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>{st('qAgeLabel')}</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={profile.age}
                    onChange={e => handleChange('age', parseInt(e.target.value) || 0)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>{st('qStateLabel')}</label>
                  <select
                    value={profile.state}
                    onChange={e => handleChange('state', e.target.value)}
                    className={inputClass}
                  >
                    {INDIAN_STATES.map(s => (
                      <option key={s} value={s} className="bg-[#111111]">
                        {tState(s)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>{st('qDistrictLabel')}</label>
                  <input
                    type="text"
                    value={profile.district}
                    onChange={e => handleChange('district', e.target.value)}
                    className={inputClass}
                    placeholder={st('qDistrictPlaceholder')}
                  />
                </div>

                <div>
                  <label className={labelClass}>{st('qAreaLabel')}</label>
                  <select
                    value={profile.residence_type}
                    onChange={e => handleChange('residence_type', e.target.value)}
                    className={inputClass}
                  >
                    <option value="Rural" className="bg-[#111111]">{st('qRuralOption')}</option>
                    <option value="Urban" className="bg-[#111111]">{st('qUrbanOption')}</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>{st('qGenderLabel')}</label>
                  <select
                    value={profile.gender}
                    onChange={e => handleChange('gender', e.target.value)}
                    className={inputClass}
                  >
                    <option value="All" className="bg-[#111111]">{st('qGenderAllOption')}</option>
                    <option value="Female" className="bg-[#111111]">{tEnum('Female')}</option>
                    <option value="Male" className="bg-[#111111]">{tEnum('Male')}</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>{st('qMaritalLabel')}</label>
                  <select
                    value={profile.marital_status}
                    onChange={e => handleChange('marital_status', e.target.value)}
                    className={inputClass}
                  >
                    <option value="Married" className="bg-[#111111]">{tEnum('Married')}</option>
                    <option value="Unmarried" className="bg-[#111111]">{tEnum('Unmarried')}</option>
                    <option value="Widowed" className="bg-[#111111]">{tEnum('Widowed')}</option>
                    <option value="Divorced" className="bg-[#111111]">{tEnum('Divorced')}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h3 className="text-lg font-bold text-[#F5D76E] border-b border-[#D4AF37]/20 pb-2">
                {st('qStep2Title')}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>
                    {st('qIncomeLabel')}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-[#D4AF37] font-bold">₹</span>
                    <input
                      type="number"
                      step="10000"
                      min="0"
                      value={profile.annual_income}
                      onChange={e => handleChange('annual_income', parseFloat(e.target.value) || 0)}
                      className="w-full pl-9 pr-4 py-3 rounded-xl bg-[#171717] border border-[#D4AF37]/30 focus:ring-2 focus:ring-[#D4AF37] text-white font-mono font-medium outline-none"
                    />
                  </div>
                  <p className="text-xs text-[#B8B8B8] mt-1.5">
                    {st('qIncomeHint')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h3 className="text-lg font-bold text-[#F5D76E] border-b border-[#D4AF37]/20 pb-2">
                {st('qStep3Title')}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>{st('qSocialCatLabel')}</label>
                  <select
                    value={profile.category}
                    onChange={e => handleChange('category', e.target.value)}
                    className={inputClass}
                  >
                    <option value="General" className="bg-[#111111]">{tEnum('General')}</option>
                    <option value="OBC" className="bg-[#111111]">{tEnum('OBC')}</option>
                    <option value="SC" className="bg-[#111111]">{tEnum('SC')}</option>
                    <option value="ST" className="bg-[#111111]">{tEnum('ST')}</option>
                    <option value="EWS" className="bg-[#111111]">{tEnum('EWS')}</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>{st('qEducationLabel')}</label>
                  <select
                    value={profile.education_level}
                    onChange={e => handleChange('education_level', e.target.value)}
                    className={inputClass}
                  >
                    <option value="All" className="bg-[#111111]">{tEnum('Any / General')}</option>
                    <option value="Below High School" className="bg-[#111111]">{tEnum('Below High School')}</option>
                    <option value="High School" className="bg-[#111111]">{tEnum('High School (10th / 12th)')}</option>
                    <option value="Graduate" className="bg-[#111111]">{tEnum('Graduate / Undergraduate')}</option>
                    <option value="Post Graduate" className="bg-[#111111]">{tEnum('Post Graduate & Above')}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h3 className="text-lg font-bold text-[#F5D76E] border-b border-[#D4AF37]/20 pb-2">
                {st('qStep4Title')}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>{st('qOccupationLabel')}</label>
                  <select
                    value={profile.occupation}
                    onChange={e => handleChange('occupation', e.target.value)}
                    className={inputClass}
                  >
                    <option value="Farmer" className="bg-[#111111]">{tEnum('Farmer')}</option>
                    <option value="Student" className="bg-[#111111]">{tEnum('Student')}</option>
                    <option value="Business" className="bg-[#111111]">{tEnum('Business Owner / MSME')}</option>
                    <option value="Salaried" className="bg-[#111111]">{tEnum('Salaried Employee')}</option>
                    <option value="Unemployed" className="bg-[#111111]">{tEnum('Unemployed')}</option>
                    <option value="Daily Wage" className="bg-[#111111]">{tEnum('Daily Wage Worker')}</option>
                    <option value="Homemaker" className="bg-[#111111]">{tEnum('Homemaker')}</option>
                    <option value="Senior Citizen" className="bg-[#111111]">{tEnum('Senior Citizen')}</option>
                  </select>
                </div>

                {profile.occupation === 'Farmer' && (
                  <div>
                    <label className={labelClass}>
                      {st('qLandLabel')}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={profile.land_ownership_acres}
                      onChange={e => handleChange('land_ownership_acres', parseFloat(e.target.value) || 0)}
                      className={inputClass}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-[#D4AF37]/20">
            {step > 1 ? (
              <button
                onClick={handlePrev}
                className="px-6 py-3 border border-[#D4AF37]/30 bg-[#171717] text-white font-semibold rounded-xl hover:border-[#F5D76E] transition-colors flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4 text-[#D4AF37]" />
                <span>{st('qBackBtn')}</span>
              </button>
            ) : (
              <div />
            )}

            <button
              onClick={handleNext}
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] hover:brightness-110 text-[#080808] font-extrabold rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span>{st('qEvaluating')}</span>
              ) : step === totalSteps ? (
                <>
                  <span>{st('qSubmitBtn')}</span>
                  <CheckCircle2 className="w-5 h-5 text-[#080808]" />
                </>
              ) : (
                <>
                  <span>{st('qNextBtn')}</span>
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
