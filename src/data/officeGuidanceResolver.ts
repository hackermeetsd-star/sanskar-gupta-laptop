export interface OfficeGuidanceProfile {
  department: string;
  officeType: string;
  searchQuery: string;
  availableServices: string[];
  officialAuthorityNote: string;
}

interface ContextInput {
  schemeTitle?: string;
  department?: string;
  category?: string;
  subcategory?: string;
  type?: string;
  state?: string;
  documents?: string[];
  officialLink?: string;
  documentName?: string;
  officeSearchQuery?: string;
  officeServices?: string[];
}

export function resolveOfficeGuidance(ctx: ContextInput): OfficeGuidanceProfile {
  const title = (ctx.schemeTitle || '').trim();
  const docName = (ctx.documentName || '').trim();
  const rawDept = (ctx.department || '').trim();
  const cat = (ctx.category || '').trim();
  const sub = (ctx.subcategory || '').trim();
  const hay = `${title} ${docName} ${rawDept} ${cat} ${sub}`.toLowerCase();
  const stateLabel = ctx.state && ctx.state !== 'All' ? `${ctx.state} ` : '';

  // Document-specific office override when explicit document search query is provided
  if (docName && !title) {
    const query = (ctx.officeSearchQuery || '').trim() || inferDocumentSearchQuery(docName, rawDept);
    const services =
      Array.isArray(ctx.officeServices) && ctx.officeServices.length > 0
        ? ctx.officeServices
        : [
            `${docName} New Application & Form Help`,
            'Document Verification & Attestation',
            'Correction / Update Guidance',
            'Application Status & Receipt Check',
          ];
    return {
      department: rawDept || 'District e-Governance / Citizen Service Department',
      officeType: inferDocumentOfficeType(docName, rawDept),
      searchQuery: query,
      availableServices: services,
      officialAuthorityNote:
        'Final biometric verification or statutory issuance is completed by the authorized government centre or official .gov.in portal.',
    };
  }

  // Pension, Old Age, Widow, Disability / Social Security
  if (/(pension|old age|vridha|vriddha|widow|vidhwa|divyang|disability|udid|social security|nsap|social welfare|atal pension)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Department of Social Welfare & Empowerment`,
      officeType: 'District Social Welfare Officer (DSWO) / Pension Cell / Lok Seva Kendra / CSC',
      searchQuery: 'Social Welfare Office District Pension Office Lok Seva Kendra',
      availableServices: [
        'Pension Eligibility & Age/Income Verification',
        'Life Certificate (Jeevan Pramaan) & Aadhaar Seeding',
        'Bank Passbook DBT Mapping Guidance',
        'Offline Form Submission & Grievance Help',
      ],
      officialAuthorityNote:
        'Pension sanction and DBT verification are processed by the District Social Welfare Office / Tehsil / Municipal sanctioning authority.',
    };
  }

  // Agriculture, Farmers, Kisan, Irrigation, Livestock, Fisheries
  if (/(kisan|farmer|agricult|krishi|fasal|bima|crop|irrigation|soil|seed|dairy|livestock|fisheries|kcc|animal husbandry)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Department of Agriculture & Farmers Welfare`,
      officeType: 'District Agriculture Office / Krishi Vigyan Kendra (KVK) / Patwari / CSC',
      searchQuery: 'District Agriculture Office Krishi Vigyan Kendra',
      availableServices: [
        'Farmer Registration & Land Record (Khasra/Khatauni) Check',
        'PM-KISAN e-KYC & Bank DBT Verification',
        'Subsidy, Soil Health Card & Crop Insurance Help',
        'KCC & Agricultural Equipment Guidance',
      ],
      officialAuthorityNote:
        'Field verification of agricultural land records is performed by the Revenue / Agriculture Department at Block or Tehsil level.',
    };
  }

  // Education, Scholarships, Students, Training
  if (/(scholarship|student|education|school|college|university|hostel|fellowship|vidya|shiksha|post-matric|pre-matric|nsp|tribal welfare)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Department of School / Higher Education & Scholarship Cell`,
      officeType: 'District Education Officer (DEO) / District Welfare Scholarship Cell / CSC',
      searchQuery: 'District Education Office District Welfare Office',
      availableServices: [
        'Pre-Matric / Post-Matric Scholarship Verification',
        'Institute Bonafide, OTR & Caste/Income Document Check',
        'Bank Account Aadhaar NPCI Seeding Help',
        'Scholarship Renewal & Correction Guidance',
      ],
      officialAuthorityNote:
        'Institute verification and scholarship disbursement are processed through your School/College nodal officer and District Scholarship Cell.',
    };
  }

  // Health, Medical, Ayushman, Maternity, Hospital
  if (/(health|medical|ayushman|pm-jay|hospital|asha|janani|maternity|clinic|treatment|disease|abha|cmo)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Department of Health & Family Welfare`,
      officeType: 'Chief Medical & Health Officer (CMO) / District Hospital Ayushman Mitra Desk / CHC',
      searchQuery: 'District Hospital CMO Health Office Ayushman Kendra',
      availableServices: [
        'Ayushman Bharat (PM-JAY) Card & Family e-KYC',
        'Hospital Empanelment & Treatment Coverage Check',
        'Maternity Benefit (PMMVY) & Immunization Registration',
        'Disability (UDID) Medical Board Guidance',
      ],
      officialAuthorityNote:
        'Clinical eligibility and Ayushman card generation require verification at an empanelled hospital Ayushman Mitra desk, PHC/CHC, or CMO office.',
    };
  }

  // Housing, PMAY, Urban Development, Sanitation, Drinking Water
  if (/(housing|awas|aawas|pmay|home|shelter|urban development|municipal|panchayat|toilet|swachh|jal jeevan|water supply)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Urban Development / Rural Development & Housing Department`,
      officeType: 'Municipal Corporation PMAY Cell / Block Development Office (BDO) / Janpad Panchayat',
      searchQuery: 'Municipal Corporation Block Development Office BDO Office',
      availableServices: [
        'PMAY (Urban/Gramin) Survey & Beneficiary List Check',
        'Land Patta / Residence Proof Verification',
        'Geo-Tagging & Installment Release Status Guidance',
        'Gram Panchayat / ULB Application Assistance',
      ],
      officialAuthorityNote:
        'Physical house inspection and geo-tagging are handled by Municipal Urban Local Bodies (Urban) or Block/Janpad Panchayat Offices (Rural).',
    };
  }

  // Women & Child Development
  if (/(women|woman|girl|mahila|ladli|ladki|beti|matru|child|anganwadi|poshan|marriage|kanya)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Department of Women & Child Development (WCD)`,
      officeType: 'District Programme Officer (WCD) / ICDS Office / Anganwadi / Lok Seva Kendra',
      searchQuery: 'Women and Child Development Office District Collectorate Office',
      availableServices: [
        'Women Welfare & Girl Child Benefit Enrollment',
        'Anganwadi / ICDS Centre Verification',
        'Aadhaar-Seeded Single Bank Account Check',
        'Maternity, Marriage & Destitute Women Aid Guidance',
      ],
      officialAuthorityNote:
        'Local field verification for Women & Child welfare schemes is carried out via ICDS Project Offices, Anganwadi Centres, or Municipal wards.',
    };
  }

  // Business, MSME, Startups, Mudra, Loans, Entrepreneurship, Vishwakarma
  if (/(business|msme|startup|mudra|loan|udyam|self employment|artisan|vishwakarma|industry|trade|entrepreneur)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Ministry of MSME / State Industries Department`,
      officeType: 'District Industries Centre (DIC) / Lead Bank Branch / MSME Facilitation Desk / CSC',
      searchQuery: 'District Industries Centre DIC Lead Bank MSME Office',
      availableServices: [
        'Udyam / Artisan (PM Vishwakarma) Registration Help',
        'Detailed Project Report (DPR) & Loan Subsidy Guidance',
        'Collateral-Free Credit Guarantee Information',
        'Toolkits, Skill Verification & Bank Referral Support',
      ],
      officialAuthorityNote:
        'Loan sanction and subsidy appraisals are conducted by Participating Banks, District Industries Centres (DIC), and Gram Panchayat/ULB verifiers.',
    };
  }

  // Labour, Workers, e-Shram, Skill Development, Employment
  if (/(labour|labor|worker|shram|eshram|bocw|construction|rozgar|rojgar|employment|skill|apprentice|kaushal)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Labour Department / Skill Development Authority`,
      officeType: 'District Labour Commissioner Office / Employment Exchange / CSC e-Shram Kendra',
      searchQuery: 'District Labour Office Employment Exchange CSC Centre',
      availableServices: [
        'Labour Card (BOCW) & e-Shram Registration/Renewal',
        'Skill Training & Apprenticeship Placement Counseling',
        'Workplace Accident, Maternity & Education Claim Help',
        'Employment Exchange Registration Assistance',
      ],
      officialAuthorityNote:
        'Statutory worker registration and cess-board welfare claims are approved by the District Labour Officer or BOCW Board.',
    };
  }

  // Ration, Food Security, PDS, LPG / Ujjwala
  if (/(ration|food|pds|antyodaya|nfsa|ujjwala|lpg|cylinder|civil supplies)/.test(hay)) {
    return {
      department: rawDept || `${stateLabel}Department of Food & Civil Supplies`,
      officeType: 'District Food & Civil Supplies Office (DFSO) / Tehsil Supply Office / CSC',
      searchQuery: 'Food and Civil Supplies Office District Collectorate',
      availableServices: [
        'Ration Card Member Addition / e-KYC Guidance',
        'NFSA Priority / Antyodaya Category Verification',
        'Ujjwala Gas Agency KYC Coordination',
        'Fair Price Shop Portability Assistance',
      ],
      officialAuthorityNote:
        'Ration card issuance and NFSA quota changes are approved by Food & Civil Supplies Inspectors at Block/Tehsil level.',
    };
  }

  // Default verified fallback tied to scheme's exact department + District Administration / CSC
  return {
    department: rawDept || `${stateLabel}District Administration & e-Governance Cell`,
    officeType: rawDept
      ? `${rawDept} Regional Office / District Collectorate / Lok Seva Kendra`
      : 'District Collectorate / Tehsil Office / Lok Seva Kendra / CSC',
    searchQuery: rawDept
      ? `${cleanDeptSearchTerm(rawDept)} Government Office`
      : 'District Collectorate Tehsil Office Lok Seva Kendra',
    availableServices: [
      'Scheme Eligibility & Required Document Check',
      'Online Portal Form Filling & Document Upload Support',
      'Application Receipt & Tracking Verification',
      'Departmental Grievance & Verification Guidance',
    ],
    officialAuthorityNote:
      'Statutory approvals and benefit disbursements are issued directly by the implementing government department.',
  };
}

function cleanDeptSearchTerm(dept: string): string {
  return dept
    .replace(/Government of [A-Za-z\s]+/gi, '')
    .replace(/Ministry of /gi, '')
    .replace(/Department of /gi, '')
    .replace(/[()]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 5)
    .join(' ');
}

function inferDocumentOfficeType(docName: string, dept: string): string {
  const d = docName.toLowerCase();
  if (d.includes('aadhaar')) return 'Aadhaar Seva Kendra (UIDAI) / Bank / Post Office Enrolment Centre';
  if (d.includes('pan')) return 'PAN Facilitation Centre (Protean/NSDL or UTIITSL) / CSC';
  if (d.includes('voter')) return 'Electoral Registration Officer (ERO) / Tehsil / BLO Office';
  if (d.includes('passport')) return 'Passport Seva Kendra (PSK) / Post Office PSK';
  if (d.includes('driving') || d.includes('vehicle') || d.includes('rc')) return 'Regional Transport Office (RTO / DTO)';
  if (d.includes('caste') || d.includes('income') || d.includes('domicile') || d.includes('residence') || d.includes('ews') || d.includes('land')) {
    return 'Tehsil / Revenue Office / e-District Lok Seva Kendra / CSC';
  }
  if (d.includes('birth') || d.includes('death') || d.includes('marriage')) {
    return 'Municipal Corporation / Nagar Palika / Gram Panchayat Registrar';
  }
  if (d.includes('ration')) return 'Food & Civil Supplies Office / Tehsil Supply Office / CSC';
  if (d.includes('ayushman') || d.includes('disability') || d.includes('udid')) {
    return 'District Hospital / CMO Office / Ayushman Kendra';
  }
  return dept ? `${dept} Facilitation Desk / Lok Seva Kendra / CSC` : 'Lok Seva Kendra / Common Service Centre (CSC)';
}

function inferDocumentSearchQuery(docName: string, dept: string): string {
  const d = docName.toLowerCase();
  if (d.includes('aadhaar')) return 'Aadhaar Seva Kendra Enrolment Centre';
  if (d.includes('pan')) return 'PAN Card Centre UTIITSL NSDL CSC';
  if (d.includes('voter')) return 'Election Office Tehsil Electoral Office';
  if (d.includes('passport')) return 'Passport Seva Kendra';
  if (d.includes('driving') || d.includes('vehicle')) return 'Regional Transport Office RTO';
  if (d.includes('ration')) return 'Food and Civil Supplies Office';
  if (d.includes('birth') || d.includes('death')) return 'Municipal Corporation Registrar Office';
  if (d.includes('caste') || d.includes('income') || d.includes('domicile') || d.includes('ews')) {
    return 'Tehsil Office Lok Seva Kendra Collectorate';
  }
  return dept ? `${cleanDeptSearchTerm(dept)} Government Office` : `${docName} Government Office CSC`;
}
