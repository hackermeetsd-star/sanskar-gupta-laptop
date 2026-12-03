import React, { useState } from 'react';
import {
  ShieldCheck,
  QrCode,
  Stamp,
  FileSpreadsheet,
  HeartPulse,
  Car,
  Building2,
  GraduationCap,
  Sprout,
  Scale,
  Landmark,
  Users,
  Smartphone,
  Award
} from 'lucide-react';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';

interface DocumentSamplePreviewProps {
  sampleType: string;
  documentName: string;
  sampleImageUrl?: string;
  language: string;
  compact?: boolean;
}

interface CardSpec {
  headerBg: string;
  accentBg: string;
  title: string;
  subtitle: string;
  codeLabel: string;
  dummyCode: string;
  holderName: string;
  fields: { label: string; value: string }[];
  layout: 'card' | 'certificate' | 'ledger' | 'stamp' | 'passbook' | 'passport';
}

function getCardSpec(sampleType: string, documentName: string): CardSpec {
  switch (sampleType) {
    case 'aadhaar':
      return {
        headerBg: 'from-orange-500 via-white to-emerald-600',
        accentBg: 'bg-blue-900',
        title: 'GOVERNMENT OF INDIA · भारत सरकार',
        subtitle: 'Unique Identification Authority of India (UIDAI)',
        codeLabel: 'Aadhaar No. (Specimen)',
        dummyCode: '0000 0000 0000',
        holderName: 'DEMO CITIZEN / नमूना नागरिक',
        fields: [
          { label: 'DOB / जन्म तिथि', value: '01/01/1990' },
          { label: 'Gender', value: 'FEMALE / MALE' },
          { label: 'VID', value: '9999 0000 1111 2222' }
        ],
        layout: 'card'
      };
    case 'pan':
      return {
        headerBg: 'from-sky-700 to-blue-900',
        accentBg: 'bg-sky-900',
        title: 'INCOME TAX DEPARTMENT · GOVT. OF INDIA',
        subtitle: 'Permanent Account Number (e-PAN Card)',
        codeLabel: 'PAN Number',
        dummyCode: 'ABCDE0000F',
        holderName: 'SAMPLE APPLICANT NAME',
        fields: [
          { label: "Father's Name", value: 'SPECIMEN GUARDIAN' },
          { label: 'Date of Birth', value: '01/01/1990' }
        ],
        layout: 'card'
      };
    case 'voter':
      return {
        headerBg: 'from-indigo-900 to-blue-800',
        accentBg: 'bg-amber-600',
        title: 'ELECTION COMMISSION OF INDIA',
        subtitle: 'Elector Photo Identity Card (e-EPIC)',
        codeLabel: 'EPIC Number',
        dummyCode: 'XYZ0000000',
        holderName: 'DEMO ELECTOR NAME',
        fields: [
          { label: 'Relation', value: 'DEMO GUARDIAN' },
          { label: 'Constituency', value: '01 - SAMPLE NAGAR' }
        ],
        layout: 'card'
      };
    case 'passport':
      return {
        headerBg: 'from-slate-900 to-blue-950',
        accentBg: 'bg-amber-500',
        title: 'REPUBLIC OF INDIA · भारत गणराज्य',
        subtitle: 'PASSPORT / पासपोर्ट (Specimen Bio Page)',
        codeLabel: 'Passport No.',
        dummyCode: 'Z0000000',
        holderName: 'SURNAME / GIVEN NAME (SAMPLE)',
        fields: [
          { label: 'Nationality', value: 'INDIAN' },
          { label: 'Place of Issue', value: 'RPO SAMPLE CITY' },
          { label: 'Valid Upto', value: '01/01/2036' }
        ],
        layout: 'passport'
      };
    case 'dl':
      return {
        headerBg: 'from-amber-600 to-blue-900',
        accentBg: 'bg-blue-900',
        title: 'INDIAN UNION DRIVING LICENCE',
        subtitle: 'Ministry of Road Transport & Highways (Sarathi)',
        codeLabel: 'DL Number',
        dummyCode: 'XX00 20260000000',
        holderName: 'DEMO DRIVER NAME',
        fields: [
          { label: 'COV', value: 'MCWG / LMV' },
          { label: 'Blood Group', value: 'O+' },
          { label: 'Valid Till', value: '01/01/2046' }
        ],
        layout: 'card'
      };
    case 'vehicle_rc':
      return {
        headerBg: 'from-teal-800 to-slate-900',
        accentBg: 'bg-teal-700',
        title: 'CERTIFICATE OF REGISTRATION (FORM 23A)',
        subtitle: 'State Transport Department · Vahan',
        codeLabel: 'Regn. Number',
        dummyCode: 'XX-00-AB-0000',
        holderName: 'SAMPLE VEHICLE OWNER',
        fields: [
          { label: 'Vehicle Class', value: 'M-CYCLE / LMV' },
          { label: 'Fuel', value: 'PETROL / EV' },
          { label: 'Reg. Validity', value: '15 YEARS' }
        ],
        layout: 'card'
      };
    case 'udid':
      return {
        headerBg: 'from-blue-800 to-indigo-900',
        accentBg: 'bg-emerald-700',
        title: 'UNIQUE DISABILITY ID (UDID)',
        subtitle: 'Dept. of Empowerment of Persons with Disabilities',
        codeLabel: 'UDID Number',
        dummyCode: 'XX0000000000000000',
        holderName: 'DEMO BENEFICIARY',
        fields: [
          { label: 'Disability %', value: 'SPECIMEN %' },
          { label: 'Card Color', value: 'WHITE / YELLOW / BLUE' }
        ],
        layout: 'card'
      };
    case 'eshram':
      return {
        headerBg: 'from-amber-500 to-orange-600',
        accentBg: 'bg-slate-900',
        title: 'e-SHRAM UNIVERSAL ACCOUNT CARD',
        subtitle: 'Ministry of Labour & Employment, Govt. of India',
        codeLabel: 'UAN Number',
        dummyCode: '0000 0000 0000',
        holderName: 'DEMO WORKER NAME',
        fields: [
          { label: 'Occupation', value: 'UNORGANISED SECTOR' },
          { label: 'Accident Cover', value: 'PMSBY ₹2 LAKH' }
        ],
        layout: 'card'
      };
    case 'ayushman':
      return {
        headerBg: 'from-blue-900 via-blue-700 to-amber-500',
        accentBg: 'bg-amber-500',
        title: 'AYUSHMAN BHARAT · PM-JAY CARD',
        subtitle: 'National Health Authority · ₹5 Lakh Health Cover',
        codeLabel: 'PM-JAY / ABHA ID',
        dummyCode: 'P-XXXX-0000-0000',
        holderName: 'DEMO FAMILY MEMBER',
        fields: [
          { label: 'Coverage', value: '₹5,00,000 / FAMILY / YR' },
          { label: 'Status', value: 'VERIFIED E-KYC' }
        ],
        layout: 'card'
      };
    case 'abha':
      return {
        headerBg: 'from-cyan-700 to-blue-900',
        accentBg: 'bg-cyan-700',
        title: 'AYUSHMAN BHARAT HEALTH ACCOUNT (ABHA)',
        subtitle: 'National Health Authority · Digital Health ID',
        codeLabel: '14-Digit ABHA No.',
        dummyCode: '00-0000-0000-0000',
        holderName: 'DEMO PATIENT NAME',
        fields: [
          { label: 'ABHA Address', value: 'demo@abdm' },
          { label: 'Records', value: 'LINKED DIGITALLY' }
        ],
        layout: 'card'
      };
    case 'ration':
      return {
        headerBg: 'from-emerald-800 to-teal-900',
        accentBg: 'bg-emerald-700',
        title: 'NATIONAL FOOD SECURITY ACT (NFSA)',
        subtitle: 'Digital Ration Card · State Food & Civil Supplies',
        codeLabel: 'Ration Card No.',
        dummyCode: 'RC-0000-000000',
        holderName: 'HEAD OF FAMILY (DEMO)',
        fields: [
          { label: 'Category', value: 'PHH / AAY / APL' },
          { label: 'FPS Code', value: 'SAMPLE RATION SHOP' }
        ],
        layout: 'card'
      };
    case 'family_id':
      return {
        headerBg: 'from-violet-800 to-indigo-900',
        accentBg: 'bg-violet-700',
        title: 'STATE FAMILY ID / SAMAGRA / PPP',
        subtitle: 'Integrated Citizen Household Registry',
        codeLabel: 'Family ID',
        dummyCode: 'FAM-00000000',
        holderName: 'DEMO HOUSEHOLD HEAD',
        fields: [
          { label: 'Members', value: '04 VERIFIED MEMBERS' },
          { label: 'Member ID', value: '9-DIGIT SAMPLE' }
        ],
        layout: 'card'
      };
    case 'kisan_id':
      return {
        headerBg: 'from-green-700 to-emerald-900',
        accentBg: 'bg-green-700',
        title: 'AGRISTACK FARMER ID / KISAN CARD',
        subtitle: 'Dept. of Agriculture & Farmers Welfare',
        codeLabel: 'Farmer ID',
        dummyCode: 'IN-XX-0000-0000',
        holderName: 'DEMO FARMER NAME',
        fields: [
          { label: 'Land Parcel', value: 'KHASRA LINKED' },
          { label: 'DBT Status', value: 'NPCI SEEDED' }
        ],
        layout: 'card'
      };
    case 'senior_id':
      return {
        headerBg: 'from-amber-700 to-slate-800',
        accentBg: 'bg-amber-700',
        title: 'SENIOR CITIZEN IDENTITY CARD',
        subtitle: 'State Social Welfare / Maintenance Tribunal',
        codeLabel: 'Senior ID No.',
        dummyCode: 'SC-2026-00000',
        holderName: 'DEMO SENIOR CITIZEN',
        fields: [
          { label: 'Age Bracket', value: '60+ YEARS' },
          { label: 'Blood Group', value: 'B+' }
        ],
        layout: 'card'
      };
    case 'digilocker':
      return {
        headerBg: 'from-indigo-700 to-purple-900',
        accentBg: 'bg-indigo-700',
        title: 'DIGILOCKER ISSUED DOCUMENT VAULT',
        subtitle: 'Ministry of Electronics & IT (IT Act 2000 Valid)',
        codeLabel: 'DigiLocker URI',
        dummyCode: 'in.gov.uidai-AADHAAR-DEMO',
        holderName: 'DEMO CITIZEN ACCOUNT',
        fields: [
          { label: 'Issuer', value: 'DIRECT GOVT API' },
          { label: 'Validity', value: 'AT PAR WITH ORIGINAL' }
        ],
        layout: 'card'
      };
    case 'land_record':
      return {
        headerBg: 'from-stone-700 to-slate-800',
        accentBg: 'bg-stone-700',
        title: 'BHULEKH / BHUINYA RECORD OF RIGHTS',
        subtitle: 'Khasra (P-II) / Khatauni / B-1 / 7-12 Extract',
        codeLabel: 'Khasra / Survey No.',
        dummyCode: 'KHASRA 123/4 · AREA 1.25 HA',
        holderName: 'BHOOMISWAMI (SPECIMEN)',
        fields: [
          { label: 'Tehsil / Halka', value: 'SAMPLE TEHSIL' },
          { label: 'Crop / Irrigation', value: 'KHARIF / RABI' }
        ],
        layout: 'ledger'
      };
    case 'property_registry':
    case 'legal_affidavit':
      return {
        headerBg: 'from-emerald-900 to-slate-900',
        accentBg: 'bg-emerald-800',
        title: sampleType === 'property_registry' ? 'INDIAN NON-JUDICIAL e-STAMP / SALE DEED' : 'INDIAN NON-JUDICIAL e-STAMP AFFIDAVIT',
        subtitle: 'Department of Registration & Stamps',
        codeLabel: 'e-Stamp Certificate No.',
        dummyCode: 'IN-XX00000000000000Y',
        holderName: 'EXECUTANT / DEPONENT (SAMPLE)',
        fields: [
          { label: 'Stamp Duty', value: 'PAID VIA SHCIL / PORTAL' },
          { label: 'Attestation', value: 'SUB-REGISTRAR / NOTARY' }
        ],
        layout: 'stamp'
      };
    case 'bank_passbook':
      return {
        headerBg: 'from-blue-950 to-slate-900',
        accentBg: 'bg-blue-900',
        title: 'NATIONALISED / PMJDY BANK PASSBOOK',
        subtitle: 'Account Statement & DBT Seeding Specimen',
        codeLabel: 'Account / IFSC',
        dummyCode: 'A/C XXXX0000 · IFSC SBIN0000000',
        holderName: 'DEMO ACCOUNT HOLDER',
        fields: [
          { label: 'Aadhaar Seeding', value: 'DBT / NPCI ACTIVE' },
          { label: 'Branch', value: 'SAMPLE MAIN BRANCH' }
        ],
        layout: 'passbook'
      };
    default: {
      const upperTitle = documentName.toUpperCase();
      return {
        headerBg: 'from-blue-900 to-slate-900',
        accentBg: 'bg-blue-900',
        title: 'GOVERNMENT OF INDIA / STATE e-DISTRICT',
        subtitle: upperTitle,
        codeLabel: 'Digital Certificate No.',
        dummyCode: 'CERT/2026/0000000',
        holderName: 'DEMO APPLICANT NAME',
        fields: [
          { label: 'Issuing Authority', value: 'TEHSILDAR / COMPETENT OFFICER' },
          { label: 'Verification', value: 'QR / DIGITAL SIGNATURE' },
          { label: 'Issue Date', value: 'DD/MM/2026' }
        ],
        layout: 'certificate'
      };
    }
  }
}

function renderSampleIcon(sampleType: string) {
  if (sampleType.includes('health') || sampleType === 'ayushman' || sampleType === 'abha') {
    return <HeartPulse className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType === 'dl' || sampleType === 'vehicle_rc') {
    return <Car className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType.includes('education')) {
    return <GraduationCap className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType === 'kisan_id' || sampleType === 'land_record') {
    return <Sprout className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType === 'legal_affidavit' || sampleType === 'property_registry') {
    return <Scale className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType === 'udyam' || sampleType === 'gst' || sampleType === 'fssai') {
    return <Building2 className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType === 'bank_passbook' || sampleType === 'jeevan_pramaan') {
    return <Landmark className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType === 'family_id' || sampleType === 'ration') {
    return <Users className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType === 'digilocker') {
    return <Smartphone className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  if (sampleType.startsWith('certificate')) {
    return <Award className="w-5 h-5 text-white" aria-hidden="true" />;
  }
  return <ShieldCheck className="w-5 h-5 text-white" aria-hidden="true" />;
}

export const DocumentSamplePreview: React.FC<DocumentSamplePreviewProps> = ({
  sampleType,
  documentName,
  sampleImageUrl,
  compact = false,
}) => {
  const { dtDoc, st } = useSchemeTranslation();
  const [imgError, setImgError] = useState(false);
  const spec = getCardSpec(sampleType, documentName);
  const watermarkLabel = dtDoc('sampleWatermark');

  if (sampleImageUrl && !imgError) {
    return (
      <div className={`relative rounded-2xl overflow-hidden border border-[#D4AF37]/40 bg-[#151515] ${compact ? 'h-36' : 'h-64'}`}>
        <img
          src={sampleImageUrl}
          alt={`${documentName} sample specimen`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none flex items-center justify-center bg-[#080808]/30"
        >
          <span className="-rotate-12 px-4 py-1.5 rounded border-2 border-[#D4AF37] bg-[#080808]/90 text-[#F5D76E] font-black tracking-widest text-xs uppercase shadow-lg">
            {watermarkLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label={`${documentName} ${watermarkLabel}`}
      className={`relative rounded-2xl overflow-hidden border border-[#D4AF37]/35 bg-white shadow-md select-none ${
        compact ? 'p-3' : 'p-4 sm:p-5'
      }`}
    >
      {/* Top Specimen Strip */}
      <div className={`rounded-xl bg-gradient-to-r ${spec.headerBg} ${compact ? 'p-2.5' : 'p-3.5'} flex items-center justify-between gap-2`}>
        <div className="flex items-center gap-2 min-w-0">
          <div className={`w-8 h-8 rounded-lg ${spec.accentBg} flex items-center justify-center shrink-0 shadow-sm`}>
            {renderSampleIcon(sampleType)}
          </div>
          <div className="min-w-0">
            <p className={`text-[10px] font-extrabold uppercase tracking-wider truncate ${
              sampleType === 'aadhaar' ? 'text-slate-900' : 'text-white'
            }`}>
              {spec.title}
            </p>
            {!compact && (
              <p className={`text-[11px] font-medium truncate ${
                sampleType === 'aadhaar' ? 'text-slate-700' : 'text-white/85'
              }`}>
                {spec.subtitle}
              </p>
            )}
          </div>
        </div>
        <QrCode
          className={`${compact ? 'w-6 h-6' : 'w-8 h-8'} shrink-0 ${
            sampleType === 'aadhaar' ? 'text-slate-900' : 'text-white/90'
          }`}
          aria-hidden="true"
        />
      </div>

      {/* Specimen Body */}
      <div className={`mt-3 ${compact ? 'space-y-1.5' : 'space-y-3'}`}>
        {spec.layout === 'ledger' ? (
          <div className="border border-slate-200 rounded-lg p-2.5 bg-stone-50/70 text-[11px] space-y-1">
            <div className="flex items-center gap-1.5 text-stone-700 font-bold">
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{spec.dummyCode}</span>
            </div>
            <p className="text-slate-600 font-medium">{spec.holderName}</p>
          </div>
        ) : spec.layout === 'stamp' ? (
          <div className="border-2 border-dashed border-emerald-300 rounded-lg p-2.5 bg-emerald-50/40 text-[11px] space-y-1">
            <div className="flex items-center justify-between text-emerald-900 font-bold">
              <span className="flex items-center gap-1">
                <Stamp className="w-3.5 h-3.5" aria-hidden="true" />
                {spec.codeLabel}
              </span>
              <span className="font-mono">{spec.dummyCode}</span>
            </div>
            {!compact && <p className="text-slate-600">{spec.holderName}</p>}
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {spec.codeLabel}
              </p>
              <p className={`${compact ? 'text-xs' : 'text-sm'} font-mono font-extrabold text-slate-900 truncate`}>
                {spec.dummyCode}
              </p>
              <p className="text-[11px] font-semibold text-slate-700 truncate">
                {spec.holderName}
              </p>
              {!compact && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  {spec.fields.map((f, i) => (
                    <div key={i}>
                      <span className="block text-[9px] uppercase font-bold text-slate-400">{f.label}</span>
                      <span className="block text-[11px] font-semibold text-slate-800">{f.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {!compact && (
              <div className="w-16 h-20 rounded-lg bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-[9px] font-bold text-slate-400 shrink-0 text-center px-1">
                <span>{st('docSpecimenPhoto')}</span>
                <span>{st('docSpecimenBadge')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mandatory Watermark Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
      >
        <span className={`-rotate-12 border-2 border-[#D4AF37] bg-[#080808]/85 text-[#F5D76E] font-black uppercase tracking-widest rounded shadow-md ${
          compact ? 'px-2 py-0.5 text-[9px]' : 'px-3.5 py-1 text-xs'
        }`}>
          {watermarkLabel}
        </span>
      </div>
    </div>
  );
};
