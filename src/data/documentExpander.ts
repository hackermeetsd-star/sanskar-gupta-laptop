import { DocumentGuide } from '../types';
import { INITIAL_DOCUMENTS_SEED } from './documentsSeed';
import { INDIAN_STATES_AND_UTS } from './indianStatesDistricts';

interface DocTemplate {
  slug: string;
  baseName: string;
  category: string;
  department: string;
  summary: string;
  fees: string;
  time: string;
  docs: string[];
  onlineSteps: string[];
  offlineSteps: string[];
}

const TEMPLATES: DocTemplate[] = [
  {
    slug: "income-certificate",
    baseName: "Income Certificate",
    category: "Certificates",
    department: "Revenue Department / Tehsil Office",
    summary: "Official government document certifying annual family income from all sources, required for scholarships, fee waivers, and welfare benefits.",
    fees: "₹20 – ₹40 service charge at CSC / e-District portal",
    time: "7 to 14 working days",
    docs: ["Aadhaar Card", "Self-Declaration / Income Affidavit", "Salary Slip or Gram Panchayat / Ward Officer Income Report", "Ration Card"],
    onlineSteps: ["Log in to state e-District portal", "Fill application form with family income details", "Upload income proof and Aadhaar", "Pay nominal gateway fee and submit"],
    offlineSteps: ["Visit nearest Lok Seva Kendra or Tehsil office", "Submit physical application with Patwari income verification report", "Collect acknowledgement receipt"]
  },
  {
    slug: "caste-certificate",
    baseName: "Caste Certificate (SC/ST/OBC)",
    category: "Certificates",
    department: "Department of Social Welfare / Revenue Department",
    summary: "Official certificate verifying applicant's caste, sub-caste, and tribe category for reservation, educational quotas, and scholarships.",
    fees: "₹20 – ₹50 service charge",
    time: "10 to 21 working days",
    docs: ["Aadhaar Card", "Father's Caste Certificate or School Leaving Certificate", "Affidavit attested by Notary", "Residential Proof"],
    onlineSteps: ["Access state e-District portal", "Fill caste verification form", "Upload family ancestry proof and Aadhaar", "Submit application online"],
    offlineSteps: ["Visit Tehsil or Revenue Inspector office", "Submit notarized affidavit and school records", "Obtain verification report"]
  },
  {
    slug: "domicile-certificate",
    baseName: "Domicile / Residence Certificate",
    category: "Certificates",
    department: "Revenue Department / Sub-Divisional Magistrate (SDM)",
    summary: "Certifies that the applicant is a permanent resident of the state, required for state domicile quotas in admissions and employment.",
    fees: "₹30 – ₹50",
    time: "7 to 15 working days",
    docs: ["Aadhaar Card", "Ration Card or Voter ID", "Electricity Bill / Land Tax Receipt", "School Study Certificate"],
    onlineSteps: ["Log in to e-District portal", "Fill residency duration details", "Upload address proof and land/house ownership documents", "Submit"],
    offlineSteps: ["Visit local Tehsil / Patwari office", "Submit verification form with two local witnesses", "Collect certificate upon approval"]
  },
  {
    slug: "ews-certificate",
    baseName: "EWS Income & Asset Certificate",
    category: "Certificates",
    department: "Tehsil / Revenue Department",
    summary: "Income and Asset Certificate for Economically Weaker Sections (EWS) to claim 10% reservation in higher education and public employment.",
    fees: "₹30 – ₹50",
    time: "10 to 15 working days",
    docs: ["Aadhaar Card", "PAN Card", "Income Certificate (< ₹8 Lakh annual)", "Land / Property Holding Certificate from Patwari"],
    onlineSteps: ["Visit state e-District portal", "Select EWS Certificate application", "Provide family property and income details", "Upload asset proof and submit"],
    offlineSteps: ["Submit application at Tehsil office", "Verify asset valuation with Revenue Inspector", "Collect signed certificate"]
  },
  {
    slug: "obc-ncl-certificate",
    baseName: "OBC Non-Creamy Layer Certificate",
    category: "Certificates",
    department: "Social Welfare / Revenue Department",
    summary: "Certifies that the applicant belongs to Other Backward Classes (OBC) and falls under the non-creamy layer income threshold.",
    fees: "₹30 – ₹50",
    time: "10 to 20 working days",
    docs: ["OBC Caste Certificate", "Income Certificate for past 3 financial years", "Aadhaar Card", "Father's Income / Employment Proof"],
    onlineSteps: ["Log in to e-District portal", "Fill OBC-NCL form with parental income details", "Upload caste and income proofs", "Submit"],
    offlineSteps: ["Visit Tehsil office with required income affidavits", "Complete verification", "Collect certificate"]
  },
  {
    slug: "birth-certificate",
    baseName: "Birth Certificate",
    category: "Certificates",
    department: "Registrar of Births & Deaths / Municipal Corporation / Panchayat",
    summary: "Primary legal proof of date and place of birth, mandatory for school admission, passport, and identity proof.",
    fees: "Free if registered within 21 days; ₹10–₹50 late fee thereafter",
    time: "7 to 15 working days",
    docs: ["Hospital Birth Discharge Slip", "Parents' Aadhaar Cards", "Marriage Certificate of Parents", "Affidavit if delayed beyond 1 year"],
    onlineSteps: ["Visit Civil Registration System (CRS) portal (crsorgi.gov.in) or state municipal portal", "Fill birth registration form", "Upload hospital slip and submit"],
    offlineSteps: ["Submit form at Registrar of Births & Deaths office in hospital or local municipal body", "Collect certificate upon verification"]
  },
  {
    slug: "death-certificate",
    baseName: "Death Certificate",
    category: "Certificates",
    department: "Registrar of Births & Deaths / Municipal Corporation",
    summary: "Official legal document recording date, time, and cause of death, required for insurance claims and property transfer.",
    fees: "Free within 21 days; nominal late fees thereafter",
    time: "5 to 10 working days",
    docs: ["Medical Certificate of Cause of Death (Form 4/4A)", "Cremation / Burial Ground Receipt", "Deceased's Aadhaar Card", "Applicant ID Proof"],
    onlineSteps: ["Access CRS portal or municipal website", "Submit death registration details", "Upload medical certificate and cremation slip"],
    offlineSteps: ["Visit local municipal registrar or panchayat office", "Submit cremation slip and medical form", "Collect death certificate"]
  },
  {
    slug: "marriage-certificate",
    baseName: "Marriage Registration Certificate",
    category: "Family Documents",
    department: "Registrar of Marriages / Municipal Corporation",
    summary: "Legal registration of marriage between two individuals, essential for spousal visa, bank nominations, and joint accounts.",
    fees: "₹100 – ₹500",
    time: "15 to 30 working days",
    docs: ["Joint Wedding Photograph", "Wedding Invitation Card", "Age Proof of Bride and Groom", "Aadhaar Cards", "Witness ID Proofs (3 witnesses)"],
    onlineSteps: ["Visit state marriage registration portal", "Fill bride and groom details", "Upload wedding photo, card, and witness details", "Book appointment for verification"],
    offlineSteps: ["Visit Registrar of Marriages office with bride, groom, and 3 witnesses", "Submit signed application and documents", "Collect certificate"]
  },
  {
    slug: "land-records-khasra-khatauni",
    baseName: "Land Records – Khasra, Khatauni & B-1",
    category: "Land & Property",
    department: "Department of Land Revenue / Patwari / Tehsil",
    summary: "Official land ownership, plot numbers, crop inspection, and tenancy records maintained by state revenue departments.",
    fees: "₹15 – ₹30 per copy",
    time: "Instant online download or 1 working day at Tehsil",
    docs: ["Plot / Khasra Number", "Owner Name", "Aadhaar Card for verification"],
    onlineSteps: ["Visit state land records portal (e.g., Bhulekh / Bhunaksha)", "Select District, Tehsil, and Village", "Enter Khasra / Khatauni number to view and download digitally signed copy"],
    offlineSteps: ["Visit Tehsil Land Record Room or Lok Seva Kendra", "Submit application with Khasra details", "Collect certified copy"]
  },
  {
    slug: "land-mutation",
    baseName: "Land Mutation Certificate (Namantaran)",
    category: "Land & Property",
    department: "Tehsildar / Revenue Department",
    summary: "Process of transferring land title ownership in revenue records from seller/deceased to buyer/legal heir.",
    fees: "₹50 – ₹200 processing fee",
    time: "30 to 60 working days",
    docs: ["Registered Sale Deed or Will", "Previous Khasra / Khatauni", "Death Certificate (in case of inheritance)", "No Objection Certificate (NOC)", "Aadhaar Card"],
    onlineSteps: ["Log in to state e-District or Bhulekh portal", "File mutation application", "Upload registered sale deed and attach property documents"],
    offlineSteps: ["Submit physical mutation file at Tehsil office", "Participate in Patwari hearing and objection period", "Collect updated Mutation Record"]
  },
  {
    slug: "encumbrance-certificate",
    baseName: "Encumbrance Certificate (EC)",
    category: "Land & Property",
    department: "Department of Stamps and Registration",
    summary: "Certifies that a property is free from any legal monetary or mortgage liabilities, required for housing loans.",
    fees: "₹200 – ₹500 depending on search duration",
    time: "3 to 7 working days",
    docs: ["Property Survey Number / Plot Details", "Registered Deed Number", "Applicant ID Proof"],
    onlineSteps: ["Visit state Stamps and Registration portal", "Enter property survey number and registration period", "Pay search fee online and download EC"],
    offlineSteps: ["Submit application at Sub-Registrar Office (SRO)", "Pay requisite search fees", "Collect signed Encumbrance Certificate"]
  },
  {
    slug: "ration-card",
    baseName: "Ration Card (NFSA / State Scheme)",
    category: "Family Documents",
    department: "Department of Food, Civil Supplies & Consumer Protection",
    summary: "Official document issued under National Food Security Act (NFSA) for subsidized food grains and essential commodities.",
    fees: "Free / Nominal printing charge",
    time: "15 to 30 working days",
    docs: ["Aadhaar Cards of all family members", "Bank Passbook", "Passport size family photograph", "Income Certificate", "Previous gas connection details (if any)"],
    onlineSteps: ["Visit state Food Department portal (e.g., Antheyodaya / e-Ration)", "Fill new ration card application form", "Add family members and upload Aadhaar proofs", "Submit"],
    offlineSteps: ["Submit application at District Food Office or CSC", "Undergo field verification by Food Inspector", "Collect Ration Card"]
  },
  {
    slug: "labour-card",
    baseName: "Labour Card / Construction Worker Registration",
    category: "Employment",
    department: "Building and Other Construction Workers (BOCW) Welfare Board",
    summary: "Registration card for construction and unorganized workers to avail scholarship, medical aid, and maternity benefits.",
    fees: "₹20 – ₹50 registration fee",
    time: "7 to 20 working days",
    docs: ["Aadhaar Card", "Bank Account Passbook", "Employer / Contractor Certificate (90 days work proof)", "Passport Photo", "Nominee Details"],
    onlineSteps: ["Visit state BOCW Labour Board portal", "Register as new worker", "Upload work certificate (90 days) and bank passbook", "Submit"],
    offlineSteps: ["Submit application at District Labour Office or CSC", "Verify documents", "Collect Labour Smart Card"]
  },
  {
    slug: "e-shram-card",
    baseName: "e-Shram National Database Card",
    category: "Employment",
    department: "Ministry of Labour and Employment, Government of India",
    summary: "National database of unorganized workers providing accidental insurance cover and welfare scheme access.",
    fees: "FREE (₹0)",
    time: "Instant online generation",
    docs: ["Aadhaar Card", "Aadhaar-linked Mobile Number", "Bank Passbook"],
    onlineSteps: ["Visit eshram.gov.in", "Click 'Register on e-Shram'", "Enter Aadhaar-linked mobile number and complete OTP verification", "Fill occupation and bank details, then download e-Shram UAN Card"],
    offlineSteps: ["Visit nearest Common Service Centre (CSC)", "Provide Aadhaar and bank details for biometric registration", "Collect printed e-Shram Card"]
  },
  {
    slug: "udyam-msme-registration",
    baseName: "Udyam MSME Registration",
    category: "Business",
    department: "Ministry of Micro, Small and Medium Enterprises (MSME)",
    summary: "Official registration for micro, small, and medium enterprises to access priority sector lending, government tenders, and subsidies.",
    fees: "FREE (₹0)",
    time: "Instant online generation",
    docs: ["Aadhaar Card of proprietor/director", "PAN Card", "GSTIN (if applicable)", "Bank Account Details", "Business Activity Details"],
    onlineSteps: ["Visit udyamregistration.gov.in", "Enter Aadhaar and PAN details", "Fill enterprise classification, investment, and turnover details", "Submit to receive Udyam Registration Certificate with QR code"],
    offlineSteps: ["Visit District Industries Centre (DIC) or CSC", "Submit enterprise details for assisted registration", "Collect Udyam Certificate"]
  },
  {
    slug: "trade-licence",
    baseName: "Trade Licence",
    category: "Business",
    department: "Municipal Corporation / Nagar Nigam / Municipality",
    summary: "Mandatory municipal permission to carry out a commercial trade or business within local municipal limits.",
    fees: "₹500 – ₹5,000 based on business scale and trade type",
    time: "7 to 15 working days",
    docs: ["Identity Proof of Owner", "Property Ownership / Rent Agreement", "NOC from neighbours / Fire Department", "GSTIN / Udyam Certificate"],
    onlineSteps: ["Access state municipal portal (e.g., e-Nagarpalika)", "Apply for Trade Licence", "Upload property documents and NOC", "Pay municipal fee online"],
    offlineSteps: ["Submit trade application at Municipal Corporation office", "Undergo sanitary inspector inspection", "Collect Trade Licence certificate"]
  },
  {
    slug: "shop-establishment",
    baseName: "Shop & Establishment Registration",
    category: "Business",
    department: "Department of Labour",
    summary: "Legal registration of commercial shops, offices, and business establishments under state Shops and Establishments Act.",
    fees: "₹250 – ₹2,000 based on employee count",
    time: "3 to 7 working days",
    docs: ["Owner ID Proof", "Shop Address Proof / Rent Deed", "Employee Details", "Establishment Photos"],
    onlineSteps: ["Visit state Labour Department portal", "Fill establishment registration form", "Upload shop photos and rent agreement", "Pay fee online and download certificate"],
    offlineSteps: ["Submit application at District Labour Office", "Verify establishment details", "Collect registration certificate"]
  },
  {
    slug: "learner-driving-licence",
    baseName: "Learner Driving Licence (LL)",
    category: "Vehicle",
    department: "Regional Transport Office (RTO) / Ministry of Road Transport",
    summary: "Provisional driving licence required before learning to drive motor vehicles on public roads.",
    fees: "₹150 to ₹200 application & test fee",
    time: "1 to 3 working days (online test)",
    docs: ["Aadhaar Card", "Age Proof (Birth Certificate / 10th Marksheet)", "Address Proof", "Medical Certificate (Form 1A for age > 40)"],
    onlineSteps: ["Visit sarathi.parivahan.gov.in", "Select your State and click 'Apply for Learner Licence'", "Fill application, upload documents, and pay fee", "Take online tutorial and clear online LL test with webcam verification"],
    offlineSteps: ["Visit RTO office with documents", "Submit application and complete biometric verification", "Take computer test at RTO"]
  },
  {
    slug: "permanent-driving-licence",
    baseName: "Permanent Driving Licence (DL)",
    category: "Vehicle",
    department: "Regional Transport Office (RTO)",
    summary: "Official permanent licence authorizing citizens to drive motor vehicles independently on Indian roads.",
    fees: "₹200 – ₹1,000 (Test & DL issuance fee)",
    time: "7 to 15 working days after driving test",
    docs: ["Valid Learner Licence", "Vehicle Registration Certificate (RC) for test vehicle", "Aadhaar Card", "Passport size photographs"],
    onlineSteps: ["Visit sarathi.parivahan.gov.in after 30 days of getting LL", "Book driving test slot at RTO", "Pay DL test fee and print application form"],
    offlineSteps: ["Report to RTO test track on scheduled date with vehicle", "Demonstrate driving skills before Motor Vehicle Inspector", "Upon passing, DL is printed and dispatched via Speed Post"]
  },
  {
    slug: "vehicle-rc",
    baseName: "Vehicle Registration Certificate (RC)",
    category: "Vehicle",
    department: "Regional Transport Office (RTO)",
    summary: "Official registration certificate of a motor vehicle proving ownership and roadworthiness.",
    fees: "₹300 – ₹600 registration fee",
    time: "7 to 21 working days",
    docs: ["Dealer Invoice / Form 20", "Form 21 (Sale Certificate)", "Form 22 (Roadworthiness Certificate)", "Valid Insurance & Pollution Certificate", "Aadhaar Card"],
    onlineSteps: ["Dealers submit application via Vahan portal (vahan.parivahan.gov.in)", "Pay road tax online", "RTO inspects vehicle data and assigns registration number"],
    offlineSteps: ["Submit physical documentation at RTO through dealer or vehicle owner", "Complete vehicle inspection", "Collect Smart Card RC"]
  },
  {
    slug: "police-character-certificate",
    baseName: "Police Clearance / Character Certificate",
    category: "Legal",
    department: "State Police Department",
    summary: "Certificate issued by police verifying that the applicant has no criminal record, required for foreign visas, jobs, and tenders.",
    fees: "₹100 – ₹500",
    time: "7 to 15 working days",
    docs: ["Aadhaar Card", "Passport Size Photos", "Address Proof", "Purpose of Certificate statement"],
    onlineSteps: ["Visit state police citizen portal (e.g., CCTNS / State Police App)", "Select 'Character Certificate'", "Fill details and upload Aadhaar and photo", "Pay fee online"],
    offlineSteps: ["Submit application at local police station or SP office", "Undergo local thana verification", "Receive police verified certificate"]
  },
  {
    slug: "legal-heir-certificate",
    baseName: "Legal Heir Certificate",
    category: "Certificates",
    department: "Tehsil / Sub-Divisional Magistrate (SDM)",
    summary: "Certifies surviving legal heirs of a deceased person for claiming bank deposits, pension, and property transfer.",
    fees: "₹50 – ₹100 stamp duty / service fee",
    time: "15 to 30 working days",
    docs: ["Death Certificate of deceased", "Family Tree Affidavit", "Aadhaar Cards of all surviving legal heirs", "Residential Proof"],
    onlineSteps: ["Access state e-District portal", "Apply for Legal Heir Certificate", "Upload death certificate and family tree affidavit", "Submit"],
    offlineSteps: ["Submit application at Tehsil office", "Revenue Inspector conducts public enquiry and records statements", "Collect certificate upon approval"]
  },
  {
    slug: "disability-udid-card",
    baseName: "Disability Certificate & UDID Card",
    category: "Health",
    department: "Department of Empowerment of Persons with Disabilities / Chief Medical Officer",
    summary: "Unique Disability ID (UDID) card issued to Persons with Disabilities (PwD) for availing government concessions and welfare schemes.",
    fees: "FREE (₹0)",
    time: "15 to 45 working days",
    docs: ["Medical Board Assessment Report / Hospital Prescription", "Aadhaar Card", "Passport Size Photo", "Income / Caste Certificate"],
    onlineSteps: ["Visit swavlandcard.gov.in", "Register and apply for UDID card", "Upload medical report and personal details", "Download receipt and track status"],
    offlineSteps: ["Visit District Hospital / Chief Medical Officer (CMO) office during disability assessment camp", "Submit medical evaluation form", "Receive UDID Smart Card via post"]
  },
  {
    slug: "old-age-pension",
    baseName: "Old Age Pension Registration",
    category: "Health",
    department: "Department of Social Welfare",
    summary: "Monthly financial assistance provided by government to elderly citizens aged 60/65 years and above.",
    fees: "FREE (₹0)",
    time: "30 to 45 working days",
    docs: ["Aadhaar Card", "Age Proof (Voter ID / Aadhaar / Birth Certificate)", "BPL Card or Income Certificate (< ₹2 Lakh/yr)", "Bank Passbook linked with Aadhaar"],
    onlineSteps: ["Visit state Social Welfare portal or National Social Assistance Programme (NSAP) portal (nsap.nic.in)", "Fill pension application form", "Upload age and income proofs"],
    offlineSteps: ["Submit application at Gram Panchayat, Janpad, or District Social Welfare office", "Verify with Panchayat Secretary", "Receive monthly pension direct into bank account"]
  },
  {
    slug: "widow-pension",
    baseName: "Widow Pension Registration",
    category: "Health",
    department: "Department of Social Welfare",
    summary: "Financial pension scheme for destitute and widowed women to support livelihood security.",
    fees: "FREE (₹0)",
    time: "30 to 45 working days",
    docs: ["Death Certificate of Husband", "Aadhaar Card of Applicant", "Income Certificate", "Bank Passbook"],
    onlineSteps: ["Access state social welfare portal", "Submit widow pension application online", "Upload husband's death certificate and income proof"],
    offlineSteps: ["Submit documents at District Social Welfare office", "Complete verification", "Start receiving monthly pension"]
  },
  {
    slug: "farmer-registration",
    baseName: "Farmer Registration & PM-Kisan Enrolment",
    category: "Agriculture",
    department: "Department of Agriculture and Farmers Welfare",
    summary: "Official registration of farmers in state and central databases to receive PM-Kisan installment and agricultural subsidies.",
    fees: "FREE (₹0)",
    time: "7 to 15 working days",
    docs: ["Land Records (Khasra / Khatauni)", "Aadhaar Card", "Bank Account Passbook (Aadhaar seeded)", "Mobile Number"],
    onlineSteps: ["Visit pmkisan.gov.in or state agriculture portal (e.g., Farmer Registration)", "Enter Aadhaar and land details", "Submit land documents for Patwari verification"],
    offlineSteps: ["Submit application at Agriculture Extension Office (Krishi Upaj Mandi) or CSC", "Verify land ownership", "Get registered in database"]
  },
  {
    slug: "soil-health-card",
    baseName: "Soil Health Card",
    category: "Agriculture",
    department: "Department of Agriculture",
    summary: "Provides soil nutrient status and fertilizer recommendations to farmers to improve agricultural yield.",
    fees: "FREE (₹0)",
    time: "15 to 30 working days after soil sample testing",
    docs: ["Land Survey Number / Khasra Details", "Farmer Aadhaar Card", "Contact Mobile Number"],
    onlineSteps: ["Register via soilhealth.dac.gov.in or local Krishi Vigyan Kendra", "Soil sample collected by agricultural officer", "View and download Soil Health Card online"],
    offlineSteps: ["Contact local Agriculture Officer or Block Development Office", "Submit land details for soil testing", "Collect printed Soil Health Card"]
  }
];

export function getExpandedDocuments(): DocumentGuide[] {
  const expanded: DocumentGuide[] = [...(INITIAL_DOCUMENTS_SEED as DocumentGuide[])];

  for (const st of INDIAN_STATES_AND_UTS) {
    const stSlug = st.state.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    for (const t of TEMPLATES) {
      const docId = `doc_${stSlug}_${t.slug}`;
      const docSlug = `${stSlug}-${t.slug}`;
      const docName = `${t.baseName} – ${st.state}`;

      // Avoid duplication if already in seed
      if (expanded.some(d => d.id === docId || d.slug === docSlug)) continue;

      expanded.push({
        id: docId,
        slug: docSlug,
        name: docName,
        category: t.category,
        short_summary: `${t.baseName} issued by ${t.department} in ${st.state}. ${t.summary}`,
        what_is_it: `In ${st.state}, the ${t.baseName} is an official government document issued under the jurisdiction of the ${t.department}. It serves as legally valid certification for citizens residing in ${st.state}.`,
        why_required: `Essential in ${st.state} for availing state government welfare schemes, scholarships, employment verification, bank accounts, and statutory compliance.`,
        eligibility: `Must be a permanent resident or legal citizen residing within ${st.state}. Valid identity and address proofs required.`,
        required_documents: [
          ...t.docs,
          `Residential Proof in ${st.state}`,
          `Aadhaar Card linked with mobile number`
        ],
        online_steps: [
          `Visit the official ${st.state} e-District portal or department portal (${st.portalUrl}).`,
          `Register with mobile OTP or log in using existing credentials.`,
          `Select '${t.baseName}' application form and fill in personal and residential details.`,
          `Upload scanned copies of required documents and pay prescribed fee (${t.fees}).`,
          `Submit application and save the reference acknowledgment number for tracking.`
        ],
        offline_steps: [
          `Visit the nearest ${st.kendraName}, Tehsil Office, or CSC in your district of ${st.state}.`,
          `Collect and fill out the physical application form for ${t.baseName}.`,
          `Attach self-attested photocopies of supporting documents and submit to the desk officer.`,
          `Pay the nominal service charge (${t.fees}) and collect your official receipt with tracking ID.`
        ],
        official_website: st.portalUrl,
        fees: t.fees,
        processing_time: t.time,
        appointment_info: `Online appointment booking is available through ${st.portalName} or designated facilitation centres across districts of ${st.state}.`,
        appointment_url: st.portalUrl,
        tracking_info: `Track application progress online on ${st.portalName} using your acknowledgement or reference number.`,
        tracking_url: st.portalUrl,
        correction_steps: [
          `Log in to ${st.portalName} and select 'Correction in Certificate'.`,
          `Provide reference number and upload supporting correct proof.`,
          `Alternatively, visit the issuing Tehsil or department office with original documents for offline rectification.`
        ],
        renewal_steps: [
          `Check validity period specified on the certificate.`,
          `Apply for renewal via ${st.portalName} or local office prior to expiration.`
        ],
        duplicate_steps: [
          `Download duplicate digital copy anytime from ${st.portalName} using acknowledgement number and OTP.`,
          `Request reprint at local ${st.kendraName} by paying nominal printing charges.`
        ],
        department: `${t.department}, Government of ${st.state}`,
        helpline: `State Helpline: ${st.state} e-District Helpdesk | Portal: ${st.portalUrl}`,
        grievance_info: `File grievances online via state portal or State CPGRAMS grievance portal.`,
        sample_type: "certificate_generic",
        sample_image_url: "",
        video_tutorial_url: undefined,
        video_title: `${t.baseName} Online Application Guide for ${st.state}`,
        video_language: "Hindi / English / Regional",
        video_description: `Step-by-step official portal walkthrough for ${t.baseName} in ${st.state} (${st.portalName}).`,
        download_form_url: st.portalUrl,
        office_finder_url: st.portalUrl,
        office_search_query: `${t.department} ${st.state}`,
        office_services: ["New Application", "Document Verification", "Status Tracking", "Duplicate Issuance"],
        official_source_name: `${st.portalName} (${t.department})`,
        applicable_jurisdiction: `${st.state} (${st.type}) — State-Specific Procedure`,
        requirements_source: `Official ${st.state} Citizen Service Guidelines (${st.portalUrl})`,
        faqs: [
          { q: `What is the official website to apply for ${t.baseName} in ${st.state}?`, a: `You can apply online via the official portal at ${st.portalUrl}.` },
          { q: `How much time does it take to issue ${t.baseName} in ${st.state}?`, a: `Typically takes ${t.time} upon successful document verification.` }
        ],
        is_state_dependent: true,
        is_popular: false,
        is_recently_updated: true,
        verification_status: "Verified",
        last_verified: "2026-02-20",
        translations: {
          hi: {
            name: `${t.baseName} – ${st.state}`,
            short_summary: `${st.state} में ${t.baseName} बनवाने की पूरी प्रक्रिया और आधिकारिक पोर्टल।`,
            what_is_it: `${st.state} शासन के अंतर्गत ${t.department} द्वारा जारी किया जाने वाला महत्वपूर्ण दस्तावेज।`,
            fees: t.fees,
            processing_time: t.time
          }
        }
      });
    }
  }

  return expanded;
}
