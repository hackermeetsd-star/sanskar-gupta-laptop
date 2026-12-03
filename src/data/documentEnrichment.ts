import {
  DocumentApplicantCategoryDoc,
  DocumentChecklistItem,
  DocumentFAQ,
  DocumentGuide
} from '../types';

export interface DocumentEnrichmentData {
  office_search_query: string;
  office_services: string[];
  video_title?: string;
  video_language?: string;
  video_description?: string;
  faqs: DocumentFAQ[];
  hi_faqs?: DocumentFAQ[];
  min_age_requirement?: string;
  checklist_items?: DocumentChecklistItem[];
  identity_proof_reqs?: string[];
  address_proof_reqs?: string[];
  dob_proof_reqs?: string[];
  additional_category_docs?: DocumentApplicantCategoryDoc[];
  download_procedure?: string;
  common_mistakes?: string[];
  official_source_name?: string;
  applicable_jurisdiction?: string;
  requirements_source?: string;
  purpose_keywords?: string[];
}

export const DOCUMENT_ENRICHMENT_MAP: Record<string, DocumentEnrichmentData> = {
  'doc-aadhaar-card': {
    office_search_query: 'Aadhaar Seva Kendra UIDAI',
    office_services: ['New Aadhaar Enrolment', 'Biometric & IRIS Update', 'Demographic & Mobile Update', 'Baal Aadhaar'],
    video_title: 'Aadhaar Enrolment, Address Update & PVC Card Official Guide',
    video_language: 'Hindi / English',
    video_description: 'Step-by-step official UIDAI process for booking Aadhaar Seva Kendra slots, updating address via myAadhaar, and downloading e-Aadhaar.',
    faqs: [
      { q: 'Can I make a completely new Aadhaar card online from home?', a: 'No. Biometric capture (fingerprints, iris scan, and live photograph) is mandatory for first-time enrolment, so you must visit an Aadhaar Seva Kendra or Post Office/Bank Aadhaar Centre.' },
      { q: 'How can I link or change my mobile number in Aadhaar?', a: 'Mobile number updates require biometric authentication at a nearby Aadhaar Seva Kendra for ₹50 fee. You can book a slot beforehand via appointments.uidai.gov.in.' },
      { q: 'Is e-Aadhaar legally valid everywhere?', a: 'Yes. Under the Aadhaar Act, a digitally signed e-Aadhaar downloaded from myaadhaar.uidai.gov.in holds equal legal validity to the physical letter/PVC card.' }
    ],
    hi_faqs: [
      { q: 'क्या नया आधार कार्ड घर बैठे 100% ऑनलाइन बन सकता है?', a: 'नहीं। पहली बार आधार बनवाने के लिए फिंगरप्रिंट और आंखों का बायोमेट्रिक अनिवार्य है, इसलिए नजदीकी आधार सेवा केंद्र जाना होगा।' },
      { q: 'आधार में मोबाइल नंबर कैसे बदलें या जोड़ें?', a: 'मोबाइल नंबर जोड़ने या बदलने के लिए ₹50 शुल्क के साथ नजदीकी आधार सेवा केंद्र पर बायोमेट्रिक सत्यापन कराना होता है।' },
      { q: 'क्या इंटरनेट से डाउनलोड किया गया e-Aadhaar हर जगह मान्य है?', a: 'हाँ, UIDAI पोर्टल से डाउनलोड किया गया डिजिटल आधार कार्ड मूल आधार पत्र के बराबर ही कानूनी रूप से मान्य है।' }
    ]
  },
  'doc-pan-card': {
    office_search_query: 'PAN Card Centre NSDL Protean UTIITSL',
    office_services: ['New PAN (Form 49A)', 'PAN Correction / Reprint', 'PAN-Aadhaar Linking Help'],
    video_title: 'Instant e-PAN & Physical PAN Application Walkthrough',
    video_language: 'Hindi / English',
    video_description: 'Official walkthrough covering Instant e-PAN via Income Tax Portal and physical PAN card via Protean / UTIITSL.',
    faqs: [
      { q: 'How fast can I get an Instant e-PAN?', a: 'If your Aadhaar is linked to an active mobile number, Instant e-PAN is generated free of cost within 10–15 minutes on incometax.gov.in.' },
      { q: 'What is the official fee for a physical PAN card?', a: 'For Indian communication addresses, the prescribed fee is ₹107 (including GST) through Protean (NSDL) or UTIITSL portals.' },
      { q: 'Is PAN-Aadhaar linking mandatory?', a: 'Yes, for existing PAN holders (unless exempted), linking Aadhaar with PAN is mandatory to keep the PAN operative.' }
    ],
    hi_faqs: [
      { q: 'Instant e-PAN कितनी देर में बनता है?', a: 'यदि आपके आधार से मोबाइल नंबर जुड़ा है, तो incometax.gov.in पर 10–15 मिनट में निःशुल्क e-PAN बन जाता है।' },
      { q: 'फिजिकल पीवीसी पैन कार्ड की सरकारी फीस कितनी है?', a: 'भारतीय पते के लिए Protean (NSDL) या UTIITSL पोर्टल पर ₹107 शुल्क निर्धारित है।' }
    ]
  },
  'doc-voter-id': {
    office_search_query: 'Electoral Registration Office Tehsil Election Office',
    office_services: ['Form 6 New Voter Registration', 'Form 8 Address Transfer / Correction', 'e-EPIC Download'],
    video_title: 'Form 6 New Voter ID & e-EPIC Download Guide',
    video_language: 'Hindi / English',
    video_description: 'Official ECI Voters Service Portal tutorial for Form 6 registration and digital e-EPIC card download.',
    faqs: [
      { q: 'Who can apply for a Voter ID Card?', a: 'Any Indian citizen aged 18 years or above (17+ can advance-apply for upcoming qualifying dates) ordinarily residing in the constituency.' },
      { q: 'How much fee is charged for Voter ID registration?', a: 'Voter registration and e-EPIC download on voters.eci.gov.in are completely FREE (₹0).' }
    ],
    hi_faqs: [
      { q: 'वोटर आईडी बनवाने की फीस कितनी है?', a: 'voters.eci.gov.in पर नया वोटर आईडी आवेदन और सुधार पूरी तरह निःशुल्क (₹0) है।' }
    ]
  },
  'doc-passport': {
    office_search_query: 'Passport Seva Kendra RPO',
    office_services: ['Fresh Passport Biometrics', 'Passport Renewal / Re-issue', 'Tatkaal Verification', 'Police Clearance Certificate'],
    video_title: 'Passport Seva Online Registration & PSK Appointment Guide',
    video_language: 'Hindi / English',
    video_description: 'Complete guide for passportindia.gov.in registration, fee payment, PSK slot booking, and police verification.',
    faqs: [
      { q: 'What is the fee for a normal 36-page adult passport?', a: '₹1,500 for Normal application (10-year validity). Tatkaal service costs an additional ₹2,000 (total ₹3,500).' },
      { q: 'Do I have to visit Passport Seva Kendra physically?', a: 'Yes, after online fee payment and booking an appointment, personal appearance at PSK/POPSK is mandatory for biometrics and document verification.' }
    ],
    hi_faqs: [
      { q: 'सामान्य 36-पेज पासपोर्ट की सरकारी फीस कितनी है?', a: 'सामान्य आवेदन की फीस ₹1,500 और तत्काल (Tatkaal) की कुल फीस ₹3,500 है।' }
    ]
  },
  'doc-driving-licence': {
    office_search_query: 'RTO Regional Transport Office',
    office_services: ['Learner Licence Test', 'Permanent Driving Licence Track Test', 'DL Renewal & Address Change', 'Duplicate Smart Card'],
    video_title: 'Sarathi Parivahan Learner & Driving Licence Process',
    video_language: 'Hindi / English',
    video_description: 'Step-by-step Parivahan Sarathi portal instructions for Aadhaar contactless Learner Licence and RTO driving test slot booking.',
    faqs: [
      { q: 'Can I apply for a Learner Licence without visiting the RTO?', a: 'In many states on sarathi.parivahan.gov.in, Aadhaar-authenticated applicants can complete the Learner Licence test online from home.' },
      { q: 'How long must I hold a Learner Licence before applying for Permanent DL?', a: 'At least 30 days after Learner Licence issuance (and within 180 days of its validity).' }
    ],
    hi_faqs: [
      { q: 'लर्निंग लाइसेंस के कितने दिन बाद पक्का ड्राइविंग लाइसेंस बनवा सकते हैं?', a: 'लर्निंग लाइसेंस जारी होने के कम से कम 30 दिन बाद (और 6 महीने के भीतर) स्थायी लाइसेंस के लिए आवेदन किया जा सकता है।' }
    ]
  },
  'doc-income-certificate': {
    office_search_query: 'Lok Seva Kendra Tehsil Office e-District Centre',
    office_services: ['Income Certificate Application', 'Patwari / Revenue Verification', 'Digitally Signed Certificate Print'],
    video_title: 'Income Certificate State e-District Online Process',
    video_language: 'Hindi / Regional',
    video_description: 'State e-District and Lok Seva Kendra workflow for Income Certificate application, self-declaration, and verification.',
    faqs: [
      { q: 'How long is an Income Certificate valid?', a: 'Typically valid for 1 year in most states (some states issue for 6 months or 3 years — check your certificate validity date).' },
      { q: 'Whose income is included in a student Income Certificate?', a: 'Total annual income of the parents/family household from all sources is declared.' }
    ],
    hi_faqs: [
      { q: 'आय प्रमाणपत्र (Income Certificate) कितने समय तक मान्य रहता है?', a: 'अधिकांश राज्यों में आय प्रमाणपत्र जारी होने की तिथि से 1 वर्ष तक मान्य होता है (कुछ राज्यों में 6 माह या 3 वर्ष)।' }
    ]
  },
  'doc-caste-certificate': {
    office_search_query: 'Tehsil Office SDM Office Lok Seva Kendra',
    office_services: ['SC/ST/OBC Caste Certificate', 'OBC Non-Creamy Layer Certificate', 'Vanshavali Verification'],
    video_title: 'Caste Certificate & OBC NCL Online Verification Guide',
    video_language: 'Hindi / Regional',
    video_description: 'How to submit ancestral caste proof, Vanshavali, and apply via state e-District / Lok Seva portal.',
    faqs: [
      { q: 'Does a Caste Certificate expire?', a: 'SC/ST/OBC Caste Certificates are permanently valid. However, the OBC Non-Creamy Layer (NCL) status certificate requires periodic renewal (usually annually or every 3 years) based on income.' },
      { q: 'Which state issues my Caste Certificate if I migrated?', a: 'Under Government of India rules, caste certificates are normally issued by the state of paternal origin/permanent residence prior to notified cutoff dates.' }
    ],
    hi_faqs: [
      { q: 'क्या जाति प्रमाणपत्र की समय-सीमा समाप्त होती है?', a: 'जाति प्रमाणपत्र स्थायी होता है, लेकिन OBC नॉन-क्रीमी लेयर (NCL) आय के आधार पर समय-समय पर अपडेट कराना होता है।' }
    ]
  },
  'doc-domicile-certificate': {
    office_search_query: 'Tehsil Office Lok Seva Kendra Collectorate',
    office_services: ['Domicile / Niwas Praman Patra', 'Residence Verification', 'e-District Certificate Issuance'],
    faqs: [
      { q: 'How many years of stay are usually required for a Domicile Certificate?', a: 'Rules vary by state (typically 5 to 15 years of continuous residence, or birth/education/immovable property in the state).' },
      { q: 'Where can I get the application verified offline?', a: 'Through local Patwari/Talathi, Ward Councillor/Gram Pradhan report submitted at Tehsil or Lok Seva Kendra.' }
    ]
  },
  'doc-ews-certificate': {
    office_search_query: 'Tehsil Office SDM Office Revenue Department',
    office_services: ['EWS Income & Asset Certificate', 'Patwari Land Verification', 'Annual EWS Renewal'],
    faqs: [
      { q: 'What is the family income & asset ceiling for EWS?', a: 'Annual gross family income must be below ₹8 Lakh, and family must not own >=5 acres agricultural land or specified residential flats/plots.' },
      { q: 'For which financial year is EWS valid?', a: 'An EWS Income & Asset Certificate is valid for the financial year (April 1 to March 31) in which it is issued.' }
    ]
  },
  'doc-birth-certificate': {
    office_search_query: 'Municipal Corporation Registrar Birth Death Office Gram Panchayat',
    office_services: ['CRS Birth Registration', 'Name Inclusion in Birth Record', 'Delayed Birth Order (SDM)'],
    faqs: [
      { q: 'What is the time limit for free birth registration?', a: 'Registration within 21 days of birth at the local Registrar (Municipality/Gram Panchayat) under the RBD Act is completely free.' },
      { q: 'What if the birth was not registered within 1 year?', a: 'Delayed registration beyond 1 year requires an affidavit, non-availability certificate, and approval order from the Sub-Divisional Magistrate (SDM) / Executive Magistrate.' }
    ]
  },
  'doc-death-certificate': {
    office_search_query: 'Municipal Corporation Registrar Birth Death Office',
    office_services: ['CRS Death Registration', 'Hospital MCCD Record Link', 'Certified Digital Copy'],
    faqs: [
      { q: 'Within how many days should death be reported?', a: 'Ideally within 21 days of the event to avoid late fees or Magistrate order requirements.' }
    ]
  },
  'doc-marriage-certificate': {
    office_search_query: 'Sub Registrar Office Marriage Registrar SDM Office',
    office_services: ['Hindu / Special Marriage Registration', 'Witness Verification', 'Certified Marriage Certificate'],
    faqs: [
      { q: 'Are witnesses required during Marriage Registration?', a: 'Yes, typically 2 to 3 adult witnesses with original Aadhaar/ID proofs must appear with the couple before the Marriage Registrar.' }
    ]
  },
  'doc-character-certificate': {
    office_search_query: 'Superintendent of Police Office Police Station CCTNS',
    office_services: ['Police Verification Certificate', 'CCTNS Background Check', 'Online Character Certificate'],
    faqs: [
      { q: 'Where do I apply for a Police Character Certificate?', a: 'Via your state Police Citizen Portal (CCTNS) or State e-District portal, followed by verification at your local Police Station.' }
    ]
  },
  'doc-disability-udid': {
    office_search_query: 'Chief Medical Officer CMO Office District Hospital',
    office_services: ['UDID Card Assessment', 'District Medical Board Check', 'Disability Certificate Download'],
    faqs: [
      { q: 'What minimum disability percentage is required for central disability benefits?', a: 'Benchmark disability of 40% or more certified by the District Medical Board under the RPwD Act, 2016.' }
    ]
  },
  'doc-ration-card': {
    office_search_query: 'District Food and Civil Supplies Office Common Service Centre',
    office_services: ['New Ration Card (NFSA)', 'Add/Delete Family Member', 'e-KYC & Aadhaar Seeding'],
    faqs: [
      { q: 'Is Ration Card e-KYC mandatory?', a: 'Yes, Food & Civil Supplies Departments require Aadhaar e-KYC of all listed family members at the Fair Price Shop (FPS) e-POS machine or Mera eKYC app.' }
    ]
  },
  'doc-family-id': {
    office_search_query: 'Municipal Ward Office Gram Panchayat Jan Seva Kendra',
    office_services: ['State Family ID / Samagra / PPP Registration', 'Member Addition', 'Bank DBT Mapping'],
    faqs: [
      { q: 'Is Family ID the same across all states?', a: 'No. States run their own household IDs—such as Samagra ID (MP), Parivar Pehchan Patra (Haryana), Jan Aadhaar (Rajasthan), and UP Family ID.' }
    ]
  },
  'doc-legal-heir': {
    office_search_query: 'Tehsil Office SDM Civil Court',
    office_services: ['Warisan / Legal Heir Certificate', 'Succession Verification', 'Revenue Enquiry'],
    faqs: [
      { q: 'What is the difference between a Legal Heir Certificate and a Succession Certificate?', a: 'A Legal Heir (Warisan) certificate is issued by the Tehsildar/Revenue Authority for pension, gratuity, and bank claims of smaller value; a Succession Certificate is issued by a Civil Court for larger securities/debts.' }
    ]
  },
  'doc-land-records': {
    office_search_query: 'Tehsil Office Patwari Revenue Record Room',
    office_services: ['Certified Khasra / Khatauni / B-1', '7/12 Utara Copy', 'Bhulekh Record Inspection'],
    faqs: [
      { q: 'Are online Bhulekh printouts valid for bank loans or court use?', a: 'Digitally signed RoR/Khasra extracts downloaded with QR/signature from official state portals (or certified at Lok Seva Kendra) are valid; unauthenticated screenshots are informational only.' }
    ]
  },
  'doc-property-registry-mutation': {
    office_search_query: 'Sub Registrar Office Stamp and Registration',
    office_services: ['Sale Deed E-Registration', 'Stamp Duty Assessment', 'Land Mutation (Namantaran / Dakhil Kharij)'],
    faqs: [
      { q: 'Is Mutation (Dakhil Kharij) automatic after Property Registry?', a: 'In several digitized states mutation initiates automatically after registry, while in others you must file an online/Tehsil application with the registered Sale Deed.' }
    ]
  },
  'doc-marksheet-duplicate': {
    office_search_query: 'Education Board Regional Office School College Office',
    office_services: ['Duplicate Marksheet / Migration', 'DigiLocker NAD Pull', 'Name Correction Request'],
    faqs: [
      { q: 'Can I use DigiLocker CBSE/State Board Marksheet instead of paper duplicate?', a: 'Yes. Marksheets fetched through DigiLocker (NAD) are digitally signed and legally equivalent to original certificates under IT Act rules.' }
    ]
  },
  'doc-tc-migration-bonafide': {
    office_search_query: 'School College Registrar Administrative Office',
    office_services: ['Transfer Certificate (TC)', 'Migration Certificate', 'Bonafide Student Certificate'],
    faqs: [
      { q: 'Who issues a Bonafide Certificate?', a: 'The Principal, Registrar, or Head of your currently enrolled School, College, or University (or via state/campus ERP portal).' }
    ]
  },
  'doc-eshram-card': {
    office_search_query: 'Common Service Centre CSC Labour Office',
    office_services: ['e-Shram UAN Registration', 'NCO Skill Update', 'Pension & Insurance Link'],
    faqs: [
      { q: 'Who is eligible for an e-Shram Card?', a: 'Any unorganised worker aged 16–59 years who is not a member of EPFO/ESIC and is not an income taxpayer.' }
    ]
  },
  'doc-labour-card': {
    office_search_query: 'District Labour Commissioner Office BOCW Welfare Board',
    office_services: ['BOCW Construction Worker Card', 'Annual Subscription Renewal', 'Maternity & Tool Kit Schemes'],
    faqs: [
      { q: 'Who qualifies for a BOCW Labour Card?', a: 'Building and construction workers aged 18–60 who have worked at least 90 days in construction work during the preceding 12 months.' }
    ]
  },
  'doc-employment-registration': {
    office_search_query: 'District Employment Exchange Model Career Centre',
    office_services: ['NCS Job Seeker ID', 'State Rozgar Panjiyan', 'Career Counselling'],
    faqs: [
      { q: 'Should I register on both NCS and my State Rozgar portal?', a: 'For central/national job matching use ncs.gov.in; for state government job quotas/unemployment allowance rules, maintain an active State Employment Exchange registration as well.' }
    ]
  },
  'doc-bank-passbook-jan-dhan': {
    office_search_query: 'State Bank of India Public Sector Bank Branch',
    office_services: ['PMJDY Zero Balance Account', 'NPCI Aadhaar DBT Seeding', 'RuPay Card & Passbook Print'],
    faqs: [
      { q: 'How do I check if my bank account is NPCI Aadhaar DBT seeded?', a: 'Log in to myaadhaar.uidai.gov.in and check "Bank Seeding Status", or ask your bank branch for NPCI mapper status.' }
    ]
  },
  'doc-jeevan-pramaan': {
    office_search_query: 'India Post Payments Bank Post Office Pension Branch',
    office_services: ['Digital Life Certificate (DLC)', 'Aadhaar FaceRD Auth', 'Doorstep Postman Service'],
    faqs: [
      { q: 'Can pensioners submit Jeevan Pramaan from their smartphone?', a: 'Yes, using the Jeevan Pramaan Face App together with UIDAI AadhaarFaceRD installed on an Android/iOS smartphone.' }
    ]
  },
  'doc-ayushman-card': {
    office_search_query: 'Ayushman Bharat PMJAY Empanelled Hospital CSC',
    office_services: ['PM-JAY Beneficiary e-KYC', 'Ayushman Card Print', 'Senior Citizen 70+ Vaya Vandana'],
    faqs: [
      { q: 'Are all citizens aged 70+ eligible for Ayushman Bharat?', a: 'Yes, under Ayushman Vaya Vandana, all senior citizens aged 70 years and above are eligible for ₹5 Lakh free treatment cover irrespective of income.' }
    ]
  },
  'doc-abha-health-id': {
    office_search_query: 'District Government Hospital ABDM Health Desk',
    office_services: ['14-Digit ABHA Creation', 'PHR Health Locker Link', 'Scan & Share OPD Token'],
    faqs: [
      { q: 'Is ABHA Card different from Ayushman PM-JAY Card?', a: 'Yes. ABHA is a universal digital health ID to store medical records across hospitals (anyone can create it free), whereas Ayushman PM-JAY is a ₹5 Lakh health insurance scheme for eligible families/70+ seniors.' }
    ]
  },
  'doc-affidavit-poa': {
    office_search_query: 'Sub Registrar Office Notary Public District Court',
    office_services: ['e-Stamp Paper Issuance', 'Notarized Affidavit', 'Registered Power of Attorney'],
    faqs: [
      { q: 'Must a Power of Attorney for immovable property be registered?', a: 'Yes. A Power of Attorney authorizing sale/transfer of immovable property must be executed on prescribed stamp duty and registered at the Sub-Registrar Office.' }
    ]
  },
  'doc-vehicle-rc': {
    office_search_query: 'RTO Regional Transport Office Vahan',
    office_services: ['Vehicle RC Smart Card', 'RC Ownership Transfer (Form 29/30)', 'Hypothecation Removal'],
    faqs: [
      { q: 'Is digital RC in mParivahan/DigiLocker valid during traffic checks?', a: 'Yes, under Motor Vehicles rules, electronic RC and DL displayed in DigiLocker or NextGen mParivahan are legally valid.' }
    ]
  },
  'doc-udyam-msme': {
    office_search_query: 'District Industries Centre DIC MSME Facilitation',
    office_services: ['Free Udyam Certificate', 'Udyam Assist for Informal Micro Units', 'NIC Code Update'],
    faqs: [
      { q: 'What is the official fee for MSME Udyam Registration?', a: 'Official Udyam Registration on udyamregistration.gov.in is 100% FREE (₹0). Beware of private third-party websites charging fees.' }
    ]
  },
  'doc-gst-registration': {
    office_search_query: 'GST Seva Kendra CGST SGST Office',
    office_services: ['GSTIN Application (REG-01)', 'Aadhaar Authentication / Biometric', 'Amendment of Core Fields'],
    faqs: [
      { q: 'Is there any government fee for GST Registration?', a: 'No government fee is charged on gst.gov.in for obtaining a GSTIN.' }
    ]
  },
  'doc-fssai-license': {
    office_search_query: 'Food Safety Department Collectorate FoSCoS Helpdesk',
    office_services: ['Basic FSSAI Registration (₹100/yr)', 'State/Central Food Licence', 'Annual Return & Renewal'],
    faqs: [
      { q: 'Who needs Basic FSSAI Registration vs State Licence?', a: 'Petty food businesses with annual turnover up to ₹12 Lakh require Basic Registration (₹100/year); turnover above ₹12 Lakh up to ₹20 Crore requires a State Licence.' }
    ]
  },
  'doc-farmer-kisan-id': {
    office_search_query: 'Agriculture Department Krishi Vigyan Kendra CSC',
    office_services: ['AgriStack Farmer ID', 'Khasra Land Linking', 'PM-KISAN e-KYC'],
    faqs: [
      { q: 'Why is the AgriStack Farmer ID needed now?', a: 'States are linking land Khasra parcels with Farmer IDs to enable faster PM-KISAN, crop insurance (PMFBY), MSP procurement, and KCC credit.' }
    ]
  },
  'doc-senior-citizen-id': {
    office_search_query: 'District Social Welfare Office Collectorate',
    office_services: ['Senior Citizen Card', 'Old Age Pension Guidance', 'Vayoshri Assistive Devices'],
    faqs: [
      { q: 'What is the minimum age for Senior Citizen ID in India?', a: '60 years or above.' }
    ]
  },
  'doc-widow-certificate': {
    office_search_query: 'District Social Welfare Office Tehsil Office',
    office_services: ['Vidhwa Praman Patra', 'Widow Pension Form', 'Destitute Women Assistance'],
    faqs: [
      { q: 'Which documents are essential for Widow Certificate?', a: 'Spouse Death Certificate, applicant Aadhaar Card, residence proof, and self-declaration/affidavit.' }
    ]
  },
  'doc-digilocker-account': {
    office_search_query: 'Common Service Centre CSC Digital Seva',
    office_services: ['DigiLocker Activation', 'Aadhaar Mobile Recovery', 'Document Fetch & QR Verify'],
    faqs: [
      { q: 'Are documents fetched inside DigiLocker valid across India?', a: 'Yes, under Rule 9A of the Information Technology (Preservation and Retention of Information) Rules, issued documents in DigiLocker are at par with original physical documents.' }
    ]
  },
  'doc-bpl-certificate': {
    office_search_query: 'Tehsil Office Gram Panchayat Food Civil Supplies',
    office_services: ['BPL List Verification', 'Antyodaya / BPL Card Inclusion', 'Samagra / SECC Mapping'],
    faqs: [
      { q: 'How can I check if my family is in the BPL list?', a: 'Check your household ration/SECC status on your State Food Portal (e.g., samagra.gov.in in MP, khadya.cg.nic.in in CG) or at your Gram Panchayat / Municipal Ward Office.' }
    ]
  },
  'doc-obc-ncl-certificate': {
    office_search_query: 'Tehsil Office SDM Office Lok Seva Kendra',
    office_services: ['Central OBC-NCL Certificate', '3-Year Income Verification', 'Caste Renewal'],
    faqs: [
      { q: 'How often must OBC Non-Creamy Layer (NCL) certificate be renewed?', a: 'For Central Government exams (UPSC/SSC/NEET/JEE), an OBC-NCL certificate issued in the relevant financial year is normally required.' }
    ]
  },
  'doc-kisan-credit-card': {
    office_search_query: 'State Bank of India Rural Cooperative Bank Agriculture Branch',
    office_services: ['PM-KISAN KCC Loan Application', 'Crop Limit Assessment', 'RuPay KCC Card'],
    faqs: [
      { q: 'What is the effective interest rate on Kisan Credit Card crop loans?', a: 'Short-term crop loans up to ₹3 Lakh carry 7% p.a. interest with a 3% prompt-repayment interest subvention, making the effective rate 4% per annum.' }
    ]
  },
  'doc-scholarship-documents': {
    office_search_query: 'College Scholarship Cell District Welfare Office CSC',
    office_services: ['NSP 14-Digit OTR Registration', 'APAAR / ABC ID Linking', 'NPCI Bank Seeding Check'],
    faqs: [
      { q: 'Why do government scholarship payments fail even after approval?', a: 'Most failures occur when the student bank account is not NPCI Aadhaar DBT-seeded. Check seeding status at myaadhaar.uidai.gov.in.' }
    ]
  },
  'doc-old-age-pension': {
    office_search_query: 'District Social Welfare Office Janpad Panchayat Municipal Office',
    office_services: ['IGNOAPS Old Age Pension', 'Annual Life Verification', 'Bank DBT Update'],
    faqs: [
      { q: 'What is the minimum age for Indira Gandhi National Old Age Pension?', a: '60 years or above belonging to BPL / State eligible low-income households.' }
    ]
  },
  'doc-disability-pension': {
    office_search_query: 'District Social Welfare Office Divyang Empowerment Desk',
    office_services: ['IGNDPS Disability Pension', 'UDID Linkage', 'Monthly Pension DBT Check'],
    faqs: [
      { q: 'Is UDID Card required before applying for Disability Pension?', a: 'Yes, having a valid UDID Card or District Medical Board Disability Certificate (≥ 40% state / ≥ 80% IGNDPS) is mandatory.' }
    ]
  }
};

const CORE_20PT_DETAILS: Record<string, Partial<DocumentEnrichmentData>> = {
  'doc-aadhaar-card': {
    min_age_requirement: 'No minimum age — Newborn babies (0–5 yrs via Baal Aadhaar) to senior citizens.',
    identity_proof_reqs: ['Indian Passport', 'PAN Card', 'Voter ID (EPIC)', 'Driving Licence', 'Government Photo ID / CGHS / ECHS Card', 'School Leaving / Transfer Certificate with Photo'],
    address_proof_reqs: ['Indian Passport', 'Electricity / Water / Gas Bill (< 3 months old)', 'Bank Passbook / Post Office Statement', 'Registered Rent / Lease Agreement', 'Ration Card / Voter ID'],
    dob_proof_reqs: ['Birth Certificate (CRS / Municipal)', 'SSLC / Class 10 Board Marksheet', 'Indian Passport', 'Gazetted Officer DOB Certificate on UIDAI Standard Format'],
    additional_category_docs: [
      { applicant_category: 'Children (< 5 Years — Baal Aadhaar)', documents: 'Hospital/Municipal Birth Certificate + Aadhaar of either Parent (HoF biometric authentication).' },
      { applicant_category: 'Minors (5–18 Years)', documents: 'Birth Certificate / School ID + Head of Family (HoF) Aadhaar verification; free biometric update at age 5 & 15.' },
      { applicant_category: 'Residents without Address Proof (HoF Based)', documents: 'Head of Family (HoF) Aadhaar Card + Proof of Relationship (Birth/Marriage Certificate/Ration Card) via myAadhaar HoF flow.' }
    ],
    checklist_items: [
      { label: 'Valid Proof of Identity (PoI)', mandatory: true, alternatives: ['PAN Card', 'Passport', 'Voter ID', 'Driving Licence'] },
      { label: 'Valid Proof of Address (PoA)', mandatory: true, alternatives: ['Electricity/Water Bill (< 3 mos)', 'Bank Passbook', 'Registered Rent Agreement', 'Voter ID'] },
      { label: 'Proof of Date of Birth (DoB)', mandatory: true, alternatives: ['Birth Certificate', 'Class 10 Marksheet', 'Passport'] },
      { label: 'Active Mobile Number (for OTP & DigiLocker)', mandatory: false, note: 'Strongly recommended for online downloads and e-KYC' }
    ],
    download_procedure: '1. Open myaadhaar.uidai.gov.in -> Click "Download Aadhaar". 2. Enter 12-digit Aadhaar (or 14-digit EID + timestamp) and Captcha. 3. Enter 6-digit OTP and download password-protected e-Aadhaar PDF (Password = first 4 capital letters of Name + Year of Birth, e.g. ANIL1995). Also fetch anytime in DigiLocker.',
    common_mistakes: [
      'Mismatch between name/DOB spelling on Birth Certificate vs Supporting ID causes demographic rejection.',
      'Uploading cropped or blurred PDF scans or utility bills older than 3 months.',
      'Using third-party paid cyber portals instead of official myaadhaar.uidai.gov.in.',
      'Forgetting free Mandatory Biometric Update (MBU) for children at ages 5 and 15.'
    ],
    official_source_name: 'Unique Identification Authority of India (UIDAI)',
    applicable_jurisdiction: 'All India (Central Uniform Guidelines)',
    requirements_source: 'UIDAI List of Acceptable Supporting Documents (Schedule II, Aadhaar Enrolment Regulations)',
    purpose_keywords: ['identity proof', 'address proof', 'kyc', 'bank account', 'dbt', 'scholarship', 'sim card', 'aadhaar', 'baal aadhaar', 'id card']
  },
  'doc-pan-card': {
    min_age_requirement: 'No minimum age (Minors below 18 can apply through Parent/Guardian Representative Assessee).',
    identity_proof_reqs: ['Aadhaar Card', 'Passport', 'Voter ID Card', 'Driving Licence', 'Arm’s Licence / Central Govt Health Photo Card'],
    address_proof_reqs: ['Aadhaar Card', 'Electricity / Water / Broadband Bill (< 3 months)', 'Bank Account Statement / Passbook', 'Passport / Voter ID'],
    dob_proof_reqs: ['Birth Certificate', 'Class 10 Matriculation Certificate / Marksheet', 'Aadhaar Card', 'Indian Passport / Driving Licence'],
    additional_category_docs: [
      { applicant_category: 'Minors (< 18 Years)', documents: 'Minor’s Birth Certificate/Aadhaar + Identity & Address Proof of Representative Assessee (Father/Mother). Note: Minor PAN carries no photo/signature until updated at 18.' },
      { applicant_category: 'Proprietorship / HUF / Partnership / Company', documents: 'PAN of Karta + HUF Affidavit, or Certificate of Incorporation / Partnership Deed.' }
    ],
    checklist_items: [
      { label: 'Aadhaar Card (with Aadhaar-linked mobile for Instant e-PAN)', mandatory: true, alternatives: ['Voter ID', 'Passport', 'Driving Licence (for Protean/UTIITSL Form 49A)'] },
      { label: 'Proof of Date of Birth', mandatory: true, alternatives: ['Birth Certificate', '10th Marksheet', 'Aadhaar Card'] },
      { label: '2 Passport-Size Colour Photos (white background)', mandatory: false, note: 'Not required for Instant Paperless e-PAN or Aadhaar OTP e-KYC mode' }
    ],
    download_procedure: '1. For Instant e-PAN: Visit incometax.gov.in -> "Instant E-PAN" -> "Check Status / Download PAN" via Aadhaar OTP. 2. For NSDL/UTIITSL e-PAN: Visit onlineservices.nsdl.com/paam/requestAndDownloadEPAN.html (free within 30 days of issuance) or fetch instantly via DigiLocker.',
    common_mistakes: [
      'Applying for a second/duplicate PAN number (holding >1 PAN attracts ₹10,000 penalty under Section 272B). Always use "Reprint" or "Correction".',
      'Name or DOB mismatch between Aadhaar and PAN Form 49A prevents Aadhaar linking later.',
      'Signature uploaded outside the white box or blurry photo scan.'
    ],
    official_source_name: 'Income Tax Department, Govt of India (via Protean / UTIITSL)',
    applicable_jurisdiction: 'All India (Central Uniform Guidelines)',
    requirements_source: 'Rule 114 of Income-tax Rules, 1962 & Protean/UTIITSL Form 49A Guidelines',
    purpose_keywords: ['bank account', 'tax', 'itr', 'income tax', 'financial', 'kyc', 'identity proof', 'pan', 'epfo', 'demat']
  },
  'doc-voter-id': {
    min_age_requirement: '18 years on qualifying date (1st Jan, 1st Apr, 1st Jul, or 1st Oct); youth aged 17+ can submit advance Form 6.',
    identity_proof_reqs: ['Aadhaar Card', 'PAN Card', 'Driving Licence', 'Indian Passport', 'Service Identity Card'],
    address_proof_reqs: ['Water / Electricity / Gas Connection Bill (at least 1 year / recent)', 'Aadhaar Card', 'Current Bank/Post Office Passbook', 'Registered Sale/Rent Deed', 'Indian Passport'],
    dob_proof_reqs: ['Birth Certificate', 'Aadhaar Card', 'PAN Card', 'Driving Licence', 'Class 10 / Class 8 / Class 5 Certificate', 'Indian Passport'],
    additional_category_docs: [
      { applicant_category: 'First-Time Voter (Age 18–21)', documents: 'Age declaration inside Form 6 + Parents’ EPIC number (optional, helps fast BLO verification).' },
      { applicant_category: 'Married Woman Shifting Constituency', documents: 'Form 8 (Shifting of Residence) with husband’s EPIC/residence proof.' },
      { applicant_category: 'Persons with Disabilities (PwD)', documents: 'Optional UDID / Disability flag in Form 6 for accessible polling booth facilities.' }
    ],
    checklist_items: [
      { label: 'Recent Passport-Size Colour Photo', mandatory: true },
      { label: 'Self-Attested Age / DOB Proof', mandatory: true, alternatives: ['Birth Certificate', '10th Marksheet', 'Aadhaar Card', 'PAN Card'] },
      { label: 'Ordinary Residence / Address Proof', mandatory: true, alternatives: ['Electricity/Gas/Water Bill', 'Aadhaar', 'Bank Passbook', 'Rent Agreement'] },
      { label: 'Existing Family Member EPIC Number (same address)', mandatory: false, note: 'Speeds up Booth Level Officer (BLO) field verification' }
    ],
    download_procedure: 'Visit voters.eci.gov.in -> Click "E-EPIC Download" -> Enter EPIC Number (or Form 6 Reference No.) + Select State -> Verify registered mobile OTP -> Download digitally signed e-EPIC PDF.',
    common_mistakes: [
      'Registering twice in two constituencies (use Form 8 to shift address instead of applying fresh Form 6).',
      'Missing BLO verification phone call or staying away during verification visit.',
      'Uploading full-page uncropped selfie instead of standard passport photograph.'
    ],
    official_source_name: 'Election Commission of India (ECI)',
    applicable_jurisdiction: 'All India (Central Uniform ECI Guidelines via State CEO)',
    requirements_source: 'Election Commission of India Form 6 / Form 8 Notification (voters.eci.gov.in)',
    purpose_keywords: ['voting', 'election', 'identity proof', 'address proof', 'age proof', 'voter id', 'epic']
  },
  'doc-passport': {
    min_age_requirement: 'No minimum age (Infants & minors can apply; adults 18+ receive 10-year passport, minors <15 receive 5-year passport).',
    identity_proof_reqs: ['Aadhaar Card / e-Aadhaar', 'Voter ID (EPIC)', 'PAN Card', 'Driving Licence'],
    address_proof_reqs: ['Aadhaar Card', 'Water / Electricity / Postpaid Mobile / Gas Bill', 'Photo Passbook of Scheduled Bank', 'Registered Rent Agreement (min 1 year stay)', 'Spouse’s Passport Copy'],
    dob_proof_reqs: ['Birth Certificate (Registrar / Municipal)', 'Transfer / School Leaving / Matriculation Certificate (Class 10)', 'PAN Card', 'Aadhaar Card (with full DD/MM/YYYY)'],
    additional_category_docs: [
      { applicant_category: 'Minors (< 18 Years)', documents: 'Annexure D signed by both parents + Copy of both parents’ Passports/IDs; Annexure C if single parent.' },
      { applicant_category: 'Non-ECR (ECNR) Exemption', documents: 'Class 10/12 Pass Certificate or Graduate Degree (or Income Tax Payer proof).' },
      { applicant_category: 'Government / PSU Employees', documents: 'Identity Certificate (Annexure A) or Prior Intimation Letter (Annexure G) / NOC (Annexure B).' }
    ],
    checklist_items: [
      { label: 'Proof of Present Residential Address', mandatory: true, alternatives: ['Aadhaar Card', 'Bank Passbook with Photo', 'Utility Bills', 'Registered Rent Agreement'] },
      { label: 'Proof of Date of Birth', mandatory: true, alternatives: ['Birth Certificate', '10th Marksheet', 'PAN Card', 'Aadhaar Card'] },
      { label: 'Class 10+ / Graduation Certificate (for Non-ECR stamp)', mandatory: false, note: 'Optional, but prevents Emigration Check Required (ECR) restriction for employment abroad' },
      { label: 'Old Passport in Original (for Re-issue/Renewal)', mandatory: false }
    ],
    download_procedure: 'Physical booklet is dispatched by India Post Speed Post after Police Verification & printing. You can store and access your verified e-Passport record via DigiLocker ("Ministry of External Affairs -> Passport").',
    common_mistakes: [
      'Name/Address mismatch between Aadhaar, 10th Marksheet, and online Passport Seva form.',
      'Not being physically present at home during local Police Verification.',
      'Booking Tatkaal without having 3 standard supporting IDs as required at PSK counter.'
    ],
    official_source_name: 'Passport Seva (Ministry of External Affairs, Govt of India)',
    applicable_jurisdiction: 'All India (Central Uniform MEA Guidelines)',
    requirements_source: 'Passport Rules, 1980 & MEA Document Advisor (passportindia.gov.in)',
    purpose_keywords: ['travel', 'visa', 'foreign', 'citizenship', 'identity proof', 'address proof', 'passport', 'dob proof']
  },
  'doc-driving-licence': {
    min_age_requirement: '16+ years (gearless ≤50cc two-wheeler with parental consent); 18+ years (motorcycle with gear & LMV car); 20+ years (Transport/Commercial vehicle).',
    identity_proof_reqs: ['Aadhaar Card', 'Passport', 'Voter ID', 'PAN Card'],
    address_proof_reqs: ['Aadhaar Card', 'Voter ID', 'Indian Passport', 'Electricity / Water / Gas Bill', 'Registered Rent Agreement + Owner Utility Bill'],
    dob_proof_reqs: ['Birth Certificate', 'Class 10 / SSLC Certificate', 'PAN Card', 'Indian Passport'],
    additional_category_docs: [
      { applicant_category: 'Applicant Aged 40+ Years or Transport Vehicle', documents: 'Mandatory Form 1A Medical Fitness Certificate signed by a registered MBBS doctor.' },
      { applicant_category: 'Minor (Age 16–18 for ≤50cc Gearless)', documents: 'Parent/Guardian signed Consent Declaration at RTO / Sarathi portal.' },
      { applicant_category: 'Commercial / Transport Licence', documents: '1 year holding LMV DL + Form 5 Driving School Certificate + Police/Medical check.' }
    ],
    checklist_items: [
      { label: 'Valid Learner’s Licence (held for at least 30 days & under 6 months)', mandatory: true },
      { label: 'Proof of Age & Address (e-KYC via Aadhaar or Upload)', mandatory: true, alternatives: ['Aadhaar Card', 'Passport', '10th Certificate + Address Bill'] },
      { label: 'Self-Declaration Form 1 / Medical Form 1A (if age ≥ 40)', mandatory: false }
    ],
    download_procedure: '1. Visit sarathi.parivahan.gov.in -> Print Driving Licence -> Enter Application No. & DOB -> Download PDF. 2. Or open DigiLocker / NextGen mParivahan app -> Enter DL Number + DOB to get legally valid QR e-DL immediately.',
    common_mistakes: [
      'Applying for Permanent DL before completing 30 days from Learner’s Licence issue date.',
      'Skipping Form 1A Medical Certificate when age is 40+.',
      'Not bringing a roadworthy insured + PUC-valid test vehicle to the RTO driving track.'
    ],
    official_source_name: 'Parivahan Sewa (Ministry of Road Transport & Highways)',
    applicable_jurisdiction: 'State RTOs under Central Motor Vehicles Rules (Varies slightly by State)',
    requirements_source: 'Central Motor Vehicles Rules, 1989 & Sarathi Parivahan (parivahan.gov.in)',
    purpose_keywords: ['driving', 'vehicle', 'car', 'bike', 'rto', 'identity proof', 'address proof', 'licence', 'parivahan']
  },
  'doc-income-certificate': {
    min_age_requirement: 'No minimum age (Students/minors apply with Father/Guardian family annual income declaration).',
    identity_proof_reqs: ['Aadhaar Card', 'Voter ID', 'PAN Card', 'Samagra ID (Madhya Pradesh)'],
    address_proof_reqs: ['Aadhaar Card', 'Ration Card', 'Electricity / Water Bill', 'Voter ID'],
    dob_proof_reqs: ['Aadhaar Card / School ID / Birth Certificate (generally not mandatory unless age proof needed)'],
    additional_category_docs: [
      { applicant_category: 'Students (Scholarship / Fee Waiver)', documents: 'Father/Parents’ salary slip, Form 16, or Patwari income report + Student Bonafide/ID.' },
      { applicant_category: 'Farmers / Rural Households', documents: 'B-1 / Khasra Land Copy + Patwari / Gram Panchayat Secretary income verification report.' },
      { applicant_category: 'Salaried Employees', documents: 'Last 3 months’ Salary Slip or Form 16 / Employer Certificate.' }
    ],
    checklist_items: [
      { label: 'Applicant Aadhaar Card', mandatory: true },
      { label: 'Signed Self-Declaration of Annual Family Income (Swaghosana Patra)', mandatory: true },
      { label: 'Address / Ration Card Proof', mandatory: true, alternatives: ['Ration Card', 'Samagra ID (MP)', 'Electricity Bill', 'Voter ID'] },
      { label: 'Salary Slip / Form 16 / Patwari Income Report', mandatory: false, note: 'Mandatory in states like Maharashtra / CG / UP if salaried or self-employed' }
    ],
    download_procedure: 'Log in to your State e-District portal (e.g., mpedistrict.gov.in -> Download Certificate, edistrict.cgstate.gov.in -> Application Status, edistrict.up.gov.in) using Application Number + OTP, or fetch via DigiLocker ("State Revenue Dept -> Income Certificate").',
    common_mistakes: [
      'Declaring only student’s zero income instead of total family/parental household income.',
      'Forgetting Samagra ID in Madhya Pradesh or unsigned Self-Declaration PDF.',
      'Using an expired Income Certificate (>1 year old in UP/MH, >3 yrs in MP/CG) for scholarships.'
    ],
    official_source_name: 'State e-District Portal / National Govt Services Portal',
    applicable_jurisdiction: 'State-Specific Procedure (Select State above for exact fees & portal)',
    requirements_source: 'State Public Service Guarantee / Lok Seva Adhiniyam & Revenue Rules',
    purpose_keywords: ['proof of income', 'income proof', 'income certificate', 'scholarship', 'ews', 'fee waiver', 'pension', 'ration card']
  },
  'doc-caste-certificate': {
    min_age_requirement: 'No minimum age (Students and minors can apply using Father/Paternal ancestral records).',
    identity_proof_reqs: ['Aadhaar Card', 'Voter ID / School Photo ID', 'Samagra ID (Madhya Pradesh)'],
    address_proof_reqs: ['Ration Card', 'Aadhaar Card', 'Electricity Bill / Land Revenue Receipt'],
    dob_proof_reqs: ['Birth Certificate', 'School Leaving / Transfer Certificate / Marksheet'],
    additional_category_docs: [
      { applicant_category: 'OBC Applicants', documents: 'Additional parental income proof for past 3 years if applying for OBC Non-Creamy Layer (NCL) certificate.' },
      { applicant_category: 'Married Women', documents: 'Paternal side (Father’s) caste & pre-cutoff residence record is required, along with Marriage Certificate.' },
      { applicant_category: 'School Students (MP / CG Campaign)', documents: 'School Principal attestation + Father’s Caste Certificate / Samagra ID simplifies verification.' }
    ],
    checklist_items: [
      { label: 'Applicant Aadhaar Card & Passport Photo', mandatory: true },
      { label: 'Ancestral / Legacy Caste Proof (Pre-1950 SC/ST or Pre-1984 OBC Khasra/Misal OR Father’s Caste Certificate)', mandatory: true },
      { label: 'Signed Family Tree (Vanshavali) & Self-Declaration', mandatory: true },
      { label: 'Patwari / Revenue Inspector / Gram Sabha Verification Report', mandatory: false, note: 'Handled internally by portal in some states, uploaded upfront in others' }
    ],
    download_procedure: 'Log in to your State e-District portal -> Enter Application Reference ID -> Download Digitally Signed Caste Certificate PDF, or pull permanently in DigiLocker.',
    common_mistakes: [
      'Applying for OBC Caste Certificate without checking whether Central format vs State format is needed for exams.',
      'Missing paternal legacy proof (Misal / 1950–1984 Khatauni) or incomplete Vanshavali family tree.',
      'Married female applicant submitting husband’s caste instead of father’s caste.'
    ],
    official_source_name: 'State Revenue / Tribal Welfare Department via State e-District',
    applicable_jurisdiction: 'State-Specific Procedure (Select State above for MP/CG/All-State Rules)',
    requirements_source: 'State Revenue Department Caste Verification Guidelines & Constitutional SC/ST/OBC Orders',
    purpose_keywords: ['caste certificate', 'sc certificate', 'st certificate', 'obc certificate', 'reservation', 'scholarship', 'quota', 'jati praman patra']
  },
  'doc-domicile-certificate': {
    min_age_requirement: 'No minimum age (Minors apply via Parents’ continuous state residency proof).',
    identity_proof_reqs: ['Aadhaar Card', 'Voter ID', 'PAN Card', 'School ID'],
    address_proof_reqs: ['10–15 Years Continuous Stay Proof (Electricity/Tax Bills, Land B-1/Registry, School Marksheets in State)', 'Ration Card', 'Aadhaar Card'],
    dob_proof_reqs: ['Birth Certificate (within State)', 'Class 10 / School Marksheet'],
    additional_category_docs: [
      { applicant_category: 'Women Married Into Another State', documents: 'Marriage Certificate + Husband’s State Domicile Certificate + Aadhaar updated to matrimonial address.' },
      { applicant_category: 'Students Educated in the State', documents: 'Continuous school marksheets (e.g., Class 1 to 10/12) showing residence duration.' }
    ],
    checklist_items: [
      { label: 'Aadhaar Card & Passport Photograph', mandatory: true },
      { label: 'Long-Term Residency Proof in the State (Schooling / Property / Utility Bills / Ration Card)', mandatory: true },
      { label: 'Self-Declaration Affidavit of Domicile', mandatory: true },
      { label: 'Patwari / Ward Councillor / Sarpanch Local Report', mandatory: false }
    ],
    download_procedure: 'Download digitally signed Mool Niwas / Domicile PDF from your State e-District portal (mpedistrict.gov.in, edistrict.cgstate.gov.in, edistrict.up.gov.in, etc.) or DigiLocker.',
    common_mistakes: [
      'Applying with only a recent 1-month rent agreement without showing prescribed multi-year residency/birth/education proof.',
      'Not completing Samagra e-KYC in Madhya Pradesh before online submission.'
    ],
    official_source_name: 'State Revenue Department / District Administration',
    applicable_jurisdiction: 'State-Specific Procedure (Residency rules vary by State)',
    requirements_source: 'State General Administration & Revenue Department Domicile Notifications',
    purpose_keywords: ['address proof', 'domicile', 'niwas', 'residence', 'state quota', 'college admission', 'scholarship', 'state job']
  },
  'doc-ayushman-card': {
    min_age_requirement: 'No minimum age for SECC/Ration families; 70+ years mandatory specifically for Ayushman Vaya Vandana universal cover.',
    identity_proof_reqs: ['Aadhaar Card (Mandatory for PM-JAY e-KYC)'],
    address_proof_reqs: ['Aadhaar Card', 'Ration Card / NFSA Family Card / Samagra ID'],
    dob_proof_reqs: ['Aadhaar Card (Required to verify 70+ age for Vaya Vandana Senior Card)'],
    additional_category_docs: [
      { applicant_category: 'Senior Citizens Aged 70+ (Ayushman Vaya Vandana)', documents: 'Only Aadhaar Card showing DOB ≥ 70 years — NO income/ration card check required!' },
      { applicant_category: 'Families Without Listed Name Match', documents: 'Ration Card / PM Letter / State SECC / BOCW Worker ID to submit "Add Member" request.' }
    ],
    checklist_items: [
      { label: 'Aadhaar Card (with Aadhaar-linked Mobile or FaceAuth)', mandatory: true },
      { label: 'Ration Card / Samagra ID / State Family ID', mandatory: true, note: 'Not required for 70+ Senior Citizen Vaya Vandana category' }
    ],
    download_procedure: 'Open beneficiary.nha.gov.in or the official "Ayushman App" -> Login as Beneficiary -> Search Family by Aadhaar/Ration Card -> Click approved member -> Download Card PDF.',
    common_mistakes: [
      'Name mismatch (>40% difference) between SECC/Ration record and Aadhaar slows operator approval.',
      'Paying unauthorized touts when Ayushman Card generation is FREE via the official Ayushman App / NHA portal.'
    ],
    official_source_name: 'National Health Authority (NHA), Ministry of Health & Family Welfare',
    applicable_jurisdiction: 'All Participating States & UTs (Check State-specific PM-JAY co-branded schemes)',
    requirements_source: 'National Health Authority Beneficiary Identification System (beneficiary.nha.gov.in)',
    purpose_keywords: ['health', 'hospital', 'medical', 'insurance', 'ayushman', 'pmjay', '5 lakh', 'treatment', 'senior citizen']
  },
  'doc-scholarship-documents': {
    min_age_requirement: 'Students from Class 1 (Pre-Matric) through Ph.D./Post-Matric.',
    identity_proof_reqs: ['Aadhaar Card (Mandatory for NSP FaceAuth OTR)', 'School / College ID Card'],
    address_proof_reqs: ['Domicile / Residence Certificate', 'Aadhaar Card'],
    dob_proof_reqs: ['Birth Certificate', 'Class 10 Marksheet', 'Aadhaar Card'],
    additional_category_docs: [
      { applicant_category: 'SC / ST / OBC Students', documents: 'Valid State Caste Certificate + Current Year Income Certificate + APAAR/ABC ID.' },
      { applicant_category: 'Hostellers (Day Scholar vs Hosteller Grant)', documents: 'Hostel Warden signed Hostel Fee Receipt & Mess Certificate.' },
      { applicant_category: 'Students with Disabilities (PwD Scholarship)', documents: 'UDID Card / Medical Board Disability Certificate (≥ 40%).' }
    ],
    checklist_items: [
      { label: 'NSP 14-Digit OTR ID (via AadhaarFaceRD)', mandatory: true },
      { label: 'Latest Annual Family Income Certificate', mandatory: true },
      { label: 'Student Caste Certificate (if SC/ST/OBC)', mandatory: false, note: 'Mandatory for category-based scholarships' },
      { label: 'Domicile / Residence Certificate', mandatory: true },
      { label: 'Institution Bonafide Certificate & Fee Receipt', mandatory: true },
      { label: 'Previous Year Marksheet (50%+ / passing criteria)', mandatory: true },
      { label: 'Aadhaar-NPCI Seeded Bank Account (DBT Enabled)', mandatory: true },
      { label: 'APAAR ID / ABC ID (DigiLocker)', mandatory: false, note: 'Required for higher education & NEP portals' }
    ],
    download_procedure: 'Log in at scholarships.gov.in using your 14-digit OTR ID -> Print Application PDF -> Track sanction & PFMS disbursement at pfms.nic.in ("Know Your NSP Payment").',
    common_mistakes: [
      'Bank account is linked with Aadhaar for SMS, NOT NPCI DBT-seeded — causes payment failure.',
      'Submitting an expired Income Certificate or forgetting to get hardcopy verified by Institute Nodal Officer (INO).',
      'Missing NSP Face Authentication OTR completion before closing date.'
    ],
    official_source_name: 'National Scholarship Portal (NSP) & Ministry of Education',
    applicable_jurisdiction: 'All India (Central Schemes on NSP + State Scholarship Portals)',
    requirements_source: 'National Scholarship Portal OTR & Scheme Verification Guidelines (scholarships.gov.in)',
    purpose_keywords: ['scholarship', 'nsp', 'otr', 'student', 'education', 'college', 'school', 'fee waiver', 'apaar', 'abc id', 'bank account']
  },
  'doc-bank-passbook-jan-dhan': {
    min_age_requirement: '10 years and above for independent account operation; below 10 years jointly with Parent/Guardian.',
    identity_proof_reqs: ['Aadhaar Card', 'Indian Passport', 'Voter ID', 'Driving Licence', 'PAN Card / NREGA Job Card'],
    address_proof_reqs: ['Aadhaar Card', 'Passport', 'Voter ID', 'Driving Licence', 'Utility Bill (< 3 mos)'],
    dob_proof_reqs: ['Aadhaar Card', 'Birth Certificate (for minors)', 'PAN Card / 10th Certificate'],
    additional_category_docs: [
      { applicant_category: 'Minors (< 18 Years)', documents: 'Birth Certificate + Guardian Aadhaar & PAN + Minor Photo.' },
      { applicant_category: 'Small Account (Zero OVD Document)', documents: 'Self-attested photo + signature before Bank Officer (valid 12 months while obtaining OVD).' }
    ],
    checklist_items: [
      { label: 'Aadhaar Card (with NPCI DBT Consent ticked on form)', mandatory: true, alternatives: ['Passport', 'Voter ID', 'Driving Licence'] },
      { label: 'PAN Card or Form 60 Declaration', mandatory: true },
      { label: '2 Recent Passport-Size Photographs', mandatory: false, note: 'Not required if opening via Aadhaar Video KYC' }
    ],
    download_procedure: 'Physical Passbook is issued free at the branch. Digital e-Statement and Account Summary can be downloaded 24x7 via your Bank’s NetBanking / Mobile Banking app.',
    common_mistakes: [
      'Forgetting to tick the "NPCI Aadhaar Seeding / DBT Consent" box, causing PM-KISAN / Scholarship / Ladli Behna / Mahtari Vandan transfers to fail.',
      'Leaving PAN/Form 60 blank on account opening form.'
    ],
    official_source_name: 'Department of Financial Services (PMJDY) & Reserve Bank of India',
    applicable_jurisdiction: 'All India (All Scheduled Public, Private & Regional Rural Banks)',
    requirements_source: 'RBI Master Direction – Know Your Customer (KYC) & PMJDY Guidelines (pmjdy.gov.in)',
    purpose_keywords: ['opening a bank account', 'bank account', 'passbook', 'kyc', 'dbt', 'jan dhan', 'scholarship', 'pension']
  },
  'doc-kyc-documents': {
    min_age_requirement: 'All account holders (Minors update through Guardian).',
    identity_proof_reqs: ['Aadhaar Card', 'Passport', 'Voter ID Card', 'Driving Licence', 'NREGA Job Card', 'NPR Letter'],
    address_proof_reqs: ['Any RBI Officially Valid Document (OVD) above; or Utility Bill / Property Tax receipt as Deemed OVD for 3 months'],
    dob_proof_reqs: ['Aadhaar Card / PAN Card / Birth Certificate / Passport'],
    additional_category_docs: [
      { applicant_category: 'Students / Migrant Tenants (Different Current Address)', documents: 'Submit Self-Declaration of Current Address along with permanent Aadhaar OVD under RBI rules.' },
      { applicant_category: 'Senior Citizens / Bedridden Customers', documents: 'Eligible for doorstep Re-KYC banking assistance or Video KYC.' }
    ],
    checklist_items: [
      { label: 'One Officially Valid Document (OVD)', mandatory: true, alternatives: ['Aadhaar Card', 'Passport', 'Voter ID', 'Driving Licence'] },
      { label: 'PAN Card or Form 60', mandatory: true },
      { label: 'Signed Re-KYC Self-Declaration (if no change in address)', mandatory: false }
    ],
    download_procedure: 'Request your CKYC Search / KYC Confirmation Receipt via your Bank’s mobile app or SMS notification once Re-KYC is approved.',
    common_mistakes: [
      'Ignoring SMS/Email Re-KYC deadlines until the bank places a debit freeze on the account.',
      'Clicking phishing SMS links claiming "Update KYC or account blocked" — ALWAYS use your bank’s official app or visit the branch directly.'
    ],
    official_source_name: 'Reserve Bank of India (RBI)',
    applicable_jurisdiction: 'All India (Uniform RBI Regulated Entities Guidelines)',
    requirements_source: 'RBI Master Direction – Know Your Customer (KYC) Direction (rbi.org.in)',
    purpose_keywords: ['kyc', 're-kyc', 'ckyc', 'opening a bank account', 'bank account', 'unfreeze account', 'video kyc', 'ovd']
  }
};

function synthesizeDefaultChecklist(doc: Omit<DocumentGuide, 'state_procedures' | 'active_state_procedure'>): DocumentChecklistItem[] {
  const docs = doc.required_documents || [];
  if (docs.length === 0) {
    return [{ label: 'Identity & Address Proof (Aadhaar Card / Voter ID / Passport)', mandatory: true, alternatives: ['Aadhaar Card', 'Passport', 'Voter ID'] }];
  }
  return docs.map((d, idx) => {
    const lower = d.toLowerCase();
    const isOpt =
      lower.includes('if ') ||
      lower.includes('optional') ||
      lower.includes('if applicable') ||
      lower.includes('where available') ||
      lower.includes('for duplicate') ||
      lower.includes('for minor') ||
      (idx >= 3 && !lower.includes('aadhaar') && !lower.includes('mandatory'));
    const alts: string[] = [];
    if (lower.includes('aadhaar')) alts.push('Voter ID', 'Passport', 'Driving Licence');
    if (lower.includes('electricity') || lower.includes('address')) alts.push('Water/Gas Bill', 'Bank Passbook', 'Ration Card');
    if (lower.includes('birth')) alts.push('Class 10 Marksheet', 'Passport');
    return {
      label: d,
      mandatory: !isOpt,
      alternatives: alts.length > 0 ? alts : undefined,
      note: isOpt ? 'Required only for applicable applicant category / special case' : undefined
    };
  });
}

function synthesize20PointDefaults(doc: Omit<DocumentGuide, 'state_procedures' | 'active_state_procedure'>): Partial<DocumentEnrichmentData> {
  const cat = (doc.category || '').toLowerCase();
  const nameLower = (doc.name || '').toLowerCase();

  let minAge = 'Not applicable / No general age restriction (Minors may apply through Parent/Guardian where permitted).';
  if (nameLower.includes('voter')) minAge = '18 years on qualifying date.';
  else if (nameLower.includes('senior') || nameLower.includes('old age')) minAge = '60 years or above (70+ for Ayushman Vaya Vandana).';
  else if (nameLower.includes('driving')) minAge = '18 years for private cars & geared two-wheelers (16+ for ≤50cc gearless with consent).';
  else if (nameLower.includes('eshram') || nameLower.includes('e-shram')) minAge = '16 to 59 years.';
  else if (nameLower.includes('labour')) minAge = '18 to 60 years.';
  else if (nameLower.includes('marriage')) minAge = 'Bride ≥ 18 years, Groom ≥ 21 years under Indian Marriage Laws.';
  else if (nameLower.includes('widow')) minAge = '18+ years (some state pension schemes prescribe specific age/income criteria; verify with concerned department).';

  const idProofs = ['Aadhaar Card', 'Voter ID (EPIC)', 'PAN Card', 'Indian Passport', 'Driving Licence'];
  const addrProofs = ['Aadhaar Card', 'Ration Card', 'Electricity / Water Bill (< 3 months)', 'Bank Passbook', 'Registered Rent Agreement'];
  const dobProofs =
    cat.includes('land') || cat.includes('business') || cat.includes('vehicle')
      ? ['Aadhaar Card / PAN Card / Class 10 Certificate (standard KYC proof)']
      : ['Birth Certificate (Municipal/CRS)', 'Class 10 Board Marksheet / SLC', 'Indian Passport', 'Aadhaar Card'];

  const categoryDocs: DocumentApplicantCategoryDoc[] = [
    { applicant_category: 'Students / Minors', documents: 'School/College ID or Bonafide + Parent/Guardian Aadhaar & Consent Declaration (if minor).' },
    { applicant_category: 'Farmers / Rural Citizens', documents: 'Khasra / Khatauni / B-1 Land Record & Gram Panchayat / Patwari verification where applicable.' },
    { applicant_category: 'Married / Widowed Women', documents: 'Marriage Certificate or Spouse Death Certificate (as applicable) + updated Address Proof.' },
    { applicant_category: 'SC / ST / OBC / EWS Applicants', documents: 'Existing Caste Certificate or Income/Asset Proof when claiming reservation or fee concessions.' }
  ];

  const commonMistakes = [
    'Name, father’s name, or Date of Birth spelling mismatch between Aadhaar and submitted application.',
    'Uploading blurry, cropped, or unreadable PDF/JPG document scans.',
    'Using expired income/NCL certificates or utility bills older than 3 months.',
    'Applying via unofficial private websites instead of the verified .gov.in / .nic.in portal.'
  ];

  const kws: string[] = [
    doc.name.toLowerCase(),
    doc.category.toLowerCase(),
    ...(doc.slug ? doc.slug.split('-') : [])
  ];
  if (cat.includes('income') || nameLower.includes('income') || nameLower.includes('ews') || nameLower.includes('bpl')) {
    kws.push('proof of income', 'income proof', 'income certificate', 'scholarship', 'fee waiver');
  }
  if (cat.includes('certificate') || nameLower.includes('caste') || nameLower.includes('domicile') || nameLower.includes('residence')) {
    kws.push('certificate', 'address proof', 'domicile', 'caste', 'scholarship');
  }
  if (cat.includes('education') || nameLower.includes('school') || nameLower.includes('marksheet') || nameLower.includes('bonafide')) {
    kws.push('scholarship', 'student', 'admission', 'college', 'school', 'tc', 'slc', 'migration');
  }
  if (cat.includes('bank') || nameLower.includes('bank') || nameLower.includes('kyc') || nameLower.includes('kcc')) {
    kws.push('opening a bank account', 'bank account', 'kyc', 'loan', 'dbt');
  }
  if (cat.includes('land') || cat.includes('agriculture') || nameLower.includes('kisan') || nameLower.includes('farmer')) {
    kws.push('farmer', 'kisan', 'land record', 'khasra', 'khatauni', 'b1', 'property', 'pm kisan');
  }
  if (cat.includes('health') || cat.includes('welfare') || nameLower.includes('pension') || nameLower.includes('udid')) {
    kws.push('pension', 'health', 'hospital', 'ayushman', 'disability', 'widow', 'senior citizen');
  }

  return {
    min_age_requirement: minAge,
    checklist_items: synthesizeDefaultChecklist(doc),
    identity_proof_reqs: idProofs,
    address_proof_reqs: addrProofs,
    dob_proof_reqs: dobProofs,
    additional_category_docs: categoryDocs,
    download_procedure: `1. Visit ${doc.official_website} -> Log in with your Registered Mobile / Application ID. 2. Open "Track / Download Certificate" (or open DigiLocker App and search "${doc.department}"). 3. Save the digitally signed PDF for printing or verification.`,
    common_mistakes: commonMistakes,
    official_source_name: doc.department || 'Concerned Government Department',
    applicable_jurisdiction: doc.is_state_dependent
      ? 'State-Specific Procedure (Please select your State above for exact portal & rules)'
      : 'All India (Central Uniform Guidelines)',
    requirements_source: `Official Guidelines published by ${doc.department} (${doc.official_website})`,
    purpose_keywords: Array.from(new Set(kws))
  };
}

export function applyDocumentEnrichment(
  doc: Omit<DocumentGuide, 'state_procedures' | 'active_state_procedure'>
): Omit<DocumentGuide, 'state_procedures' | 'active_state_procedure'> {
  const enrich = DOCUMENT_ENRICHMENT_MAP[doc.id];
  const core20 = CORE_20PT_DETAILS[doc.id];
  const synthesized = synthesize20PointDefaults(doc);

  // Keep only real embeddable single video URLs or direct media; channel/search pages become null so UI shows "Video Guide Coming Soon" cleanly
  const rawVideo = doc.video_tutorial_url || '';
  const isRealEmbeddableVideo =
    /youtu\.be\/[A-Za-z0-9_-]{11}/.test(rawVideo) ||
    /youtube\.com\/(?:watch\?v=|shorts\/|embed\/)[A-Za-z0-9_-]{11}/.test(rawVideo) ||
    /\.(mp4|webm|ogg)(\?.*)?$/i.test(rawVideo);

  const existingTranslations = { ...(doc.translations || {}) };
  if (enrich?.hi_faqs) {
    existingTranslations.hi = {
      ...(existingTranslations.hi || {}),
      faqs: enrich.hi_faqs
    };
  }

  return {
    ...doc,
    video_tutorial_url: isRealEmbeddableVideo ? rawVideo : undefined,
    video_title: doc.video_title || enrich?.video_title,
    video_language: doc.video_language || enrich?.video_language,
    video_description: doc.video_description || enrich?.video_description,
    office_search_query: doc.office_search_query || enrich?.office_search_query || `${doc.department} office`,
    office_services: doc.office_services || enrich?.office_services || ['New Application', 'Document Verification', 'Status Tracking'],
    faqs: doc.faqs || enrich?.faqs || [],
    min_age_requirement: doc.min_age_requirement || core20?.min_age_requirement || synthesized.min_age_requirement,
    checklist_items: doc.checklist_items || core20?.checklist_items || synthesized.checklist_items,
    identity_proof_reqs: doc.identity_proof_reqs || core20?.identity_proof_reqs || synthesized.identity_proof_reqs,
    address_proof_reqs: doc.address_proof_reqs || core20?.address_proof_reqs || synthesized.address_proof_reqs,
    dob_proof_reqs: doc.dob_proof_reqs || core20?.dob_proof_reqs || synthesized.dob_proof_reqs,
    additional_category_docs: doc.additional_category_docs || core20?.additional_category_docs || synthesized.additional_category_docs,
    download_procedure: doc.download_procedure || core20?.download_procedure || synthesized.download_procedure,
    common_mistakes: doc.common_mistakes || core20?.common_mistakes || synthesized.common_mistakes,
    official_source_name: doc.official_source_name || core20?.official_source_name || synthesized.official_source_name,
    applicable_jurisdiction: doc.applicable_jurisdiction || core20?.applicable_jurisdiction || synthesized.applicable_jurisdiction,
    requirements_source: doc.requirements_source || core20?.requirements_source || synthesized.requirements_source,
    purpose_keywords: doc.purpose_keywords || core20?.purpose_keywords || synthesized.purpose_keywords,
    fees: doc.fees?.trim() ? doc.fees : 'Please verify with the concerned government department.',
    processing_time: doc.processing_time?.trim() ? doc.processing_time : 'Please verify with the concerned government department.',
    translations: existingTranslations
  };
}
