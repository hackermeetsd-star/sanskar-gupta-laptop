import { DocumentGuide, DocumentStateProcedure } from '../types';

export const DOCUMENT_CATEGORIES = [
  "Identity Documents",
  "Certificates",
  "Family Documents",
  "Land & Property",
  "Education",
  "Employment",
  "Banking & Finance",
  "Health",
  "Legal",
  "Vehicle",
  "Business",
  "Agriculture",
  "Social Welfare",
  "Other Central & State Documents"
] as const;

export const INITIAL_DOCUMENTS_SEED: Omit<DocumentGuide, 'state_procedures' | 'active_state_procedure'>[] = [
  // 1. IDENTITY DOCUMENTS
  {
    id: "doc-aadhaar-card",
    slug: "aadhaar-card",
    name: "Aadhaar Card (UIDAI)",
    category: "Identity Documents",
    short_summary: "12-digit unique biometric and demographic identity number issued by UIDAI to residents of India.",
    what_is_it: "Aadhaar is a 12-digit unique identification number issued by the Unique Identification Authority of India (UIDAI) on behalf of the Government of India. It serves as proof of identity and address anywhere in India.",
    why_required: "Required for Direct Benefit Transfer (DBT) of government subsidies, opening bank accounts, PAN linking, passport applications, mobile SIM verification, and availing welfare schemes.",
    eligibility: "Any resident of India (including newborn children under Baal Aadhaar) who has resided in India for at least 182 days in the 12 months preceding the application.",
    required_documents: [
      "Proof of Identity (Passport, PAN Card, Voter ID, Driving Licence, or School Photo ID)",
      "Proof of Address (Electricity/Water bill, Bank Passbook, Ration Card, Voter ID, or Rent Agreement)",
      "Proof of Date of Birth (Birth Certificate, SSLC/10th Marksheet, or Passport)",
      "For Children (< 5 years): Birth Certificate and Parent's Aadhaar Card"
    ],
    online_steps: [
      "Note: First-time Aadhaar enrolment requires biometric capture (fingerprints & iris scan), so new enrolment cannot be done 100% online.",
      "Visit the official UIDAI appointment portal (appointments.uidai.gov.in) or myAadhaar portal (myaadhaar.uidai.gov.in).",
      "Select your city/location and book a slot at the nearest Aadhaar Seva Kendra (ASK) or Bank/Post Office Aadhaar Centre.",
      "For Address Update only: Log in to myaadhaar.uidai.gov.in using Aadhaar OTP, choose 'Address Update', upload valid address proof, and pay ₹50."
    ],
    offline_steps: [
      "Locate the nearest Aadhaar Seva Kendra (ASK), Post Office, or Bank Aadhaar Enrolment Centre via bhuvan-app3.nrsc.gov.in/aadhaar/.",
      "Fill out the Aadhaar Enrolment/Update Form accurately (available free at the centre).",
      "Submit original supporting documents (Proof of Identity, Address, and DOB) for scanning and immediate return.",
      "Complete biometric capture (photograph, 10 fingerprints, and iris scan) and collect the Acknowledgement Slip with 14-digit Enrolment ID (EID)."
    ],
    official_website: "https://uidai.gov.in/",
    fees: "New Enrolment: FREE (₹0) | Mandatory Biometric Update (Age 5 & 15): FREE | Demographic Update: ₹50 | Biometric Update: ₹100 | PVC Card Print: ₹50",
    processing_time: "Up to 30 to 90 days for generation after enrolment; e-Aadhaar can be downloaded immediately upon generation.",
    appointment_info: "Online appointment booking is available for UIDAI Aadhaar Seva Kendras across major Indian cities via appointments.uidai.gov.in.",
    appointment_url: "https://appointments.uidai.gov.in/bookappointment.aspx",
    tracking_info: "Visit myaadhaar.uidai.gov.in/CheckAadhaarStatus and enter your 14-digit Enrolment ID (EID) and date/time stamp.",
    tracking_url: "https://myaadhaar.uidai.gov.in/CheckAadhaarStatus",
    correction_steps: [
      "Address updates can be done online via myaadhaar.uidai.gov.in if your mobile number is linked with Aadhaar.",
      "Name, Date of Birth, Gender, Mobile Number, and Biometric updates require visiting an Aadhaar Seva Kendra with original supporting documents.",
      "Pay the prescribed ₹50 (demographic) or ₹100 (biometric) fee and keep the URN slip to track update status."
    ],
    renewal_steps: [
      "Aadhaar does not expire, so no general renewal is needed.",
      "However, Mandatory Biometric Update (MBU) is required free of cost for children when they turn 5 years and 15 years old.",
      "UIDAI also recommends updating Proof of Identity & Address every 10 years via myAadhaar portal."
    ],
    duplicate_steps: [
      "If lost, download a free digital copy (e-Aadhaar) anytime from myaadhaar.uidai.gov.in using Aadhaar/EID and OTP.",
      "To order a durable plastic Aadhaar PVC Card, log in to myAadhaar, click 'Order Aadhaar PVC Card', and pay ₹50 online for Speed Post delivery.",
      "If you forgot your Aadhaar number, use 'Retrieve Lost or Forgotten EID/UID' on myAadhaar using registered mobile/email."
    ],
    department: "Unique Identification Authority of India (UIDAI), Ministry of Electronics & IT",
    helpline: "Toll-Free Helpline: 1947 | Email: help@uidai.gov.in | Grievance Portal: resident.uidai.gov.in/file-complaint",
    grievance_info: "Call 1947 or file an online complaint with your EID/URN number at myaadhaar.uidai.gov.in.",
    sample_type: "aadhaar",
    video_tutorial_url: "https://www.youtube.com/@UIDAI",
    download_form_url: "https://uidai.gov.in/en/my-aadhaar/downloads/enrolment-and-update-forms.html",
    office_finder_url: "https://appointments.uidai.gov.in/easearch.aspx",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-20",
    translations: {
      hi: {
        name: "आधार कार्ड (UIDAI)",
        short_summary: "भारतीय नागरिकों और निवासियों के लिए 12 अंकों का विशिष्ट बायोमेट्रिक पहचान पत्र।",
        what_is_it: "आधार भारत सरकार की ओर से भारतीय विशिष्ट पहचान प्राधिकरण (UIDAI) द्वारा जारी 12 अंकों की विशिष्ट पहचान संख्या है। यह पूरे भारत में पहचान और पते के प्रमाण के रूप में मान्य है।",
        why_required: "सरकारी योजनाओं का पैसा (DBT) सीधे बैंक खाते में पाने, बैंक खाता खोलने, पैन कार्ड लिंक करने, पासपोर्ट बनवाने और मोबाइल सिम लेने के लिए आवश्यक है।",
        eligibility: "भारत में रहने वाला कोई भी निवासी (नवजात शिशु सहित) जो आवेदन से पहले पिछले 12 महीनों में कम से कम 182 दिन भारत में रहा हो।",
        required_documents: [
          "पहचान प्रमाण (पैन कार्ड, वोटर आईडी, पासपोर्ट या ड्राइविंग लाइसेंस)",
          "पता प्रमाण (बिजली/पानी बिल, बैंक पासबुक, राशन कार्ड या किरायानामा)",
          "जन्म तिथि प्रमाण (जन्म प्रमाणपत्र, 10वीं की मार्कशीट या पासपोर्ट)",
          "5 वर्ष से कम उम्र के बच्चों के लिए: जन्म प्रमाणपत्र और माता-पिता का आधार कार्ड"
        ],
        online_steps: [
          "ध्यान दें: पहली बार नया आधार कार्ड बनवाने के लिए फिंगरप्रिंट और आंखों की स्कैनिंग जरूरी है, इसलिए केंद्र जाना होगा।",
          "सबसे पहले appointments.uidai.gov.in पर जाकर अपने नजदीकी आधार सेवा केंद्र का अपॉइंटमेंट बुक करें।",
          "यदि केवल पता (Address) बदलना है, तो myaadhaar.uidai.gov.in पर आधार OTP से लॉग इन करें, नया पता प्रमाण अपलोड करें और ₹50 शुल्क जमा करें।"
        ],
        offline_steps: [
          "नजदीकी आधार सेवा केंद्र, डाकघर या बैंक के आधार केंद्र जाएं।",
          "निःशुल्क मिलने वाला आधार नामांकन/अपडेट फॉर्म भरें।",
          "मूल पहचान, पता और जन्मतिथि के दस्तावेज़ दिखाएं (स्कैन करके तुरंत वापस दे दिए जाते हैं)।",
          "फोटो, उंगलियों और आंखों का बायोमेट्रिक दें और 14 अंकों की नामांकन पर्ची (Acknowledgement Slip) प्राप्त करें।"
        ],
        fees: "नया आधार बनवाना: बिल्कुल निःशुल्क (₹0) | 5 व 15 वर्ष के बच्चों का बायोमेट्रिक अपडेट: निःशुल्क | नाम/पता सुधार: ₹50 | बायोमेट्रिक अपडेट: ₹100",
        processing_time: "30 से 90 दिन (बनने के बाद तुरंत ऑनलाइन e-Aadhaar डाउनलोड किया जा सकता है)।",
        appointment_info: "बड़े शहरों के आधार सेवा केंद्रों के लिए appointments.uidai.gov.in पर ऑनलाइन स्लॉट बुक किया जा सकता है।",
        tracking_info: "myaadhaar.uidai.gov.in/CheckAadhaarStatus पर जाकर 14 अंकों की नामांकन संख्या (EID) और समय डालकर स्टेटस देखें।",
        correction_steps: [
          "मोबाइल नंबर जुड़ा होने पर आप घर बैठे myaadhaar.uidai.gov.in से पता अपडेट कर सकते हैं।",
          "नाम, जन्मतिथि, मोबाइल नंबर या फोटो बदलने के लिए मूल दस्तावेज़ लेकर नजदीकी आधार केंद्र जाएं।"
        ],
        renewal_steps: [
          "आधार कभी समाप्त नहीं होता, लेकिन बच्चे के 5 वर्ष और 15 वर्ष का होने पर बायोमेट्रिक अपडेट कराना अनिवार्य और निःशुल्क है।",
          "हर 10 साल में पहचान व पते के दस्तावेज़ ऑनलाइन अपडेट करने की सलाह दी जाती है।"
        ],
        duplicate_steps: [
          "खोने पर myaadhaar.uidai.gov.in से निःशुल्क e-Aadhaar डाउनलोड करें।",
          "प्लास्टिक पीवीसी आधार कार्ड मंगाने के लिए ₹50 का ऑनलाइन भुगतान करें, जो डाक से घर आ जाएगा।"
        ]
      },
      cg: {
        name: "आधार कार्ड (UIDAI)",
        short_summary: "भारत के मनखे मन बर 12 अंक के जरूरी पहचान अउ पता के कार्ड।",
        what_is_it: "आधार भारत सरकार के तरफ ले जारी 12 अंक के पहचान नंबर आय। एखर ले पूरा देश म पहचान अउ पता के सबूत मिलथे।",
        why_required: "सरकारी योजना के पइसा सीधा बैंक खाता म पाए, बैंक खाता खोले, राशन कार्ड, पैन कार्ड अउ छात्रवृत्ति बर बहुत जरूरी हे।",
        eligibility: "भारत म रहवइया हर नागरिक अउ लइका मन एला बनवा सकथें।",
        fees: "नवा आधार बनवाना: फ्री (₹0) | सुधार करवाना: ₹50 | बायोमेट्रिक: ₹100",
        processing_time: "30 ले 90 दिन म तैयार हो जथे।"
      },
      mr: {
        name: "आधार कार्ड (UIDAI)",
        short_summary: "भारतीय रहिवाशांसाठी 12 अंकी अद्वितीय बायोमेट्रिक ओळखपत्र.",
        what_is_it: "आधार ही भारतीय विशिष्ट ओळख प्राधिकरण (UIDAI) द्वारे जारी केलेली 12 अंकी ओळख संख्या आहे.",
        fees: "नवीन नोंदणी: मोफत (₹0) | पत्ता/नाव दुरुस्ती: ₹50 | बायोमेट्रिक: ₹100",
        processing_time: "30 ते 90 दिवस."
      },
      gu: {
        name: "આધાર કાર્ડ (UIDAI)",
        short_summary: "ભારતીય નિવાસીઓ માટે 12-અંકનું અનોખું બાયોમેટ્રિક ઓળખપત્ર.",
        fees: "નવી નોંધણી: મફત (₹0) | સુધારો: ₹50 | બાયોમેટ્રિક: ₹100",
        processing_time: "30 થી 90 દિવસ."
      },
      bn: {
        name: "আধার কার্ড (UIDAI)",
        short_summary: "ভারতের বাসিন্দাদের জন্য ১২ অঙ্কের বায়োমেট্রিক পরিচয়পত্র।",
        fees: "নতুন নথিভুক্তি: বিনামূল্যে (₹0) | সংশোধন: ₹50 | বায়োমেট্রিক: ₹100",
        processing_time: "৩০ থেকে ৯০ দিন।"
      }
    }
  },
  {
    id: "doc-pan-card",
    slug: "pan-card",
    name: "PAN Card (Permanent Account Number)",
    category: "Identity Documents",
    short_summary: "10-character alphanumeric tax & financial identity card issued by the Income Tax Department.",
    what_is_it: "Permanent Account Number (PAN) is a 10-character alphanumeric identifier issued by the Income Tax Department of India. It tracks financial transactions and tax filings.",
    why_required: "Mandatory for opening bank accounts, filing Income Tax Returns (ITR), transactions above ₹50,000, mutual funds/stock investments, business registration, and property purchase.",
    eligibility: "All Indian citizens, minors (represented by parents/guardians), NRIs, companies, trusts, and partnership firms.",
    required_documents: [
      "Proof of Identity (Aadhaar Card, Voter ID, Passport, or Driving Licence)",
      "Proof of Address (Aadhaar Card, Bank Statement, Electricity Bill, or Passport)",
      "Proof of Date of Birth (Birth Certificate, 10th Marksheet, or Aadhaar)",
      "2 Passport-size recent colour photographs (for physical/offline mode)"
    ],
    online_steps: [
      "For Instant Free e-PAN (Aadhaar OTP based): Visit incometax.gov.in and click 'Instant E-PAN'. Enter Aadhaar number, verify OTP, and download e-PAN within 10 minutes.",
      "For Physical + e-PAN Card: Visit Protean (NSDL) onlineservices.nsdl.com/paam/endUserRegisterContact.html or UTIITSL pan.utiitsl.com.",
      "Select Form 49A (Indian Citizens), fill personal details, choose e-KYC (paperless via Aadhaar OTP) or scan-and-upload mode.",
      "Pay ₹107 (for physical PAN dispatched in India) and download the 15-digit Acknowledgement Number."
    ],
    offline_steps: [
      "Collect Form 49A from an authorized TIN-FC / PAN Facilitation Centre or CSC.",
      "Fill the form in black ink using BLOCK LETTERS and paste two photographs across the boxes.",
      "Attach self-attested copies of Identity, Address, and DOB proof.",
      "Submit at the nearest PAN centre, pay ₹107, and collect the acknowledgement receipt."
    ],
    official_website: "https://www.incometax.gov.in/",
    fees: "Instant e-PAN (via Income Tax Portal): FREE (₹0) | Physical PAN Card (Indian Address): ₹107 (including GST) | Reprint e-PAN/Physical: ₹50",
    processing_time: "Instant e-PAN: 10 minutes | Standard e-PAN via NSDL/UTIITSL: 3–5 days | Physical Card Delivery: 10–15 days",
    appointment_info: "No appointment required. Online application is 24x7; PAN centres/CSCs operate on walk-in basis during working hours.",
    tracking_info: "Track at tin.tin.nsdl.com/pantan/StatusTrack.html or trackpan.utiitsl.com using your 15-digit Acknowledgement Number.",
    tracking_url: "https://tin.tin.nsdl.com/pantan/StatusTrack.html",
    correction_steps: [
      "Visit Protean (NSDL) or UTIITSL portal and choose 'Changes or Correction in existing PAN Data'.",
      "Enter existing PAN number, select the fields to correct (Name, DOB, Father's name, Photo, Signature), and upload supporting proof.",
      "Pay ₹107 fee; updated e-PAN and physical card will be issued."
    ],
    renewal_steps: [
      "PAN is valid for a lifetime and does not require renewal.",
      "Note: Linking PAN with Aadhaar on incometax.gov.in is mandatory to keep PAN active."
    ],
    duplicate_steps: [
      "Visit onlineservices.nsdl.com/paam/ReprintEPan.html or pan.utiitsl.com/PAN/reprint.html.",
      "Enter PAN, Aadhaar number, and DOB, verify via OTP, and pay ₹50 for a physical PAN reprint delivered to your registered address."
    ],
    department: "Income Tax Department, Ministry of Finance (via Protean / UTIITSL)",
    helpline: "Income Tax Helpline: 1800-180-1961 | Protean (NSDL) Helpline: 020-27218080",
    grievance_info: "Lodge grievances on e-Nivaran portal at incometax.gov.in or email tininfo@proteantech.in.",
    sample_type: "pan",
    video_tutorial_url: "https://www.youtube.com/@IncomeTaxIndiaOfficial",
    download_form_url: "https://www.incometaxindia.gov.in/Pages/downloads/most-used-forms.aspx",
    office_finder_url: "https://www.protean-tinpan.com/services/pan/pan-center.html",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-18",
    translations: {
      hi: {
        name: "पैन कार्ड (स्थायी खाता संख्या)",
        short_summary: "आयकर विभाग द्वारा जारी 10 अंकों का वित्तीय एवं कर पहचान कार्ड।",
        what_is_it: "पैन (PAN) आयकर विभाग द्वारा जारी 10 अक्षरों और अंकों का एक स्थायी खाता संख्या कार्ड है, जो हर वित्तीय लेन-देन और टैक्स फाइलिंग से जुड़ा होता है।",
        why_required: "बैंक खाता खोलने, ₹50,000 से अधिक के लेन-देन, आयकर रिटर्न (ITR) भरने, लोन लेने और संपत्ति खरीदने-बेचने के लिए अनिवार्य है।",
        eligibility: "कोई भी भारतीय नागरिक, नाबालिग (माता-पिता के माध्यम से), NRI या व्यवसाय/कंपनी।",
        fees: "इंस्टेंट e-PAN (आयकर पोर्टल): निःशुल्क (₹0) | फिजिकल पैन कार्ड (NSDL/UTIITSL): ₹107 | रीप्रिंट: ₹50",
        processing_time: "इंस्टेंट e-PAN: 10 मिनट | फिजिकल कार्ड डाक द्वारा: 10–15 दिन।",
        online_steps: [
          "तुरंत निःशुल्क e-PAN पाने के लिए incometax.gov.in पर 'Instant E-PAN' चुनें और आधार OTP से वेरिफाई करें।",
          "फिजिकल पैन कार्ड घर मंगाने के लिए onlineservices.nsdl.com या pan.utiitsl.com पर Form 49A भरें और ₹107 का भुगतान करें।"
        ]
      },
      cg: {
        name: "पैन कार्ड (PAN Card)",
        short_summary: "आयकर विभाग ले जारी 10 अंक के बैंक अउ पइसा लेन-देन वाले कार्ड।",
        fees: "ऑनलाइन e-PAN: फ्री (₹0) | कार्ड घर मंगाए बर: ₹107",
        processing_time: "10 मिनट ले 15 दिन।"
      }
    }
  },
  {
    id: "doc-voter-id",
    slug: "voter-id",
    name: "Voter ID Card (EPIC)",
    category: "Identity Documents",
    short_summary: "Electors Photo Identity Card issued by the Election Commission of India for voting and identity.",
    what_is_it: "Electors Photo Identity Card (EPIC), commonly called Voter ID, is issued by the Election Commission of India (ECI) to eligible Indian citizens aged 18+ to cast votes in elections.",
    why_required: "Essential to exercise voting rights in Lok Sabha, Vidhan Sabha, and local elections, and widely accepted as official proof of identity, age, and address.",
    eligibility: "Indian citizen who has attained 18 years of age on the qualifying date (1st Jan, 1st Apr, 1st Jul, or 1st Oct) and is an ordinary resident of the constituency.",
    required_documents: [
      "Recent Passport-size Photograph",
      "Proof of Age (Birth Certificate, Aadhaar Card, PAN Card, 10th Certificate, or Passport)",
      "Proof of Ordinary Residence (Electricity/Water/Gas bill, Aadhaar, Bank Passbook, or Rent Agreement)"
    ],
    online_steps: [
      "Visit the official Voters' Service Portal at voters.eci.gov.in or install the 'Voter Helpline' mobile app.",
      "Sign up / Log in with your mobile number and select 'New Registration for General Electors (Form 6)'.",
      "Fill in your State, District, Assembly Constituency, personal details, and upload photo, age proof, and address proof.",
      "Submit Form 6 and note down the Reference ID for BLO (Booth Level Officer) verification."
    ],
    offline_steps: [
      "Obtain physical Form 6 from your local Booth Level Officer (BLO) or Electoral Registration Officer (ERO) office.",
      "Attach two passport-size photos and self-attested copies of age and address proof.",
      "Submit the form to the BLO or Tehsil/SDM Election Office and obtain an acknowledgement slip."
    ],
    official_website: "https://voters.eci.gov.in/",
    fees: "Completely FREE (₹0) — Election Commission of India charges zero fee for Voter ID registration, correction, or e-EPIC download.",
    processing_time: "15 to 30 days after field verification by the Booth Level Officer (BLO).",
    appointment_info: "No prior appointment required; BLOs conduct periodic verification visits or you can visit the ERO office during working hours.",
    tracking_info: "Visit voters.eci.gov.in, click 'Track Application Status', select your state, and enter your Reference ID.",
    tracking_url: "https://voters.eci.gov.in/",
    correction_steps: [
      "Log in to voters.eci.gov.in and select 'Shifting of Residence / Correction of Entries in Existing Electoral Roll (Form 8)'.",
      "Upload proof for Name, Age, Photo, or Address change and submit for ERO approval."
    ],
    renewal_steps: [
      "Voter ID does not expire. Update Form 8 only when you shift your residential address to a new constituency."
    ],
    duplicate_steps: [
      "Download digital e-EPIC PDF immediately for free from voters.eci.gov.in/download-e-epic using mobile OTP.",
      "For a physical replacement PVC card, submit Form 8 selecting 'Issue of Replacement EPIC without correction' (Free of cost)."
    ],
    department: "Election Commission of India (ECI) / State Chief Electoral Officer (CEO)",
    helpline: "National Voter Helpline: 1950 (Toll-Free) | ECI Complaints: complaints.eci.gov.in",
    grievance_info: "Call 1950 or lodge a grievance on voters.eci.gov.in.",
    sample_type: "voter",
    video_tutorial_url: "https://www.youtube.com/@ecivideo",
    download_form_url: "https://voters.eci.gov.in/",
    office_finder_url: "https://electoralsearch.eci.gov.in/",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-10",
    translations: {
      hi: {
        name: "वोटर आईडी कार्ड (मतदाता पहचान पत्र)",
        short_summary: "भारत निर्वाचन आयोग द्वारा 18+ नागरिकों को मतदान एवं पहचान के लिए जारी कार्ड।",
        fees: "बिल्कुल निःशुल्क (₹0)",
        processing_time: "BLO सत्यापन के बाद 15 से 30 दिन।",
        online_steps: [
          "voters.eci.gov.in पर जाएं या 'Voter Helpline' ऐप खोलें।",
          "लॉग इन करके 'Form 6' (नया मतदाता पंजीकरण) चुनें और फोटो, आयु व पते का प्रमाण अपलोड करें।"
        ]
      },
      cg: {
        name: "वोटर आईडी कार्ड (मतदाता परिचय पत्र)",
        short_summary: "18 बछर ले ऊपर के मनखे मन बर वोट डारे अउ पहचान बर कार्ड।",
        fees: "पूरा फ्री (₹0)",
        processing_time: "15 ले 30 दिन।"
      }
    }
  },
  {
    id: "doc-passport",
    slug: "indian-passport",
    name: "Indian Passport (Passport Seva)",
    category: "Identity Documents",
    short_summary: "Official international travel document and citizenship proof issued by the Ministry of External Affairs.",
    what_is_it: "An Indian Passport is an official travel document issued by the Ministry of External Affairs (MEA) certifying the holder's identity and Indian citizenship for international travel.",
    why_required: "Mandatory for international travel, overseas employment, foreign education, visa applications, and serves as top-tier proof of identity, address, and nationality.",
    eligibility: "All Indian citizens by birth, descent, registration, or naturalization (minors and adults).",
    required_documents: [
      "Proof of Present Address (Aadhaar Card, Electricity/Water bill, Bank Passbook, or Rent Agreement)",
      "Proof of Date of Birth (Birth Certificate, 10th Marksheet, PAN Card, or Aadhaar with full DOB)",
      "For ECNR (Non-ECR) status: 10th/12th Marksheet or Graduate Degree"
    ],
    online_steps: [
      "Register and log in at passportindia.gov.in (Official Passport Seva Portal).",
      "Click 'Apply for Fresh Passport / Re-issue of Passport' and fill the online application form.",
      "Pay the prescribed fee online (₹1,500 for Normal 36-page booklet) and schedule an appointment at your nearest Passport Seva Kendra (PSK) or Post Office PSK (POPSK).",
      "Print the Application Receipt and visit the PSK on your appointment date with original documents."
    ],
    offline_steps: [
      "Passport applications must be submitted online or via District CSCs, followed by mandatory in-person biometric & document verification at PSK/POPSK.",
      "After PSK approval, local police conduct a physical address verification at your residence."
    ],
    official_website: "https://www.passportindia.gov.in/",
    fees: "Normal (36 pages, 10 yrs): ₹1,500 | Tatkal (36 pages): ₹3,500 (₹1,500 + ₹2,000) | Minor (<15 yrs, 5 yrs): ₹1,000 | Jumbo (60 pages): ₹2,000",
    processing_time: "Normal: 15–30 days (including police verification) | Tatkal: 1–3 working days post-verification.",
    appointment_info: "Mandatory online appointment booking via passportindia.gov.in after fee payment.",
    appointment_url: "https://www.passportindia.gov.in/",
    tracking_info: "Track status at passportindia.gov.in -> 'Track Application Status' using your 15-digit File Number and DOB.",
    tracking_url: "https://www.passportindia.gov.in/",
    correction_steps: [
      "Apply for 'Re-issue of Passport' on passportindia.gov.in and select 'Change in Existing Personal Particulars'.",
      "Book a PSK appointment with documentary proof of the corrected details."
    ],
    renewal_steps: [
      "Apply for 'Re-issue of Passport' up to 1 year before expiry (or within 3 years after expiry).",
      "Submit old passport in original along with current address proof at the PSK."
    ],
    duplicate_steps: [
      "File a Police FIR / Lost Report immediately at the nearest police station.",
      "Apply for 'Re-issue of Passport' selecting reason 'Lost / Damaged Passport' on passportindia.gov.in with FIR copy & Annexure 'F'."
    ],
    department: "Consular, Passport & Visa (CPV) Division, Ministry of External Affairs (MEA)",
    helpline: "National Call Centre: 1800-258-1800 (Toll-Free) | mPassport Seva App",
    grievance_info: "Call 1800-258-1800 or submit grievances under 'Feedback / Grievance' on passportindia.gov.in.",
    sample_type: "passport",
    video_tutorial_url: "https://www.youtube.com/@passportseva",
    download_form_url: "https://www.passportindia.gov.in/AppOnlineProject/online/downloadEFormStatic",
    office_finder_url: "https://www.passportindia.gov.in/AppOnlineProject/locatePSK/locatePFCInp",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-14",
    translations: {
      hi: {
        name: "भारतीय पासपोर्ट (Passport Seva)",
        short_summary: "विदेश मंत्रालय द्वारा जारी अंतर्राष्ट्रीय यात्रा एवं नागरिकता प्रमाण पत्र।",
        fees: "सामान्य (36 पेज): ₹1,500 | तत्काल: ₹3,500 | नाबालिग: ₹1,000",
        processing_time: "सामान्य: 15–30 दिन | तत्काल: 1–3 कार्य दिवस।",
        online_steps: [
          "passportindia.gov.in पर रजिस्टर और लॉग इन करें।",
          "फॉर्म भरें, ₹1,500 फीस जमा करें और नजदीकी पासपोर्ट सेवा केंद्र (PSK/POPSK) का अपॉइंटमेंट बुक करें।"
        ]
      }
    }
  },
  {
    id: "doc-driving-licence",
    slug: "driving-licence",
    name: "Driving Licence (Sarathi Parivahan)",
    category: "Identity Documents",
    short_summary: "Official authorization issued by State RTOs to drive motor vehicles on public roads in India.",
    what_is_it: "A Driving Licence (DL) is an official smart-card/digital document issued by Regional Transport Offices (RTOs) authorizing an individual to operate specific categories of motor vehicles.",
    why_required: "Legally mandatory under the Motor Vehicles Act to drive any two-wheeler or four-wheeler on Indian roads; also accepted as valid Govt ID and Address proof.",
    eligibility: "Age 16+ for gearless 50cc two-wheelers (with parental consent); Age 18+ for geared motorcycles & private cars (LMV); Age 20+ for transport/commercial vehicles.",
    required_documents: [
      "Learner's Licence (valid for at least 30 days and up to 6 months)",
      "Proof of Age & Address (Aadhaar Card, Passport, Birth Certificate, or 10th Marksheet)",
      "Form 1 / Form 1A (Medical Certificate if age > 40 years or for transport licence)",
      "Passport-size photographs & digital signature"
    ],
    online_steps: [
      "Visit parivahan.gov.in -> Online Services -> Driving Licence Related Services (Sarathi).",
      "Select your State. First apply for a 'Learner's Licence (LL)' using Aadhaar e-KYC (contactless LL test can be taken from home in most states).",
      "After holding the Learner's Licence for 30 days, apply for a 'New Driving Licence', pay the fee, and book an RTO Driving Skill Test slot.",
      "Pass the physical driving test at the RTO track to receive your DL in DigiLocker and by Speed Post."
    ],
    offline_steps: [
      "If Aadhaar e-KYC is not used, visit the local RTO with physical Form 2, age/address proof, and fees.",
      "Take the Learner's test at the RTO kiosk, wait 30 days, and appear for the driving skill test."
    ],
    official_website: "https://parivahan.gov.in/",
    fees: "Learner's Licence: ₹150–₹200 | Driving Licence + Test + Smart Card: ₹700–₹1,000 (varies slightly by State Transport Dept)",
    processing_time: "7 to 15 days after passing the RTO driving test (Digital DL available immediately on DigiLocker/mParivahan).",
    appointment_info: "Online slot booking for Learner's Test and Driving Skill Test is built into sarathi.parivahan.gov.in.",
    appointment_url: "https://sarathi.parivahan.gov.in/",
    tracking_info: "Visit sarathi.parivahan.gov.in -> 'Application Status' and enter Application Number and Date of Birth.",
    tracking_url: "https://sarathi.parivahan.gov.in/",
    correction_steps: [
      "Select 'Services on DL (Renewal/Duplicate/Address Change)' on Sarathi Parivahan.",
      "Upload proof for address/name change, pay the fee, and complete RTO approval."
    ],
    renewal_steps: [
      "Apply on Sarathi Parivahan within 1 year before or after DL expiry (valid for 20 years or until age 40/50).",
      "Submit Form 1A Medical Certificate if applicant is 40 years or older."
    ],
    duplicate_steps: [
      "File a missing/lost report (e-FIR/NCR) on your state police portal if required.",
      "Apply for 'Issue of Duplicate DL' on sarathi.parivahan.gov.in, upload FIR/affidavit, and pay the duplicate card fee (~₹200–₹400)."
    ],
    department: "Ministry of Road Transport and Highways (MoRTH) & State RTOs",
    helpline: "Vahan/Sarathi Helpdesk: 0120-2459169 | Email: helpdesk-sarathi@gov.in",
    grievance_info: "Raise tickets via parivahan.gov.in or contact your District Regional Transport Officer (RTO).",
    sample_type: "dl",
    video_tutorial_url: "https://parivahan.gov.in/",
    download_form_url: "https://parivahan.gov.in/parivahan//en/content/forms",
    office_finder_url: "https://sarathi.parivahan.gov.in/",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-12",
    translations: {
      hi: {
        name: "ड्राइविंग लाइसेंस (Sarathi Parivahan)",
        short_summary: "सड़क पर वाहन चलाने के लिए राज्य परिवहन कार्यालय (RTO) द्वारा जारी कानूनी लाइसेंस।",
        fees: "लर्नर लाइसेंस: ~₹200 | परमानेंट ड्राइविंग लाइसेंस: ~₹700–₹1,000 (राज्य के अनुसार)",
        processing_time: "ड्राइविंग टेस्ट पास करने के 7 से 15 दिन बाद।",
        online_steps: [
          "parivahan.gov.in पर जाएं और अपना राज्य चुनें।",
          "पहले लर्नर लाइसेंस (LL) के लिए आधार OTP से आवेदन करें और घर बैठे ऑनलाइन टेस्ट दें।",
          "30 दिन बाद परमानेंट ड्राइविंग लाइसेंस (DL) के लिए स्लॉट बुक करें और RTO में ड्राइविंग टेस्ट दें।"
        ]
      }
    }
  },

  // 2. CERTIFICATES (State-dependent!)
  {
    id: "doc-income-certificate",
    slug: "income-certificate",
    name: "Income Certificate (आय प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Official state-issued certificate verifying annual family income for scholarships, EWS, and welfare schemes.",
    what_is_it: "An Income Certificate is an official document issued by the State Revenue Department (Tehsildar / SDM / Mamlatdar) stating the total annual income of an individual or family from all sources.",
    why_required: "Essential for availing scholarships, fee concessions, EWS quota, ration card categorization, and income-linked central/state welfare schemes.",
    eligibility: "Any resident citizen of the respective State/UT who needs proof of annual household income.",
    required_documents: [
      "Aadhaar Card & Passport-size Photograph of applicant",
      "Ration Card / Residence Proof",
      "Self-Declaration Form / Affidavit of annual family income",
      "Salary Slip (if salaried) or Patwari / Village Secretary income report (for farmers/informal workers)"
    ],
    online_steps: [
      "Select your State above to open your official State e-District / Citizen Portal (e.g., mpedistrict.gov.in, edistrict.cgstate.gov.in, edistrict.up.gov.in, aaplesarkar.mahaonline.gov.in).",
      "Register using Citizen Login (or visit a Lok Seva Kendra / Choice Centre / Jan Seva Kendra / e-Mitra).",
      "Select 'Income Certificate (आय प्रमाण पत्र)', fill family income details, and upload self-declaration + ID/Address proofs.",
      "Pay the nominal state portal fee and download the digitally signed certificate upon Tehsildar approval."
    ],
    offline_steps: [
      "Visit your nearest State Facilitation Centre (Lok Seva Kendra / Choice Centre / CSC / Tehsil office).",
      "Submit the filled application form with self-declaration and supporting documents.",
      "Local Patwari / Lekhpal / Village Officer verifies household income and forwards the report to the Tehsildar/SDM."
    ],
    official_website: "https://services.india.gov.in/",
    fees: "Varies by state: ₹0 to ₹40 (Free on many citizen logins; ₹20–₹50 at CSC/Lok Seva Kendra/e-Mitra).",
    processing_time: "3 to 15 working days depending on State Public Service Guarantee timelines.",
    appointment_info: "Online appointment is generally not needed; applications are submitted online or via walk-in at local Lok Seva Kendra / CSC / Tehsil.",
    tracking_info: "Track using your Application Reference Number on your respective State e-District portal.",
    tracking_url: "https://services.india.gov.in/",
    correction_steps: [
      "Once issued, minor clerical errors can be rectified by applying for rectification at the Tehsil office or submitting a fresh application with correct income proofs."
    ],
    renewal_steps: [
      "Income Certificates are typically valid for 1 year to 3 years depending on the state (e.g., 1 year in Maharashtra/UP, 3 years in MP/CG). Apply for a fresh certificate upon expiry."
    ],
    duplicate_steps: [
      "Re-download the digitally signed PDF anytime using your Application/Certificate Number from the State e-District portal or DigiLocker."
    ],
    department: "State Revenue Department (Tehsildar / SDM / District Collectorate)",
    helpline: "Respective State CM Helpline / e-District Helpdesk (e.g., MP: 181, UP: 1076, CG: e-District Helpdesk)",
    grievance_info: "If delayed beyond State Public Service Guarantee timeline, file an appeal before the Sub-Divisional Magistrate (SDM).",
    sample_type: "certificate_income",
    video_tutorial_url: "https://www.youtube.com/results?search_query=income+certificate+online+apply+e+district",
    download_form_url: "https://services.india.gov.in/",
    office_finder_url: "https://findmycsc.nic.in/",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-22",
    translations: {
      hi: {
        name: "आय प्रमाण पत्र (Income Certificate)",
        short_summary: "छात्रवृत्ति, EWS और सरकारी योजनाओं के लिए वार्षिक पारिवारिक आय का प्रमाण पत्र।",
        what_is_it: "आय प्रमाण पत्र राज्य के राजस्व विभाग (तहसीलदार/SDM) द्वारा जारी आधिकारिक दस्तावेज़ है जो परिवार की वार्षिक आय को प्रमाणित करता है।",
        why_required: "छात्रवृत्ति, स्कूल/कॉलेज फीस माफी, EWS आरक्षण और सरकारी योजनाओं का लाभ लेने के लिए अनिवार्य है।",
        fees: "राज्य के अनुसार ₹0 से ₹40 (ऑनलाइन सिटिजन लॉगिन पर कई राज्यों में निःशुल्क; लोक सेवा केंद्र/CSC पर ₹20–₹50)।",
        processing_time: "राज्य के अनुसार 3 से 15 कार्य दिवस।",
        online_steps: [
          "ऊपर अपना राज्य चुनें ताकि आपके राज्य का सही e-District पोर्टल दिखे।",
          "पोर्टल पर लॉग इन करें या नजदीकी लोक सेवा केंद्र / चॉइस सेंटर / जन सेवा केंद्र जाएं।",
          "स्व-घोषणा पत्र (Self Declaration), आधार और राशन कार्ड अपलोड करके आवेदन करें।"
        ]
      },
      cg: {
        name: "आय प्रमाण पत्र (आमदनी प्रमाण पत्र)",
        short_summary: "छात्रवृत्ति अउ सरकारी योजना के लाभ ले बर सालाना आमदनी के सरकारी प्रमाण पत्र।",
        fees: "चॉइस सेंटर / लोक सेवा केंद्र म ₹30 (सीधा सिटिजन लॉगिन म फ्री)",
        processing_time: "15 कार्य दिवस (लोक सेवा गारंटी अधिनियम के तहत)"
      }
    }
  },
  {
    id: "doc-caste-certificate",
    slug: "caste-certificate",
    name: "Caste Certificate (जाति प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Official certificate verifying SC, ST, or OBC social category for reservations and scholarships.",
    what_is_it: "A Caste Certificate officially certifies that an individual belongs to a Scheduled Caste (SC), Scheduled Tribe (ST), or Other Backward Class (OBC) recognized in that State/Central list.",
    why_required: "Required to claim constitutional reservations in education, government jobs, scholarships, age/fee relaxations, and SC/ST/OBC welfare schemes.",
    eligibility: "Citizens belonging to notified SC, ST, or OBC communities residing permanently in the state.",
    required_documents: [
      "Aadhaar Card & Passport-size Photograph",
      "Proof of Caste / Legacy Document (Father's/Relative's Caste Certificate, or 1950/1967/1984 Revenue Land Record Khasra/Misal showing caste)",
      "Residence / Domicile Proof (Ration Card, Electricity Bill)",
      "Self-Declaration / Affidavit & Sarpanch/Ward Councillor verification (as per state rules)"
    ],
    online_steps: [
      "Open your State's official e-District / ServicePlus portal (selected above).",
      "Choose 'Issuance of Caste Certificate' (SC/ST or OBC Non-Creamy Layer).",
      "Enter family genealogy/ancestral details and upload legacy land/caste records + ID proof.",
      "Track approval by Patwari -> Revenue Inspector -> Tehsildar/SDM."
    ],
    offline_steps: [
      "Visit your nearest Lok Seva Kendra / Choice Centre / CSC / Tehsil office with ancestral caste records.",
      "Submit physical form along with family tree (Vanshavali) and witness/Panchayat verification."
    ],
    official_website: "https://services.india.gov.in/",
    fees: "₹0 to ₹50 depending on the state portal / CSC facilitation centre.",
    processing_time: "15 to 30 working days after revenue record verification.",
    appointment_info: "Walk-in at State Facilitation Centre / CSC or 100% online via state e-District.",
    tracking_info: "Use your Application Number on the respective State e-District portal or DigiLocker.",
    tracking_url: "https://services.india.gov.in/",
    correction_steps: [
      "Submit an application for correction with supporting genealogical/revenue proof at the issuing SDM/Tehsil office."
    ],
    renewal_steps: [
      "Permanent Caste Certificate (SC/ST/OBC) is valid for a lifetime. However, OBC Non-Creamy Layer (NCL) certificate requires annual/3-year income-based renewal."
    ],
    duplicate_steps: [
      "Download digitally signed copy anytime from DigiLocker or your State e-District portal."
    ],
    department: "State Revenue Department / Tribal & Social Welfare Department",
    helpline: "State e-District Helpdesk / National Commission Helplines",
    grievance_info: "Appeal to District Collector / Appellate Authority under State Public Service Guarantee Act.",
    sample_type: "certificate_caste",
    video_tutorial_url: "https://www.youtube.com/results?search_query=caste+certificate+online+apply",
    download_form_url: "https://services.india.gov.in/",
    office_finder_url: "https://findmycsc.nic.in/",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-22",
    translations: {
      hi: {
        name: "जाति प्रमाण पत्र (Caste Certificate)",
        short_summary: "SC, ST या OBC श्रेणी के नागरिकों के लिए आरक्षण व छात्रवृत्ति हेतु प्रमाण पत्र।",
        fees: "राज्य के अनुसार ₹0 से ₹50।",
        processing_time: "15 से 30 कार्य दिवस।"
      },
      cg: {
        name: "जाति प्रमाण पत्र (Caste Certificate)",
        short_summary: "पढ़ाई, नौकरी अउ सरकारी योजना म आरक्षण पाए बर स्थायी जाति प्रमाण पत्र।",
        fees: "₹30 चॉइस सेंटर / लोक सेवा केंद्र शुल्क",
        processing_time: "15 ले 30 दिन।"
      }
    }
  },
  {
    id: "doc-domicile-certificate",
    slug: "domicile-certificate",
    name: "Domicile / Residence Certificate (निवास प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Proof of permanent residence in a specific Indian state/UT for state quotas and schemes.",
    what_is_it: "A Domicile (or Residence/Bonafide Resident) Certificate proves that an individual is a permanent or long-term resident of a particular Indian state or Union Territory.",
    why_required: "Mandatory for state-quota admissions in colleges, state government jobs, state-level welfare schemes, and ration cards.",
    eligibility: "Citizens who have continuously resided in the state for the prescribed duration (usually 3 to 15 years depending on state rules) or own ancestral property/birth there.",
    required_documents: [
      "Aadhaar Card & Passport-size Photograph",
      "Continuous Residence Proof (10/15 yrs Electricity bills, School certificates in the state, Voter ID, or Ration Card)",
      "Self-Declaration / Affidavit confirming residency duration"
    ],
    online_steps: [
      "Visit your State e-District portal (selected in the State dropdown above).",
      "Select 'Domicile / Local Resident Certificate (मूल निवास प्रमाण पत्र)'.",
      "Upload residence proofs and submit for Tehsildar/SDM verification."
    ],
    offline_steps: [
      "Apply at local Lok Seva Kendra / Choice Centre / Tehsil office with school/property/utility residency proofs."
    ],
    official_website: "https://services.india.gov.in/",
    fees: "₹0 to ₹50 (varies by state e-District / CSC charges).",
    processing_time: "7 to 15 working days.",
    appointment_info: "Online submission or walk-in at local e-District/CSC kiosk.",
    tracking_info: "Track status via Application Number on State e-District portal.",
    correction_steps: ["Apply for modification or fresh certificate with corrected details at the Tehsil office."],
    renewal_steps: ["Permanent domicile certificates do not require renewal unless you permanently relocate to another state."],
    duplicate_steps: ["Download directly from DigiLocker or State e-District portal using your Certificate ID."],
    department: "State Revenue Department / District Administration",
    helpline: "State e-District Helpdesk",
    grievance_info: "File first appeal before SDM / District Collector.",
    sample_type: "certificate_domicile",
    office_finder_url: "https://findmycsc.nic.in/",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-15",
    translations: {
      hi: {
        name: "निवास / मूल निवासी प्रमाण पत्र (Domicile)",
        short_summary: "राज्य की नौकरियों, कॉलेज प्रवेश और राज्य योजनाओं के लिए स्थायी निवास का प्रमाण।",
        fees: "₹0 से ₹50 (राज्य के अनुसार)",
        processing_time: "7 से 15 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-ews-certificate",
    slug: "ews-certificate",
    name: "EWS Certificate (Economically Weaker Section)",
    category: "Certificates",
    short_summary: "Income & Asset Certificate for 10% EWS reservation in education and central/state jobs.",
    what_is_it: "An EWS (Economically Weaker Section) Certificate validates that a General-category citizen's annual family income is below ₹8 Lakhs and assets are below government limits.",
    why_required: "Required to avail 10% EWS reservation in central/state government jobs (UPSC, SSC, etc.) and higher education admissions.",
    eligibility: "General category citizens (not covered under SC/ST/OBC) with annual family income < ₹8,00,000 and holding less than 5 acres agricultural land / specified residential limits.",
    required_documents: [
      "Aadhaar Card & PAN Card",
      "Income Certificate / Salary Slips / ITR of all earning family members",
      "Land / Property records (or affidavit of no excess property)",
      "Self-declaration & Passport-size photo"
    ],
    online_steps: [
      "Log in to your State e-District / ServicePlus portal (e.g., aaplesarkar, edistrict.up.gov.in, mpedistrict.gov.in).",
      "Select 'Income & Asset Certificate for EWS', fill family income & property details, and upload proofs."
    ],
    offline_steps: [
      "Download the official EWS Annexure-I form, attach income & land records, and submit at Tehsil / SDM / Lok Seva Kendra."
    ],
    official_website: "https://dopt.gov.in/",
    fees: "₹0 to ₹50 (varies by state service charges).",
    processing_time: "15 to 21 working days.",
    appointment_info: "No appointment needed; walk-in at Tehsil / CSC or apply online.",
    tracking_info: "Track on State e-District portal using Application Reference ID.",
    correction_steps: ["Submit revised income/asset proofs at the issuing Tehsildar/SDM office."],
    renewal_steps: ["Valid for ONE financial year (April 1 to March 31). Must be renewed every financial year."],
    duplicate_steps: ["Re-download from State e-District portal or request certified copy from Tehsil."],
    department: "State Revenue Department (Tehsildar / SDM / District Magistrate)",
    helpline: "State e-District Helpdesk",
    grievance_info: "Appeal to District Collector / Appellate Authority.",
    sample_type: "certificate_ews",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-10",
    translations: {
      hi: {
        name: "EWS प्रमाण पत्र (आर्थिक रूप से कमजोर वर्ग)",
        short_summary: "सामान्य वर्ग के लिए 10% आरक्षण हेतु आय एवं संपत्ति प्रमाण पत्र।",
        fees: "राज्य के अनुसार ₹0 से ₹50",
        processing_time: "15 से 21 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-birth-certificate",
    slug: "birth-certificate",
    name: "Birth Certificate (जन्म प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Official vital record registering a person's birth under the Registration of Births & Deaths Act.",
    what_is_it: "A Birth Certificate is the foundational legal document recording a child's date, time, place of birth, and parents' details, issued by Municipal Corporations or Gram Panchayats.",
    why_required: "Mandatory for school admission, Baal Aadhaar, passport, driving licence, age proof, and inheritance records.",
    eligibility: "Parents or guardians of a newborn child (hospital births are registered directly by hospitals; home births or delayed registrations via local Registrar).",
    required_documents: [
      "Hospital Discharge Summary / Birth Slip",
      "Parents' Aadhaar Cards & Marriage Certificate (if available)",
      "For delayed registration (>1 year): Affidavit, SDM order, and non-availability certificate"
    ],
    online_steps: [
      "Visit the Civil Registration System (CRS) portal crsorgi.gov.in (or state municipal portal like MCD, BMC, e-Nagarpalika).",
      "For hospital births, obtain the registration number from the hospital and download the QR-enabled Birth Certificate online."
    ],
    offline_steps: [
      "Visit your local Municipal Corporation / Nagar Palika / Gram Panchayat Registrar of Births & Deaths within 21 days of birth.",
      "Submit Form 1 with hospital discharge summary to receive the free certificate."
    ],
    official_website: "https://crsorgi.gov.in/",
    fees: "Within 21 days of birth: FREE (₹0) | 21–30 days: ₹2 late fee | >30 days to 1 year: ₹5 + permission | >1 year: ₹10 + SDM order",
    processing_time: "7 to 15 days (within 21-day window); 15–30 days for delayed SDM orders.",
    appointment_info: "No appointment required; handled by Municipal/Panchayat Registrar.",
    tracking_info: "Track on crsorgi.gov.in or your Municipal Corporation e-portal using Registration Number.",
    correction_steps: ["Apply to the local Registrar with hospital records & supporting affidavit under Section 15 of RBD Act."],
    renewal_steps: ["Valid for lifetime; no renewal required."],
    duplicate_steps: ["Download verified copy via DigiLocker / CRS portal or request duplicate certified copy from local Municipal/Panchayat office (~₹20)."],
    department: "Office of the Registrar General & Census Commissioner (CRS) / Municipal Body / Gram Panchayat",
    helpline: "CRS Helpline via local Municipal Office / crsorgi.gov.in",
    grievance_info: "Contact District Registrar (Chief Medical Officer / District Statistical Officer).",
    sample_type: "certificate_birth",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-05",
    translations: {
      hi: {
        name: "जन्म प्रमाण पत्र (Birth Certificate)",
        short_summary: "शिशु के जन्म की तिथि और स्थान का आधिकारिक कानूनी पंजीकरण।",
        fees: "21 दिनों के भीतर: निःशुल्क (₹0) | विलंब होने पर मामूली विलंब शुल्क",
        processing_time: "7 से 15 दिन।"
      }
    }
  },
  {
    id: "doc-death-certificate",
    slug: "death-certificate",
    name: "Death Certificate (मृत्यु प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Legal certificate registering the date, time, and cause of death for succession and claims.",
    what_is_it: "An official legal document issued by the Municipal Body or Gram Panchayat certifying the fact, date, and cause of a person's death.",
    why_required: "Essential for insurance claims, bank account settlement, pension transfer (family pension), property mutation, and legal heir certificate.",
    eligibility: "Immediate family members or relatives of the deceased.",
    required_documents: [
      "Medical Certificate of Cause of Death (Form 4/4A from hospital) or Cremation/Burial receipt",
      "Aadhaar Card of deceased and applicant",
      "Application Form 2"
    ],
    online_steps: [
      "Visit crsorgi.gov.in or your State Municipal / e-District portal.",
      "Submit Form 2 details (or download QR-verified certificate if registered by hospital)."
    ],
    offline_steps: [
      "Report the death within 21 days at the local Municipal Corporation / Gram Panchayat Registrar office with hospital/cremation proof."
    ],
    official_website: "https://crsorgi.gov.in/",
    fees: "Within 21 days: FREE (₹0) | Late registration: ₹2–₹10 + SDM order if >1 year",
    processing_time: "7 to 15 days.",
    appointment_info: "Walk-in at local Municipal / Panchayat Registrar office.",
    tracking_info: "Track via CRS portal or local Municipal website.",
    correction_steps: ["Submit written application with medical/hospital proof to the local Registrar."],
    renewal_steps: ["Permanent record; no renewal required."],
    duplicate_steps: ["Obtain certified extra copies from the Municipal Office or download via CRS/DigiLocker."],
    department: "Registrar of Births & Deaths (Municipal Corporation / Gram Panchayat)",
    helpline: "Local Municipal Helpline / State e-District Helpdesk",
    grievance_info: "Approach District Registrar of Births & Deaths.",
    sample_type: "certificate_death",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-01-28",
    translations: {
      hi: {
        name: "मृत्यु प्रमाण पत्र (Death Certificate)",
        short_summary: "बीमा क्लेम, पेंशन ट्रांसफर और संपत्ति नामांतरण के लिए आवश्यक कानूनी प्रमाण पत्र।",
        fees: "21 दिन के भीतर: निःशुल्क (₹0)",
        processing_time: "7 से 15 दिन।"
      }
    }
  },
  {
    id: "doc-marriage-certificate",
    slug: "marriage-certificate",
    name: "Marriage Certificate (विवाह पंजीकरण प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Legal registration of marriage under Hindu Marriage Act or Special Marriage Act.",
    what_is_it: "A legal certificate issued by the Sub-Registrar / Marriage Officer proving the lawful marriage between two individuals.",
    why_required: "Required for spouse passport, dependent visa, joint bank accounts, insurance nominee claims, and government spouse welfare benefits.",
    eligibility: "Lawfully married couples (Bride ≥ 18 years, Groom ≥ 21 years) residing in the jurisdiction.",
    required_documents: [
      "Aadhaar Card & Age Proof of both Bride and Groom",
      "Marriage Invitation Card & 2-3 Joint Wedding Photographs",
      "Affidavit confirming marital status & date/place of marriage",
      "2 or 3 Witnesses with their Aadhaar/PAN & presence at office"
    ],
    online_steps: [
      "Visit your State Marriage Registration / e-District / IGRS portal (e.g., igrsup.gov.in in UP, edistrict.delhigovt.nic.in in Delhi, saralharyana.gov.in).",
      "Fill Bride, Groom, and Witness details, upload joint photo & invitation card, pay fee, and book Sub-Registrar slot."
    ],
    offline_steps: [
      "Both spouses and 2–3 witnesses visit the SDM / Sub-Registrar / Municipal Marriage Officer on the scheduled date with original documents for biometric & witness sign-off."
    ],
    official_website: "https://services.india.gov.in/",
    fees: "₹100 to ₹500 (varies by state and whether registered within or after 1 year of marriage)",
    processing_time: "Same day to 15 days (30-day notice period applies under Special Marriage Act).",
    appointment_info: "Online slot booking available on most State IGRS / e-District portals.",
    tracking_info: "Track via State Registration / e-District portal using application number.",
    correction_steps: ["Submit rectification application with supporting affidavits before the Sub-Registrar."],
    renewal_steps: ["Valid for lifetime; no renewal required."],
    duplicate_steps: ["Apply for certified copy on State IGRS / e-District portal or Registrar's record room."],
    department: "Sub-Registrar / SDM / Municipal Marriage Registration Office",
    helpline: "State e-District / IGRS Helpline",
    grievance_info: "Appeal to District Registrar / District Magistrate.",
    sample_type: "certificate_marriage",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-01",
    translations: {
      hi: {
        name: "विवाह प्रमाण पत्र (Marriage Certificate)",
        short_summary: "पासपोर्ट, वीजा और पारिवारिक कानूनी अधिकारों के लिए विवाह पंजीकरण।",
        fees: "₹100 से ₹500 (राज्य के अनुसार)",
        processing_time: "1 से 15 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-character-certificate",
    slug: "character-certificate",
    name: "Character / Police Verification Certificate",
    category: "Certificates",
    short_summary: "Police Clearance / Character Verification Certificate for employment, tenders, and licensing.",
    what_is_it: "A certificate issued by the State Police Department (or Gazetted Officer) certifying that the applicant has no criminal record.",
    why_required: "Required for government/private jobs, security guard roles, school staff, govt contracts/tenders, and arms/trade licences.",
    eligibility: "Any Indian citizen residing in the respective police station jurisdiction.",
    required_documents: [
      "Aadhaar Card & Passport-size Photograph",
      "Address Proof (Electricity bill, Ration card, Rent agreement)",
      "Self-Declaration / Purpose letter from employer (if applicable)"
    ],
    online_steps: [
      "Visit your State Police Citizen Portal (CCTNS) such as citizenportal.uppolice.gov.in, citizen.mppolice.gov.in, cgpolice.gov.in, or delhipolice.gov.in.",
      "Select 'Character Certificate Request', pay nominal fee (~₹50–₹500), and submit."
    ],
    offline_steps: [
      "Visit your local Police Station / SP Office after online submission if physical document verification is requested."
    ],
    official_website: "https://digitalpolice.gov.in/",
    fees: "₹50 to ₹500 (varies by State Police Citizen Portal; e.g. ₹50 in UP, ₹100 in CG)",
    processing_time: "7 to 21 days following local police station report.",
    appointment_info: "No prior appointment needed; 100% online application with local station verification.",
    tracking_info: "Track on State Police Citizen Portal (CCTNS) using Request ID.",
    correction_steps: ["Submit representation at the District SP Office / Police Station with ID proof."],
    renewal_steps: ["Usually valid for 6 months to 1 year; apply fresh when required by employer."],
    duplicate_steps: ["Re-download signed PDF directly from your State Police Citizen Portal login."],
    department: "State Police Department (CCTNS Citizen Services)",
    helpline: "State Police Citizen Portal Helpdesk / 112",
    grievance_info: "Escalate to District Superintendent of Police (SP) office.",
    sample_type: "certificate_character",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-01-25",
    translations: {
      hi: {
        name: "चरित्र / पुलिस सत्यापन प्रमाण पत्र",
        short_summary: "नौकरी, ठेका और लाइसेंस के लिए पुलिस द्वारा जारी स्वच्छ रिकॉर्ड प्रमाण।",
        fees: "₹50 से ₹500 (राज्य पुलिस पोर्टल के अनुसार)",
        processing_time: "7 से 21 दिन।"
      }
    }
  },
  {
    id: "doc-disability-udid",
    slug: "disability-certificate-udid",
    name: "Disability Certificate & UDID Card",
    category: "Certificates",
    short_summary: "Unique Disability ID (UDID) card and medical certificate issued via Swavlamban portal.",
    what_is_it: "The Unique Disability ID (UDID) is a single national card and medical certificate issued to Persons with Disabilities (Divyangjan) certifying disability type and percentage (40%+ for major benefits).",
    why_required: "Mandatory for disability pensions, railway/bus travel concessions, assistive devices (ADIP scheme), reservations in jobs/education, and tax deductions.",
    eligibility: "Indian citizens with any of the 21 benchmark disabilities specified under the RPwD Act 2016.",
    required_documents: [
      "Aadhaar Card & Passport-size Photo",
      "Address Proof",
      "Existing Medical Reports / Previous Disability Certificate (if renewing)"
    ],
    online_steps: [
      "Visit swavlambancard.gov.in (Official UDID Portal).",
      "Click 'Apply for Disability Certificate & UDID Card', fill personal, disability, and income details.",
      "Upload photo, signature, and Aadhaar, and select your District Government Hospital for assessment."
    ],
    offline_steps: [
      "Appear before the District Medical Board at the designated Government Hospital on the notified camp/board date for disability evaluation.",
      "Once the Medical Board uploads the assessment, download the e-UDID card and receive the physical smart card by post."
    ],
    official_website: "https://www.swavlambancard.gov.in/",
    fees: "Completely FREE (₹0) — No fee charged by government.",
    processing_time: "15 to 45 days depending on Medical Board assessment schedule.",
    appointment_info: "Hospital assessment date is allotted by the Chief Medical Officer (CMO) after online registration.",
    tracking_info: "Track status at swavlambancard.gov.in/track-your-application using Enrolment Number.",
    tracking_url: "https://www.swavlambancard.gov.in/track-your-application",
    correction_steps: ["Log in to swavlambancard.gov.in and use 'Apply for Renewal / Update Personal Profile'."],
    renewal_steps: ["Temporary disability certificates must be renewed before expiry via Medical Board reassessment; permanent UDID cards do not expire."],
    duplicate_steps: ["Log in to Swavlamban portal to download e-UDID PDF or request lost card replacement."],
    department: "Department of Empowerment of Persons with Disabilities (DEPwD), Ministry of Social Justice",
    helpline: "DEPwD Helpline: 1800-572-6422 | Email: disability-udid@gov.in",
    grievance_info: "Contact District CMO Office or lodge grievance on swavlambancard.gov.in.",
    sample_type: "udid",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-15",
    translations: {
      hi: {
        name: "दिव्यांग प्रमाण पत्र एवं UDID कार्ड",
        short_summary: "दिव्यांगजनों के लिए राष्ट्रीय पहचान कार्ड एवं पेंशन/आरक्षण हेतु चिकित्सा प्रमाण पत्र।",
        fees: "बिल्कुल निःशुल्क (₹0)",
        processing_time: "मेडिकल बोर्ड जांच के बाद 15 से 45 दिन।"
      }
    }
  },

  // 3. FAMILY DOCUMENTS
  {
    id: "doc-ration-card",
    slug: "ration-card",
    name: "Ration Card (NFSA / State PDS)",
    category: "Family Documents",
    short_summary: "Official family food-security card providing subsidized grains under NFSA & State schemes.",
    what_is_it: "A Ration Card is an official state government document issued to households eligible for subsidized food grains under the National Food Security Act (NFSA) and Targeted Public Distribution System (TPDS).",
    why_required: "Used for monthly subsidized wheat, rice, pulses, and sugar from Fair Price Shops, plus crucial proof of family structure for Ayushman Bharat, Ujjwala, and state women welfare schemes.",
    eligibility: "Indian households residing in the state without an existing ration card (Antyodaya AAY, BPL/Priority Household, or APL categories based on state income criteria).",
    required_documents: [
      "Aadhaar Cards of all family members (head of family is normally senior female member)",
      "Passport-size photo of Head of Family",
      "Bank Passbook copy & Electricity bill / Residence proof",
      "Income Certificate & Surrender Certificate (if transferring from another state/card)"
    ],
    online_steps: [
      "Visit your State Food & Civil Supplies / e-District Portal (selected in State filter above) or check nfsa.gov.in.",
      "Apply for 'New Ration Card', enter family members' Aadhaar numbers for e-KYC, and upload proofs."
    ],
    offline_steps: [
      "Apply at your nearest Lok Seva Kendra / CSC / Gram Panchayat / Municipal Food Inspector office.",
      "Food Inspector verifies household eligibility before digital card issuance."
    ],
    official_website: "https://nfsa.gov.in/",
    fees: "₹0 to ₹50 (depending on state portal / CSC processing charge).",
    processing_time: "15 to 30 working days.",
    appointment_info: "Walk-in at local CSC / Food & Civil Supplies office or apply online.",
    tracking_info: "Check status on nfsa.gov.in or your State Food Portal (e.g., khadya.cg.nic.in, samagra.gov.in, fcs.up.gov.in).",
    tracking_url: "https://nfsa.gov.in/",
    correction_steps: ["Apply for 'Add / Remove Member' or 'Update Head of Family' on your State Food Portal with birth/marriage/death certificate."],
    renewal_steps: ["Periodic Aadhaar e-KYC at your Fair Price Shop (FPS) is mandatory to keep the ration card active."],
    duplicate_steps: ["Download digital Ration Card via 'Mera Ration' mobile app, DigiLocker, or State Food Portal."],
    department: "State Department of Food, Civil Supplies & Consumer Protection",
    helpline: "National One Nation One Ration Helpline: 1967 / 14445",
    grievance_info: "Call 1967 or submit grievance on State Food Department portal.",
    sample_type: "ration",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-19",
    translations: {
      hi: {
        name: "राशन कार्ड (NFSA / राज्य खाद्य विभाग)",
        short_summary: "सस्ते राशन, आयुष्मान कार्ड और सरकारी योजनाओं के लिए पारिवारिक पहचान पत्र।",
        fees: "₹0 से ₹50 (राज्य के अनुसार)",
        processing_time: "15 से 30 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-family-id",
    slug: "family-id-parivar-patra",
    name: "Family ID / Samagra ID / Parivar Pehchan Patra",
    category: "Family Documents",
    short_summary: "Unified state family database ID (e.g. Samagra ID in MP, PPP in Haryana, Family ID in UP).",
    what_is_it: "A unique household identifier implemented by states (like Samagra ID in MP, Parivar Pehchan Patra in Haryana, Jan Aadhar in Rajasthan, Family ID in UP) linking family members to all state welfare benefits.",
    why_required: "Mandatory in states like MP, Haryana, Rajasthan, and UP for school admissions, scholarships, pensions, and automatic eligibility verification.",
    eligibility: "All permanent and temporary resident families of the respective state.",
    required_documents: [
      "Aadhaar Cards of all family members",
      "Registered Mobile Number for OTP e-KYC",
      "Bank Account & Birth/Marriage proof for member addition"
    ],
    online_steps: [
      "Visit your State Family ID portal (e.g., samagra.gov.in for MP, meraparivar.haryana.gov.in for Haryana, familyid.up.gov.in for UP, janaadhaar.rajasthan.gov.in for RJ).",
      "Log in via Aadhaar OTP, verify all family members, and download the Family ID card."
    ],
    offline_steps: ["Visit Gram Panchayat, Municipal Ward Office, CSC, or Atal Seva Kendra for biometric/document verification."],
    official_website: "https://services.india.gov.in/",
    fees: "FREE (₹0) on official state portals.",
    processing_time: "Instant to 7 days after Aadhaar e-KYC & local body verification.",
    appointment_info: "No appointment required.",
    tracking_info: "Track on respective State Family ID portal.",
    correction_steps: ["Submit member update/e-KYC request online via State Family ID portal."],
    renewal_steps: ["No renewal required; keep Aadhaar e-KYC updated."],
    duplicate_steps: ["Print card directly from portal using Family ID or Aadhaar number."],
    department: "State Citizen Resource / IT / Social Justice Department",
    helpline: "State CM Helpline / Portal Helpdesk",
    grievance_info: "Raise grievance directly inside the State Family ID portal.",
    sample_type: "family_id",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-08",
    translations: {
      hi: {
        name: "परिवार आईडी / समग्र आईडी / जन आधार",
        short_summary: "मध्य प्रदेश (समग्र), हरियाणा (PPP), यूपी और राजस्थान के लिए पारिवारिक डेटाबेस आईडी।",
        fees: "निःशुल्क (₹0)",
        processing_time: "तुरंत से 7 दिन।"
      }
    }
  },
  {
    id: "doc-legal-heir",
    slug: "legal-heir-certificate",
    name: "Legal Heir Certificate (वारिसान / उत्तराधिकार प्रमाण पत्र)",
    category: "Family Documents",
    short_summary: "Official document identifying lawful family heirs after the demise of a family member.",
    what_is_it: "A Legal Heir (Varisan) Certificate issued by the Tehsildar/Taluk office identifies the surviving legal heirs (spouse, children, parents) of a deceased person for non-disputed administrative claims.",
    why_required: "Used for transferring family pension, claiming provident fund (EPF), gratuity, bank deposits (small amounts), and utility connections.",
    eligibility: "Spouse, children, or parents of a deceased resident.",
    required_documents: [
      "Death Certificate of the deceased",
      "Aadhaar Cards of all surviving legal heirs",
      "Ration Card / Family Register copy",
      "Self-undertaking / Affidavit listing all legal heirs"
    ],
    online_steps: ["Apply via your State e-District portal (e.g., TN e-Sevai, Kerala e-District, UP e-District, CG e-District) under Revenue Certificates."],
    offline_steps: ["Submit application at the Tehsildar / Taluk Office with Death Certificate and family IDs; Revenue Inspector conducts local inquiry."],
    official_website: "https://services.india.gov.in/",
    fees: "₹20 to ₹60 (state e-District fee; note: court-issued Succession Certificate for large disputed assets has court stamp fees).",
    processing_time: "15 to 30 working days.",
    appointment_info: "Walk-in at Tehsil / CSC or apply online on State e-District.",
    tracking_info: "Track via State e-District Application ID.",
    correction_steps: ["Apply to Tehsildar/SDM with documentary proof if a legal heir was omitted."],
    renewal_steps: ["Permanent document; no renewal needed."],
    duplicate_steps: ["Download from State e-District portal or request certified copy from Tehsil."],
    department: "State Revenue Department (Tehsildar / SDM)",
    helpline: "State e-District Helpdesk",
    grievance_info: "Appeal to Sub-Divisional Magistrate (SDM).",
    sample_type: "certificate_legal_heir",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-01-30",
    translations: {
      hi: {
        name: "वारिसान / विधिक उत्तराधिकारी प्रमाण पत्र",
        short_summary: "परिवार के मुखिया के निधन के बाद पेंशन, बैंक और संपत्ति दावों के लिए कानूनी वारिस प्रमाण।",
        fees: "₹20 से ₹60 (राज्य के अनुसार)",
        processing_time: "15 से 30 कार्य दिवस।"
      }
    }
  },

  // 4. LAND & PROPERTY
  {
    id: "doc-land-records",
    slug: "khasra-khatauni-b1-land-records",
    name: "Khasra, Khatauni, B-1 & 7/12 Land Records (Bhulekh)",
    category: "Land & Property",
    short_summary: "Official digital Record of Rights (RoR) showing agricultural/property ownership and land area.",
    what_is_it: "Khasra (plot number & crop details), Khatauni / B-1 (owner's Record of Rights), and 7/12 Extract (Satbara in Maharashtra/Gujarat) are official revenue records maintained by State Bhulekh departments.",
    why_required: "Mandatory for PM-KISAN, Kisan Credit Card (KCC), crop insurance, agricultural loans, land sale/purchase, and farmer subsidies.",
    eligibility: "Any landowner, farmer, or citizen checking public land records.",
    required_documents: [
      "District, Tehsil, Village name and Khasra / Survey / Khata number",
      "Aadhaar / Mobile OTP (for digitally signed certified copy)"
    ],
    online_steps: [
      "Visit your State Bhulekh Portal (e.g., bhulekh.cg.nic.in in CG, mpbhulekh.gov.in in MP, upbhulekh.gov.in in UP, bhulekh.mahabhumi.gov.in in MH, apnakhata.rajasthan.gov.in in RJ).",
      "Select District -> Tehsil -> Village -> Enter Khasra Number or Owner Name.",
      "View free copy instantly or pay nominal fee (₹15–₹30) to download digitally signed B-1 / Khatiyan / 7/12."
    ],
    offline_steps: ["Visit your local Patwari / Lekhpal or Lok Seva Kendra / Tehsil Record Room for stamped certified B-1/Khasra copies."],
    official_website: "https://dolr.gov.in/",
    fees: "View online: FREE | Digitally signed certified copy: ₹15 to ₹30 per page (varies by state)",
    processing_time: "Instant online download on State Bhulekh portals.",
    appointment_info: "No appointment needed; 24x7 online download.",
    tracking_info: "Instant download; mutation applications can be tracked on the State Revenue Court / Bhulekh portal.",
    correction_steps: ["File a 'Record Correction / Bandobast / Namantaran' application before the Tehsildar / Revenue Court with registered sale deed."],
    renewal_steps: ["Updated dynamically whenever land mutation or crop entry (Girdawari) occurs; download fresh copy before applying for loans."],
    duplicate_steps: ["Download fresh copy anytime from your State Bhulekh portal."],
    department: "State Revenue & Land Records Department (Bhulekh / DILRMP)",
    helpline: "State Revenue Helpline / Tehsil Office",
    grievance_info: "File revenue grievance on State CM Helpline or Tehsildar court.",
    sample_type: "land_record",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-20",
    translations: {
      hi: {
        name: "खसरा, खतौनी, B-1 एवं भूलेख अभिलेख",
        short_summary: "किसानों और जमीन मालिकों के लिए जमीन के मालिकाना हक और रकबे का आधिकारिक रिकॉर्ड।",
        fees: "ऑनलाइन देखना: निःशुल्क | डिजिटल हस्ताक्षरित नकल: ₹15–₹30",
        processing_time: "ऑनलाइन तुरंत डाउनलोड।"
      }
    }
  },
  {
    id: "doc-property-registry-mutation",
    slug: "property-registry-mutation",
    name: "Property Registry & Land Mutation (रजिस्ट्री एवं नामांतरण)",
    category: "Land & Property",
    short_summary: "Registration of Sale Deed at Sub-Registrar Office and updating ownership in Revenue/Municipal records.",
    what_is_it: "Property Registry is the legal execution of a Sale Deed under the Registration Act 1908, while Mutation (Namantaran / Dakhil-Kharij) updates the new owner's name in revenue/municipal tax records.",
    why_required: "Essential to establish legal ownership of land/house and prevent fraud, secure home loans, and pay property taxes.",
    eligibility: "Buyer and Seller of immovable property with valid identity and clear property title.",
    required_documents: [
      "Draft Sale Deed / Conveyance Deed",
      "Aadhaar & PAN Cards of Buyer, Seller, and 2 Witnesses",
      "Previous Title Deed / Mother Deed & Encumbrance Certificate",
      "Stamp Duty & Registration Fee e-Challan receipt"
    ],
    online_steps: [
      "Visit your State IGRS / e-Registration portal (e.g., sampada.mp.gov.in, epanjeeyan.cg.gov.in, igrsup.gov.in, igrmaharashtra.gov.in).",
      "Calculate property valuation & stamp duty, pay e-Stamp online, upload draft deed, and book Sub-Registrar appointment.",
      "After registry, most states auto-trigger Mutation (e-Namantaran) or allow filing on the State Revenue Portal."
    ],
    offline_steps: ["Buyer, Seller, and 2 Witnesses appear before the Sub-Registrar on the booked slot for biometric & photo capture."],
    official_website: "https://dolr.gov.in/",
    fees: "Stamp Duty (4% to 8% of property value, lower for women in many states) + Registration Fee (~1% to 2%); Mutation fee varies by state (₹100–₹1,000).",
    processing_time: "Registry: Same day at Sub-Registrar | Mutation: 15 to 45 days (if undisputed).",
    appointment_info: "Mandatory online slot booking on State IGRS / Sampada / e-Panjeeyan portal.",
    tracking_info: "Track Registry & Mutation status on State IGRS / Revenue Court portal.",
    correction_steps: ["Execute a Rectification Deed (Titimma) at the Sub-Registrar office if clerical errors exist in registered deed."],
    renewal_steps: ["Permanent legal ownership; no renewal required."],
    duplicate_steps: ["Apply for a Certified True Copy (Nakkal) of the registered deed at the Sub-Registrar office or State IGRS portal."],
    department: "State Department of Stamps & Registration (IGRS) and Revenue Dept",
    helpline: "State IGRS Helpline",
    grievance_info: "File appeal before District Registrar or Revenue Appellate Court.",
    sample_type: "property_registry",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-01",
    translations: {
      hi: {
        name: "संपत्ति रजिस्ट्री एवं नामांतरण (दाखिल-खारिज)",
        short_summary: "जमीन या मकान खरीदने पर कानूनी रजिस्ट्री और सरकारी रिकॉर्ड में नाम दर्ज कराने की प्रक्रिया।",
        fees: "राज्य के अनुसार स्टाम्प ड्यूटी (4%–8%) एवं पंजीकरण शुल्क।",
        processing_time: "रजिस्ट्री: उसी दिन | नामांतरण: 15 से 45 दिन।"
      }
    }
  },

  // 5. EDUCATION
  {
    id: "doc-marksheet-duplicate",
    slug: "marksheet-certificate-duplicate",
    name: "Board / University Marksheet & Duplicate Certificate",
    category: "Education",
    short_summary: "Official academic marksheet, passing certificate, and procedure for lost/damaged duplicate copies.",
    what_is_it: "Academic transcripts and passing certificates issued by Education Boards (CBSE, ICSE, State Boards) or Universities, plus DigiLocker NAD verified digital marksheets.",
    why_required: "Mandatory for college admissions, government jobs, scholarships, passport ECNR status, and age verification.",
    eligibility: "Students who have appeared in and passed/completed examinations from a recognized Board or University.",
    required_documents: [
      "Roll Number, Passing Year, and School/College Code",
      "Aadhaar Card & School ID",
      "For Duplicate: Lost FIR/NCR copy & Newspaper cutting / Affidavit (as per Board rules)"
    ],
    online_steps: [
      "For Digital Verified Marksheet: Log in to digilocker.gov.in -> Education -> Select CBSE / State Board -> Enter Roll No & Year to fetch instantly.",
      "For Duplicate Physical Marksheet: Visit CBSE DADS portal (cbseit.in/cbse/web/dads/home.aspx) or your State Board portal (e.g., mpbse.mponline.gov.in, cgbse.nic.in, upmsp.edu.in)."
    ],
    offline_steps: ["Submit duplicate marksheet form attested by School Principal at the Regional Board Office or University Exam Branch."],
    official_website: "https://www.digilocker.gov.in/",
    fees: "DigiLocker copy: FREE | Duplicate Board Marksheet: ₹250 to ₹1,000 depending on Board & years elapsed",
    processing_time: "DigiLocker: Instant | Physical Duplicate: 15 to 30 days.",
    appointment_info: "Online via Board portal or walk-in at Regional Board Office.",
    tracking_info: "Track on CBSE DADS / State Board portal using Application Reference Number.",
    correction_steps: ["Apply through your School Principal to the Regional Board Office with Admission Register, Birth Certificate, and Gazette notification (if required)."],
    renewal_steps: ["Permanent academic record; no renewal."],
    duplicate_steps: ["Fetch free verified copy on DigiLocker immediately, or apply for physical duplicate on CBSE DADS / State Board portal."],
    department: "CBSE / State Education Boards / UGC NAD-DigiLocker",
    helpline: "CBSE Helpline: 1800-11-8002 | DigiLocker Support: support.digilocker.gov.in",
    grievance_info: "Contact Regional Officer of the respective Education Board.",
    sample_type: "education_marksheet",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-05",
    translations: {
      hi: {
        name: "मार्कशीट / डिग्री एवं डुप्लीकेट प्रमाण पत्र",
        short_summary: "10वीं, 12वीं और कॉलेज की मूल या खोई हुई मार्कशीट प्राप्त करने की प्रक्रिया।",
        fees: "DigiLocker पर निःशुल्क | डुप्लीकेट कॉपी: ₹250 से ₹1,000 (बोर्ड के अनुसार)",
        processing_time: "DigiLocker: तुरंत | फिजिकल कॉपी: 15 से 30 दिन।"
      }
    }
  },
  {
    id: "doc-tc-migration-bonafide",
    slug: "tc-migration-bonafide-certificate",
    name: "Transfer (TC), Migration & Bonafide Certificate",
    category: "Education",
    short_summary: "School/College leaving certificates, inter-board Migration, and Bonafide student proof.",
    what_is_it: "Transfer Certificate (TC) confirms school/college leaving; Migration Certificate allows changing Education Boards/Universities; Bonafide Certificate proves current active enrollment for scholarships/bus passes.",
    why_required: "Essential for shifting schools/universities, applying on National Scholarship Portal (NSP), educational loans, and student concessions.",
    eligibility: "Current or former enrolled students of a recognized school, college, or university.",
    required_documents: [
      "Student ID / Fee Receipt & Previous Marksheet",
      "No-Dues Clearance from Library/Lab/Hostel",
      "Written application signed by Student / Parent"
    ],
    online_steps: [
      "For CBSE/State Board Migration: Check DigiLocker NAD or respective Board student portal (e.g., cbseit.in/cbse/web/dads/).",
      "For Bonafide: Many colleges and scholarship portals provide downloadable Bonafide formats to be signed by the Principal/Dean."
    ],
    offline_steps: ["Submit written application with No-Dues slip at your School/College Administrative Office."],
    official_website: "https://scholarships.gov.in/",
    fees: "Bonafide: Usually FREE (₹0) | Migration via Board: ₹250–₹500",
    processing_time: "2 to 7 working days.",
    appointment_info: "Apply directly at your School/College office.",
    tracking_info: "Check with institution office or Board portal for online Migration.",
    correction_steps: ["Request re-issuance from School/College with Admission Register verification."],
    renewal_steps: ["Bonafide is valid for one academic year; TC/Migration are one-time issue."],
    duplicate_steps: ["Submit Lost Affidavit/FIR to School/College or Board office for duplicate TC/Migration."],
    department: "Respective School / University / Education Board",
    helpline: "Institution Admin Office / State Higher Education Helpline",
    grievance_info: "Escalate to District Education Officer (DEO) for school TC delays.",
    sample_type: "education_bonafide",
    is_state_dependent: false,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-01-25",
    translations: {
      hi: {
        name: "टीसी (TC), माइग्रेशन एवं बोनाफाइड प्रमाण पत्र",
        short_summary: "स्कूल/कॉलेज बदलने, छात्रवृत्ति और शिक्षा ऋण के लिए आवश्यक शैक्षणिक प्रमाण पत्र।",
        fees: "बोनाफाइड: निःशुल्क | बोर्ड माइग्रेशन: ₹250–₹500",
        processing_time: "2 से 7 कार्य दिवस।"
      }
    }
  },

  // 6. EMPLOYMENT
  {
    id: "doc-eshram-card",
    slug: "eshram-card",
    name: "e-Shram Card (NDUW Unorganised Worker ID)",
    category: "Employment",
    short_summary: "National Database of Unorganised Workers (UAN) card providing social security & accident cover.",
    what_is_it: "The e-Shram Card is a 12-digit Universal Account Number (UAN) card issued by the Ministry of Labour & Employment to unorganised sector workers across India.",
    why_required: "Links workers to ₹2 Lakh accidental insurance under PMSBY, facilitates disaster/pandemic cash relief, skill training, and pension linkage.",
    eligibility: "Unorganised sector workers (agricultural labourers, construction workers, street vendors, domestic workers, drivers, gig workers) aged 16 to 59 years who are NOT EPFO/ESIC members or income tax payers.",
    required_documents: [
      "Aadhaar Card (with Aadhaar-linked mobile number for self-registration, or biometric at CSC)",
      "Active Bank Account Number & IFSC Code",
      "Occupation/Skill details & Nominee details"
    ],
    online_steps: [
      "Visit register.eshram.gov.in (Official e-Shram Self Registration Portal).",
      "Enter Aadhaar-linked mobile number & OTP.",
      "Enter Aadhaar number, verify personal/bank/occupation details, and download your e-Shram UAN card immediately."
    ],
    offline_steps: ["Visit your nearest Common Service Centre (CSC) or State Seva Kendra for biometric e-Shram registration."],
    official_website: "https://eshram.gov.in/",
    fees: "Self-Registration & Download: FREE (₹0) | CSC Registration: ₹20 (govt-fixed nominal charge)",
    processing_time: "Instant generation and PDF download.",
    appointment_info: "No appointment required; 24x7 online or walk-in at CSC.",
    tracking_info: "Log in anytime on register.eshram.gov.in using UAN/Aadhaar to check & update profile.",
    correction_steps: ["Log in to register.eshram.gov.in -> 'Already Registered? Update' to modify bank account, address, or occupation."],
    renewal_steps: ["Valid until age 60; update bank/skill details whenever changed."],
    duplicate_steps: ["Download UAN card PDF again free from register.eshram.gov.in anytime."],
    department: "Ministry of Labour & Employment, Government of India",
    helpline: "National e-Shram Toll-Free Helpline: 14434",
    grievance_info: "Call 14434 or submit grievance at gms.eshram.gov.in.",
    sample_type: "eshram",
    video_tutorial_url: "https://eshram.gov.in/",
    office_finder_url: "https://findmycsc.nic.in/",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-18",
    translations: {
      hi: {
        name: "ई-श्रम कार्ड (e-Shram Card)",
        short_summary: "असंगठित क्षेत्र के श्रमिकों के लिए 12 अंकों का UAN कार्ड और ₹2 लाख दुर्घटना बीमा लाभ।",
        fees: "ऑनलाइन स्व-पंजीकरण: निःशुल्क (₹0) | CSC पर: ₹20",
        processing_time: "तुरंत ऑनलाइन कार्ड डाउनलोड।"
      }
    }
  },
  {
    id: "doc-labour-card",
    slug: "labour-card-bocw",
    name: "Labour Card / Shramik Panjiyan (BOCW)",
    category: "Employment",
    short_summary: "State Building & Other Construction Workers (BOCW) Card for maternity, tool, and scholarship aid.",
    what_is_it: "A State Labour Department registration card for construction & unorganised workers providing state welfare benefits such as maternity aid, child education scholarships, toolkits, and medical/marriage grants.",
    why_required: "Essential to receive state BOCW Board welfare grants, housing assistance, and worker pension benefits.",
    eligibility: "Workers aged 18 to 60 years engaged in building/construction work (mason, carpenter, painter, electrician, plumber, labourer) for at least 90 days in the past 12 months.",
    required_documents: [
      "Aadhaar Card & Bank Passbook",
      "90-Day Work Experience Certificate (from Contractor, Employer, Sarpanch, or Labour Inspector)",
      "Passport-size Photo & Family details"
    ],
    online_steps: [
      "Visit your State Labour / BOCW Portal (e.g., shramevjayate.cg.gov.in in CG, labour.mp.gov.in in MP, uplmis.in in UP, mahabocw.in in MH).",
      "Apply for 'New Construction Worker Registration', upload 90-day work certificate & bank passbook."
    ],
    offline_steps: ["Apply via local Labour Office or CSC / Choice Centre."],
    official_website: "https://labour.gov.in/",
    fees: "₹10 to ₹50 annual/registration fee (varies by State BOCW Board).",
    processing_time: "15 to 30 days after Labour Inspector verification.",
    appointment_info: "Walk-in at State Labour Office / CSC.",
    tracking_info: "Track on respective State Labour / BOCW portal.",
    correction_steps: ["Update family or bank details online via State BOCW worker login or CSC."],
    renewal_steps: ["Annual or 3-yearly renewal subscription (nominal ~₹20–₹50/year) required on State BOCW portal."],
    duplicate_steps: ["Download digital Shramik Card directly from State Labour portal."],
    department: "State Labour Department / Building & Other Construction Workers Welfare Board",
    helpline: "State Labour Helpline (e.g. CG: 0771-2443809 / State Helpdesk)",
    grievance_info: "Contact District Assistant Labour Commissioner.",
    sample_type: "labour",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-11",
    translations: {
      hi: {
        name: "श्रमिक / लेबर कार्ड (BOCW पंजीयन)",
        short_summary: "निर्माण मजदूरों को टूलकिट, छात्रवृत्ति, प्रसूति व विवाह सहायता के लिए राज्य श्रमिक कार्ड।",
        fees: "₹10 से ₹50 (राज्य श्रम मंडल के अनुसार)",
        processing_time: "15 से 30 दिन।"
      }
    }
  },
  {
    id: "doc-employment-registration",
    slug: "employment-exchange-ncs",
    name: "Employment Exchange Registration (NCS / Rozgar Panjiyan)",
    category: "Employment",
    short_summary: "National Career Service & State Employment Exchange registration for job seekers.",
    what_is_it: "An official job-seeker registration issued by the Ministry of Labour's National Career Service (NCS) and State Employment Exchanges.",
    why_required: "Often required for state government recruitment applications, skill training programs, and state unemployment allowance schemes.",
    eligibility: "Unemployed or job-seeking Indian citizens aged 14+ with educational or skill qualifications.",
    required_documents: ["Aadhaar Card / PAN", "Educational Marksheets", "Active Mobile Number & Email"],
    online_steps: [
      "Visit ncs.gov.in (National Career Service) or your State Rozgar Portal (e.g., mprojgar.gov.in, erojgar.cg.gov.in, sewayojan.up.nic.in).",
      "Register as 'Jobseeker', enter qualifications & skills, and download your Registration Card (X-10)."
    ],
    offline_steps: ["Visit the District Employment Exchange office with educational certificates."],
    official_website: "https://www.ncs.gov.in/",
    fees: "Completely FREE (₹0).",
    processing_time: "Instant online registration.",
    appointment_info: "No appointment required.",
    tracking_info: "Log in to ncs.gov.in or State Rozgar Portal to view active status.",
    correction_steps: ["Edit profile anytime on ncs.gov.in to add new degrees or skills."],
    renewal_steps: ["State employment cards usually require renewal every 3 years online to stay active."],
    duplicate_steps: ["Log in and reprint your NCS / Rozgar Card anytime."],
    department: "Directorate General of Employment (NCS) & State Employment Exchanges",
    helpline: "NCS Toll-Free: 1514",
    grievance_info: "Call 1514 or contact District Employment Officer.",
    sample_type: "employment_card",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-01-20",
    translations: {
      hi: {
        name: "रोजगार पंजीयन (NCS / Employment Registration)",
        short_summary: "सरकारी नौकरियों, कौशल प्रशिक्षण और बेरोजगारी भत्ते के लिए आवश्यक रोजगार कार्ड।",
        fees: "निःशुल्क (₹0)",
        processing_time: "तुरंत ऑनलाइन पंजीयन।"
      }
    }
  },

  // 7. BANKING & FINANCE
  {
    id: "doc-bank-passbook-jan-dhan",
    slug: "bank-account-passbook",
    name: "Zero-Balance Bank Account & Passbook (PMJDY)",
    category: "Banking & Finance",
    short_summary: "Pradhan Mantri Jan Dhan Yojana zero-balance bank account with RuPay card & DBT readiness.",
    what_is_it: "A basic savings bank account opened under PMJDY or regular banking norms with an official Passbook, RuPay debit card, and Aadhaar-DBT seeding.",
    why_required: "Mandatory to receive Direct Benefit Transfers (PM-KISAN, scholarships, pensions, LPG subsidies) safely into your account.",
    eligibility: "Any Indian resident aged 10 years and above (minors aged 10+ can operate independently; below 10 with guardian).",
    required_documents: ["Aadhaar Card", "PAN Card / Form 60", "2 Passport-size Photographs"],
    online_steps: ["Major public & private banks offer Video KYC account opening on their official websites/apps; ensure NPCI/Aadhaar DBT seeding is enabled."],
    offline_steps: ["Visit any Bank branch or Bank Mitra (BC Sakhi / CSP) with Aadhaar & photos, fill the PMJDY form, and collect your Passbook."],
    official_website: "https://pmjdy.gov.in/",
    fees: "FREE (₹0) — Zero minimum balance required for PMJDY accounts.",
    processing_time: "Same day to 3 working days.",
    appointment_info: "Walk-in at bank branch or Bank Mitra CSP.",
    tracking_info: "Check Aadhaar-Bank DBT seeding status at myaadhaar.uidai.gov.in -> Bank Seeding Status.",
    correction_steps: ["Submit KYC Update Form with updated Aadhaar/PAN at your home bank branch."],
    renewal_steps: ["Periodic Re-KYC every 2–10 years as per RBI risk category."],
    duplicate_steps: ["Request duplicate passbook at your bank branch (nominal ₹50–₹100 fee depending on bank)."],
    department: "Department of Financial Services, Ministry of Finance & Scheduled Banks",
    helpline: "PMJDY National Toll-Free: 1800-11-0001 / 1800-180-1111",
    grievance_info: "Lodge complaints on RBI CMS portal (cms.rbi.org.in).",
    sample_type: "bank_passbook",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-02",
    translations: {
      hi: {
        name: "जन धन बैंक खाता एवं पासबुक (DBT लिंक्ड)",
        short_summary: "सरकारी योजनाओं का पैसा पाने के लिए जीरो-बैलेंस बैंक खाता और आधार DBT सीडिंग।",
        fees: "निःशुल्क (₹0 न्यूनतम बैलेंस)",
        processing_time: "1 से 3 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-jeevan-pramaan",
    slug: "jeevan-pramaan-life-certificate",
    name: "Jeevan Pramaan (Digital Life Certificate)",
    category: "Banking & Finance",
    short_summary: "Biometric/Face-auth annual Digital Life Certificate for Central & State pensioners.",
    what_is_it: "Jeevan Pramaan is an Aadhaar-based biometric Digital Life Certificate (DLC) for retired government employees and EPFO/state pensioners to prove they are alive without visiting the bank.",
    why_required: "Mandatory to submit once every year (typically in November) to continue receiving uninterrupted monthly pension.",
    eligibility: "Central Government, State Government, PSU, Defence, and EPFO pensioners.",
    required_documents: ["Aadhaar Number & Registered Mobile", "Pension Payment Order (PPO) Number", "Bank Account & Pension Disbursing Authority details"],
    online_steps: [
      "Install 'AadhaarFaceRD' and 'Jeevan Pramaan Face App' from Google Play Store / jeevanpramaan.gov.in.",
      "Complete Face Authentication using phone camera, enter PPO & bank details, and generate your Pramaan ID immediately."
    ],
    offline_steps: ["Visit nearest Bank, CSC, India Post Payments Bank (IPPB doorstep service ~₹70), or Pension office with Aadhaar & PPO."],
    official_website: "https://jeevanpramaan.gov.in/",
    fees: "Self Face-Auth App: FREE (₹0) | Doorstep IPPB / CSC: ₹30 to ₹70",
    processing_time: "Instant digital generation & auto-transmission to Pension Disbursing Agency.",
    appointment_info: "IPPB doorstep service can be booked via Postinfo app.",
    tracking_info: "Download certificate via Pramaan ID at jeevanpramaan.gov.in/ppouser/login.",
    correction_steps: ["Re-generate with correct PPO/Sanctioning Authority details immediately."],
    renewal_steps: ["Must be submitted annually (every November; 80+ super seniors can submit from October 1)."],
    duplicate_steps: ["Re-download PDF anytime from jeevanpramaan.gov.in using Pramaan ID."],
    department: "Department of Pension & Pensioners' Welfare (DoPPW) / NIC",
    helpline: "Email: jeevanpramaan@gov.in",
    grievance_info: "Lodge pension grievances on pgportal.gov.in (CPENGRAMS).",
    sample_type: "jeevan_pramaan",
    is_state_dependent: false,
    is_popular: false,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-14",
    translations: {
      hi: {
        name: "जीवन प्रमाण (डिजिटल लाइफ सर्टिफिकेट)",
        short_summary: "पेंशनधारियों के लिए हर साल जमा होने वाला आधार-आधारित जीवित प्रमाण पत्र।",
        fees: "फेस ऐप द्वारा: निःशुल्क (₹0) | CSC/डाकघर डोरस्टेप: ₹30–₹70",
        processing_time: "तुरंत डिजिटल प्रमाण पत्र प्राप्त।"
      }
    }
  },

  // 8. HEALTH
  {
    id: "doc-ayushman-card",
    slug: "ayushman-bharat-card",
    name: "Ayushman Bharat Card (PM-JAY Golden Card)",
    category: "Health",
    short_summary: "₹5 Lakh annual cashless hospital treatment card under Ayushman Bharat PM-JAY.",
    what_is_it: "The Ayushman Card (e-KYC verified Golden Card) entitles eligible families to ₹5,00,000 per family per year of cashless secondary & tertiary hospitalization across empaneled public and private hospitals.",
    why_required: "Required at empaneled hospital Ayushman Mitra counters to avail free cashless surgeries, ICU, diagnostics, and medicines.",
    eligibility: "SECC-2011 listed families, Antyodaya/Priority Ration Card holders (as per state extension), Senior Citizens aged 70+ (under Vaya Vandana extension regardless of income!), and registered BOCW/ASHA/Anganwadi workers.",
    required_documents: ["Aadhaar Card (for e-KYC)", "Ration Card / Family ID (for family verification)"],
    online_steps: [
      "Visit beneficiary.nha.gov.in or install the 'Ayushman App'.",
      "Log in as 'Beneficiary' with mobile OTP, search by State, District, and Aadhaar/Ration Card/Family ID.",
      "Complete Aadhaar OTP or Face Authentication e-KYC and download your Ayushman Card immediately."
    ],
    offline_steps: ["Visit nearest CSC, Ration Shop, or empaneled hospital Ayushman Mitra desk with Aadhaar & Ration Card."],
    official_website: "https://beneficiary.nha.gov.in/",
    fees: "Completely FREE (₹0) on official portal & Ayushman App (nominal ₹30 at CSC).",
    processing_time: "Instant to 48 hours after e-KYC approval.",
    appointment_info: "No appointment needed.",
    tracking_info: "Check card approval & download status on beneficiary.nha.gov.in.",
    tracking_url: "https://beneficiary.nha.gov.in/",
    correction_steps: ["Use 'Redo e-KYC' or 'Add Family Member' option on beneficiary.nha.gov.in."],
    renewal_steps: ["Valid continuously once issued; no annual renewal required."],
    duplicate_steps: ["Download PDF anytime free on beneficiary.nha.gov.in or Ayushman App."],
    department: "National Health Authority (NHA), Ministry of Health & Family Welfare",
    helpline: "24x7 Toll-Free Helpline: 14555",
    grievance_info: "Call 14555 or file grievance on cgrms.pmjay.gov.in.",
    sample_type: "ayushman",
    video_tutorial_url: "https://www.youtube.com/@AyushmanNHA",
    office_finder_url: "https://hospitals.pmjay.gov.in/",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-22",
    translations: {
      hi: {
        name: "आयुष्मान भारत कार्ड (PM-JAY)",
        short_summary: "₹5 लाख तक का सालाना मुफ्त और कैशलेस इलाज पाने वाला स्वास्थ्य कार्ड (70+ वरिष्ठ नागरिकों सहित)।",
        fees: "ऑनलाइन व ऐप द्वारा: निःशुल्क (₹0)",
        processing_time: "e-KYC के बाद तुरंत से 48 घंटे में डाउनलोड।"
      }
    }
  },
  {
    id: "doc-abha-health-id",
    slug: "abha-health-id",
    name: "ABHA Health ID (Ayushman Bharat Health Account)",
    category: "Health",
    short_summary: "14-digit digital health ID to store & share prescriptions, lab reports, and hospital OPD tokens.",
    what_is_it: "ABHA (Ayushman Bharat Health Account) is a 14-digit digital health identifier under ABDM allowing citizens to digitally store medical records and skip long OPD queues via Scan & Share.",
    why_required: "Enables paperless storage of lab reports, prescriptions, vaccination records, and fast QR-based OPD registration at AIIMS and government hospitals.",
    eligibility: "All Indian residents.",
    required_documents: ["Aadhaar Card (with linked mobile) OR Driving Licence"],
    online_steps: [
      "Visit abha.abdm.gov.in or download the 'ABHA' app.",
      "Click 'Create ABHA Number', choose Aadhaar, verify OTP, choose your ABHA address (e.g. name@abdm), and download instantly."
    ],
    offline_steps: ["Can be generated at government hospital OPD registration counters."],
    official_website: "https://abha.abdm.gov.in/",
    fees: "Completely FREE (₹0).",
    processing_time: "Instant (takes under 2 minutes).",
    appointment_info: "Not required.",
    tracking_info: "Log in anytime to abha.abdm.gov.in.",
    correction_steps: ["Update profile photo, mobile, or email inside ABHA portal."],
    renewal_steps: ["Permanent digital health ID; no renewal required."],
    duplicate_steps: ["Log in with mobile/Aadhaar on abha.abdm.gov.in and download anytime."],
    department: "National Health Authority (ABDM), Ministry of Health",
    helpline: "Toll-Free: 1800-11-4477 / 14477",
    grievance_info: "Call 1800-11-4477 or email abdm@nha.gov.in.",
    sample_type: "abha",
    is_state_dependent: false,
    is_popular: false,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-12",
    translations: {
      hi: {
        name: "आभा हेल्थ आईडी (ABHA Health Card)",
        short_summary: "अस्पतालों में बिना लंबी लाइन के OPD पर्ची व मेडिकल रिपोर्ट सुरक्षित रखने की डिजिटल हेल्थ आईडी।",
        fees: "निःशुल्क (₹0)",
        processing_time: "तुरंत (2 मिनट में)।"
      }
    }
  },

  // 9. LEGAL
  {
    id: "doc-affidavit-poa",
    slug: "affidavit-power-of-attorney",
    name: "Legal Affidavit & Power of Attorney (शपथ पत्र / मुख्तारनामा)",
    category: "Legal",
    short_summary: "Sworn legal declaration (Affidavit) on Non-Judicial Stamp Paper & Power of Attorney registration.",
    what_is_it: "An Affidavit is a written sworn statement attested by a Notary Public or Executive Magistrate; a Power of Attorney (PoA) authorizes another person to act on your behalf for property or legal matters.",
    why_required: "Required for name change, gap year in education, delayed birth/caste certificate, address declarations, and authorizing property/banking transactions.",
    eligibility: "Any adult citizen (18+ years) of sound mind.",
    required_documents: [
      "Aadhaar Card & PAN Card of the deponent/executant",
      "Non-Judicial e-Stamp Paper (typically ₹10, ₹50, or ₹100 for Affidavits; higher for PoA)",
      "Supporting facts/documents for the declaration"
    ],
    online_steps: [
      "Purchase e-Stamp Paper online via Stock Holding Corporation (shcilestamp.com) or your State IGRS portal.",
      "Draft the Affidavit/PoA text clearly and print it on the e-Stamp paper."
    ],
    offline_steps: [
      "Visit your local Tehsil / District Court / Sub-Registrar complex.",
      "Buy e-Stamp paper, get the document notarized by a registered Notary Public (for Affidavits) or registered before the Sub-Registrar (mandatory for immovable property PoA)."
    ],
    official_website: "https://www.shcilestamp.com/",
    fees: "Stamp duty: ₹10–₹100 (Affidavit) + Notary fee (~₹100–₹300) | Registered PoA: State stamp duty + registration fee",
    processing_time: "Same day (1 to 3 hours at Court/Tehsil).",
    appointment_info: "Walk-in for Notary Affidavits; online Sub-Registrar slot required for Registered Power of Attorney.",
    tracking_info: "Verify e-Stamp authenticity at shcilestamp.com using Certificate Number.",
    correction_steps: ["Execute a fresh Affidavit or Cancellation/Amendment Deed at Sub-Registrar."],
    renewal_steps: ["Affidavits are event-specific; PoA remains valid until revoked or purpose completed."],
    duplicate_steps: ["Obtain certified copy from Sub-Registrar for Registered PoA; Affidavits must be re-executed."],
    department: "State Stamp & Registration Dept / District Courts / Notary Public",
    helpline: "SHCIL e-Stamp Support: 022-61778500",
    grievance_info: "Contact District Registrar / Bar Association for Notary issues.",
    sample_type: "legal_affidavit",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-01-22",
    translations: {
      hi: {
        name: "शपथ पत्र (Affidavit) एवं मुख्तारनामा (Power of Attorney)",
        short_summary: "गैप सर्टिफिकेट, नाम सुधार, या कानूनी कार्य हेतु स्टाम्प पेपर पर नोटरी/रजिस्टर्ड दस्तावेज़।",
        fees: "शपथ पत्र: ₹10–₹100 स्टाम्प + नोटरी शुल्क",
        processing_time: "उसी दिन (1–3 घंटे)।"
      }
    }
  },

  // 10. VEHICLE
  {
    id: "doc-vehicle-rc",
    slug: "vehicle-rc-parivahan",
    name: "Vehicle RC (Registration Certificate - Vahan)",
    category: "Vehicle",
    short_summary: "Official vehicle ownership smart card & digital RC via Vahan Parivahan & mParivahan.",
    what_is_it: "A Registration Certificate (RC) is an official document issued by the RTO proving that a motor vehicle is registered with the government and displaying chassis, engine, and owner details.",
    why_required: "Mandatory to drive on public roads, renew insurance, sell/transfer a vehicle, and obtain PUC certificates.",
    eligibility: "Vehicle owners (new vehicles are typically registered by dealers via Vahan 4.0; ownership transfer/hypothecation by buyer/seller).",
    required_documents: [
      "Form 20/21/22 (New) or Form 29 & 30 (Ownership Transfer)",
      "Valid Vehicle Insurance & PUC Certificate",
      "Aadhaar Card, PAN Card, and Address Proof",
      "Chassis & Engine Pencil Print (for transfer/inspection)"
    ],
    online_steps: [
      "Visit vahan.parivahan.gov.in -> Vehicle Related Services -> Select State & RTO.",
      "Enter Registration & Chassis number to apply for Transfer of Ownership, Address Change, Hypothecation Termination, or Duplicate RC.",
      "Pay road tax/service fees online and upload signed Forms."
    ],
    offline_steps: ["Visit the local RTO with original RC, insurance, PUC, and physical forms for inspection/submission."],
    official_website: "https://parivahan.gov.in/",
    fees: "Transfer/Duplicate RC fee: ~₹300–₹800 (varies by vehicle class & state); New RC depends on state Road Tax.",
    processing_time: "7 to 21 days after RTO verification (Digital RC valid immediately in mParivahan / DigiLocker).",
    appointment_info: "RTO verification slots available on vahan.parivahan.gov.in where required.",
    tracking_info: "Track at vahan.parivahan.gov.in -> Status -> Know Your Application Status.",
    correction_steps: ["Apply for RC Particulars Modification / Address Change on Vahan Parivahan."],
    renewal_steps: ["Private vehicle RC is valid for 15 years; renew for 5-year blocks (Form 25) with fitness test at RTO."],
    duplicate_steps: ["File lost Police NCR/FIR, apply for 'Duplicate RC' (Form 26) on vahan.parivahan.gov.in, or download e-RC on mParivahan."],
    department: "Ministry of Road Transport & Highways (MoRTH) / State RTO",
    helpline: "Vahan Helpdesk: 0120-2459168 | Email: helpdesk-vahan@gov.in",
    grievance_info: "Raise grievance on parivahan.gov.in or contact District RTO.",
    sample_type: "vehicle_rc",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-09",
    translations: {
      hi: {
        name: "वाहन आरसी (Vehicle RC - Vahan)",
        short_summary: "गाड़ी के मालिकाना हक का आधिकारिक स्मार्ट कार्ड और नाम ट्रांसफर की प्रक्रिया।",
        fees: "नाम ट्रांसफर/डुप्लीकेट RC: ~₹300–₹800 (राज्य के अनुसार)",
        processing_time: "7 से 21 दिन (mParivahan में डिजिटल RC मान्य)।"
      }
    }
  },

  // 11. BUSINESS
  {
    id: "doc-udyam-msme",
    slug: "udyam-msme-registration",
    name: "Udyam Registration (MSME Certificate)",
    category: "Business",
    short_summary: "Free paperless Micro, Small & Medium Enterprise registration for MUDRA/PMEGP loans & subsidies.",
    what_is_it: "Udyam Registration is the official Government of India MSME registration generating a permanent Udyam Registration Number and QR-coded E-Certificate.",
    why_required: "Essential to qualify for collateral-free Mudra/CGTMSE loans, PMEGP subsidies, priority sector lending, lower bank interest rates, and government tender preferences.",
    eligibility: "Any manufacturing or service enterprise (Proprietorship, Partnership, LLP, Pvt Ltd, SHG) meeting MSME investment & turnover limits.",
    required_documents: [
      "Aadhaar Card of Proprietor / Managing Partner / Director (linked with mobile)",
      "PAN Card & GSTIN (if GST-registered)",
      "Bank Account Number & IFSC, Business Address, and NIC Activity Code"
    ],
    online_steps: [
      "Visit ONLY the official government portal udyamregistration.gov.in (beware of paid third-party clones!).",
      "Click 'For New Entrepreneurs who are not Registered yet as MSME'.",
      "Validate Aadhaar via OTP, validate PAN, fill enterprise & bank details, and download your Udyam Certificate instantly."
    ],
    offline_steps: ["District Industries Centre (DIC) officials assist entrepreneurs free of cost with Udyam registration."],
    official_website: "https://udyamregistration.gov.in/",
    fees: "100% FREE (₹0) — Government of India charges zero fee for Udyam Registration.",
    processing_time: "Instant online certificate generation (or 1–2 days for PAN/ITR sync).",
    appointment_info: "No appointment required; 24x7 online.",
    tracking_info: "Verify or print certificate anytime at udyamregistration.gov.in -> Print/Verify.",
    correction_steps: ["Log in via 'Update/Cancel Udyam Registration' using OTP to edit plant address, NIC codes, or turnover."],
    renewal_steps: ["Permanent registration; no renewal required."],
    duplicate_steps: ["Re-download PDF anytime free from udyamregistration.gov.in."],
    department: "Ministry of Micro, Small and Medium Enterprises (MSME)",
    helpline: "MSME Champions Portal: champions.gov.in",
    grievance_info: "Submit grievances on champions.gov.in or contact local DIC office.",
    sample_type: "udyam",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-20",
    translations: {
      hi: {
        name: "उद्यम रजिस्ट्रेशन (MSME प्रमाण पत्र)",
        short_summary: "छोटे और मध्यम व्यवसायों के लिए लोन और सरकारी सब्सिडी पाने हेतु निःशुल्क MSME सर्टिफिकेट।",
        fees: "100% निःशुल्क (₹0 — केवल udyamregistration.gov.in का उपयोग करें)",
        processing_time: "तुरंत ऑनलाइन जारी।"
      }
    }
  },
  {
    id: "doc-gst-registration",
    slug: "gst-registration",
    name: "GST Registration (GSTIN Certificate)",
    category: "Business",
    short_summary: "15-digit Goods & Services Tax identification number for businesses & e-commerce sellers.",
    what_is_it: "GSTIN is a mandatory 15-digit tax registration under India's Goods and Services Tax law for businesses crossing turnover thresholds or selling interstate/online.",
    why_required: "Legally required for businesses with turnover > ₹40 Lakhs (Goods) / ₹20 Lakhs (Services), interstate supply, or selling on Amazon/Flipkart/GeM.",
    eligibility: "Businesses, traders, manufacturers, freelancers/service providers, and e-commerce sellers.",
    required_documents: [
      "PAN Card & Aadhaar Card of Proprietor/Directors",
      "Business Place Proof (Electricity Bill + Rent Agreement / NOC / Property Tax receipt)",
      "Bank Account Proof (Cancelled Cheque / First page of Passbook)"
    ],
    online_steps: [
      "Visit gst.gov.in -> Services -> Registration -> New Registration (Form GST REG-01).",
      "Generate TRN using PAN, Email & Mobile OTP, fill Part B with business & place proofs, complete Aadhaar Authentication.",
      "Download Form GST REG-06 certificate once approved by the GST Officer."
    ],
    offline_steps: ["GST Seva Kendras at state/central tax offices assist with queries, though filing is strictly online on gst.gov.in."],
    official_website: "https://www.gst.gov.in/",
    fees: "Government Fee: FREE (₹0) on gst.gov.in",
    processing_time: "7 working days (with Aadhaar Authentication) or up to 30 days if physical site verification is ordered.",
    appointment_info: "If biometric/document verification at GST Kendra is triggered, a slot link is sent via email/SMS.",
    tracking_info: "Track at gst.gov.in -> Services -> Registration -> Track Application Status using ARN.",
    correction_steps: ["File 'Amendment of Registration (Core/Non-Core Fields)' on gst.gov.in."],
    renewal_steps: ["Permanent until cancelled/surrendered; monthly/quarterly GST returns must be filed."],
    duplicate_steps: ["Download REG-06 PDF anytime from GST Portal Dashboard -> Services -> User Services -> View/Download Certificates."],
    department: "GST Council / Central Board of Indirect Taxes and Customs (CBIC) & State GST",
    helpline: "GST Helpdesk: 1800-103-4786",
    grievance_info: "Log in to selfservice.gstsystem.in to raise a ticket.",
    sample_type: "gst",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-08",
    translations: {
      hi: {
        name: "जीएसटी पंजीकरण (GST Registration)",
        short_summary: "व्यापार, ऑनलाइन बिक्री और GeM पोर्टल पर काम करने के लिए 15 अंकों का टैक्स प्रमाण पत्र।",
        fees: "सरकारी पोर्टल पर निःशुल्क (₹0)",
        processing_time: "7 से 30 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-fssai-license",
    slug: "fssai-food-license",
    name: "FSSAI Food Registration / Licence (FoSCoS)",
    category: "Business",
    short_summary: "Mandatory Food Safety registration/licence for restaurants, food stalls, cloud kitchens & kirana.",
    what_is_it: "A 14-digit FSSAI Registration or Licence number issued under the Food Safety and Standards Act for any business handling, manufacturing, storing, or selling food.",
    why_required: "Legally mandatory for food businesses, street food carts, sweet shops, dairy, bakeries, tiffin services, and Zomato/Swiggy onboarding.",
    eligibility: "Basic Registration (turnover up to ₹12 Lakhs/yr); State Licence (₹12L–₹20 Cr); Central Licence (>₹20 Cr or import/export).",
    required_documents: [
      "Photo & Aadhaar/PAN of Food Business Operator (FBO)",
      "Business Premises Proof (Rent Agreement / Electricity Bill / NOC)",
      "Food Category list & Declaration (Form B for State/Central Licence)"
    ],
    online_steps: [
      "Visit foscos.fssai.gov.in (Official FoSCoS Portal).",
      "Click 'Apply for New License/Registration', select State and annual turnover slab.",
      "Fill business details, upload proofs, and pay the government fee online."
    ],
    offline_steps: ["Assistance available at CSCs or District Food Safety Officer (FSO) office."],
    official_website: "https://foscos.fssai.gov.in/",
    fees: "Basic Registration: ₹100 / year | State Licence: ₹2,000–₹5,000 / year | Central Licence: ₹7,500 / year",
    processing_time: "Basic Registration: 7 days | State/Central Licence: 30 to 60 days.",
    appointment_info: "Online via FoSCoS; FSO inspection may occur if required.",
    tracking_info: "Track on foscos.fssai.gov.in using 17-digit Reference Number.",
    correction_steps: ["Apply for 'Modification of License/Registration' on FoSCoS portal."],
    renewal_steps: ["Valid for 1 to 5 years (as chosen). Apply for renewal at least 30 days before expiry to avoid ₹100/day penalty."],
    duplicate_steps: ["Download certificate PDF anytime from your FoSCoS account dashboard."],
    department: "Food Safety and Standards Authority of India (FSSAI)",
    helpline: "FSSAI Toll-Free: 1800-11-2100",
    grievance_info: "Call 1800-11-2100 or raise ticket on foscos.fssai.gov.in.",
    sample_type: "fssai",
    is_state_dependent: false,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-01-29",
    translations: {
      hi: {
        name: "FSSAI फूड लाइसेंस एवं पंजीकरण",
        short_summary: "होटल, ढाबा, किराना, टिफिन सेंटर और फूड बिजनेस के लिए अनिवार्य खाद्य सुरक्षा लाइसेंस।",
        fees: "बेसिक रजिस्ट्रेशन: ₹100/वर्ष | स्टेट लाइसेंस: ₹2,000–₹5,000/वर्ष",
        processing_time: "7 से 60 दिन।"
      }
    }
  },

  // 12. AGRICULTURE
  {
    id: "doc-farmer-kisan-id",
    slug: "farmer-registry-kisan-id",
    name: "Farmer Registry & Kisan ID (AgriStack / PM-KISAN)",
    category: "Agriculture",
    short_summary: "Digital Kisan ID linking farmer Aadhaar with Khasra land records for instant subsidies & loans.",
    what_is_it: "Farmer Registry (Kisan ID) under the Government of India's AgriStack mission is a unified digital identity linking a farmer's Aadhaar with verified state land records (Bhulekh).",
    why_required: "Increasingly required for PM-KISAN installments, instant Kisan Credit Card (KCC) loans, MSP crop procurement registration, fertilizer subsidies, and PMFBY crop insurance.",
    eligibility: "All land-owning farmers across Indian states.",
    required_documents: [
      "Aadhaar Card (with mobile number for OTP)",
      "Land Ownership Record (Khatauni / B-1 / Khasra number)",
      "Bank Passbook details"
    ],
    online_steps: [
      "Visit your State AgriStack Farmer Registry Portal (e.g., upfr.agristack.gov.in, mpfr.agristack.gov.in, mhfr.agristack.gov.in, cgfr.agristack.gov.in) or pmkisan.gov.in.",
      "Create Farmer Account via Aadhaar OTP, fetch your Khasra/Khatauni land records, verify consent, and complete e-Sign."
    ],
    offline_steps: ["Visit local Farmer Registry Camp, Patwari/Lekhpal, Krishi Vigyan Kendra, or CSC with Aadhaar & land papers."],
    official_website: "https://pmkisan.gov.in/",
    fees: "FREE (₹0) on official Farmer Registry portals & camps.",
    processing_time: "Instant to 7 days upon Revenue/Agriculture verification.",
    appointment_info: "Walk-in at village camps/CSCs or self-register online.",
    tracking_info: "Check Farmer ID approval & PM-KISAN status on State AgriStack portal or pmkisan.gov.in.",
    correction_steps: ["Correct land mismatch at local Tehsil/Patwari before re-syncing Farmer Registry."],
    renewal_steps: ["Permanent Kisan ID; auto-syncs when land records update."],
    duplicate_steps: ["Log in to State Farmer Registry portal to download your Kisan ID."],
    department: "Ministry of Agriculture & Farmers Welfare (AgriStack) & State Agriculture Dept",
    helpline: "PM-KISAN Helpline: 155261 / 011-24300606",
    grievance_info: "Contact District Agriculture Officer or call 155261.",
    sample_type: "kisan_id",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-21",
    translations: {
      hi: {
        name: "फार्मर रजिस्ट्री एवं किसान आईडी (AgriStack)",
        short_summary: "पीएम-किसान, किसान क्रेडिट कार्ड और फसल बीमा के लिए आधार से जुड़ी डिजिटल किसान आईडी।",
        fees: "निःशुल्क (₹0)",
        processing_time: "तुरंत से 7 दिन।"
      }
    }
  },

  // 13. SOCIAL WELFARE
  {
    id: "doc-senior-citizen-id",
    slug: "senior-citizen-id-card",
    name: "Senior Citizen Identity Card & Vaya Vandana",
    category: "Social Welfare",
    short_summary: "Official Senior Citizen Card for citizens aged 60+ for pension, travel & banking concessions.",
    what_is_it: "A Senior Citizen Card issued by State Social Welfare Departments (plus the Ayushman Vaya Vandana Card for 70+ citizens) recognizing citizens aged 60+ for priority services and welfare benefits.",
    why_required: "Provides higher FD interest rates, priority hospital queues, state bus concessions, senior pension schemes, and free ₹5 Lakh Ayushman health cover (for 70+).",
    eligibility: "Indian citizens aged 60 years and above residing in the respective state.",
    required_documents: [
      "Aadhaar Card / Voter ID / Birth Certificate (Age Proof showing 60+)",
      "Residence Proof & 2 Passport-size Photographs",
      "Blood Group report (required in some states)"
    ],
    online_steps: [
      "Visit your State e-District / Social Welfare portal (e.g., Delhi Police/District Portal, Maharashtra Aaple Sarkar, UP/MP/CG Social Welfare).",
      "For 70+ Healthcare: Register on beneficiary.nha.gov.in for free Ayushman Vaya Vandana Card."
    ],
    offline_steps: ["Apply at District Social Welfare Office or local CSC/Lok Seva Kendra."],
    official_website: "https://socialjustice.gov.in/",
    fees: "FREE (₹0) to ₹30 (nominal CSC fee).",
    processing_time: "7 to 15 days.",
    appointment_info: "Walk-in at Social Welfare Office / CSC.",
    tracking_info: "Track via State e-District portal.",
    correction_steps: ["Apply for update at District Social Welfare Office."],
    renewal_steps: ["Lifetime validity."],
    duplicate_steps: ["Re-download from e-District portal or request duplicate from Social Welfare Office."],
    department: "State Department of Social Justice & Empowerment / NHA (70+ Health)",
    helpline: "National Elderline Toll-Free: 14567",
    grievance_info: "Call Elderline 14567 for any senior citizen assistance or grievance.",
    sample_type: "senior_id",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-15",
    translations: {
      hi: {
        name: "वरिष्ठ नागरिक पहचान पत्र (Senior Citizen ID)",
        short_summary: "60+ बुजुर्गों के लिए सरकारी बस छूट, पेंशन और बैंक ब्याज लाभ हेतु पहचान पत्र।",
        fees: "निःशुल्क (₹0) से ₹30",
        processing_time: "7 से 15 दिन।"
      }
    }
  },
  {
    id: "doc-widow-certificate",
    slug: "widow-certificate-pension",
    name: "Widow Certificate & Widow Pension ID (विधवा प्रमाण पत्र)",
    category: "Social Welfare",
    short_summary: "Official verification & pension enrolment document for widowed women under NSAP / State schemes.",
    what_is_it: "An official certificate / Destitute Widow verification issued by State Revenue/Social Welfare authorities enabling widowed women to access financial pension, housing, and quota benefits.",
    why_required: "Mandatory for Indira Gandhi National Widow Pension Scheme (IGNWPS), state widow pensions, fee waivers, and priority housing.",
    eligibility: "Women whose husband has passed away (minimum age 18/40 depending on specific state pension rule) and meeting income criteria.",
    required_documents: [
      "Husband's Death Certificate",
      "Applicant's Aadhaar Card & Passport-size Photo",
      "Income Certificate & Bank Passbook",
      "Marriage proof / Ration Card / Family ID"
    ],
    online_steps: [
      "Visit your State Social Security / e-District Portal (e.g., sspy-up.gov.in, socialsecurity.mp.gov.in, nsap.nic.in).",
      "Apply under 'Destitute Widow Certificate / Widow Pension', upload husband's death certificate and bank details."
    ],
    offline_steps: ["Submit application at Gram Panchayat, Municipal Ward Office, or District Social Welfare / Janpad Panchayat office."],
    official_website: "https://nsap.nic.in/",
    fees: "FREE (₹0) on official portals (nominal ₹20–₹30 at CSC if assisted).",
    processing_time: "15 to 30 days.",
    appointment_info: "Not required.",
    tracking_info: "Track on State Social Security Pension Portal or nsap.nic.in.",
    correction_steps: ["Update bank/IFSC or address at Janpad Panchayat / Municipal Social Welfare desk."],
    renewal_steps: ["Annual Life Verification / e-KYC required for continuous pension disbursement."],
    duplicate_steps: ["Print pension sanction/ID card from State Pension Portal."],
    department: "Ministry of Rural Development (NSAP) & State Women/Social Welfare Dept",
    helpline: "State Women Helpline: 181",
    grievance_info: "Call 181 or approach District Social Welfare Officer.",
    sample_type: "widow_cert",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-04",
    translations: {
      hi: {
        name: "विधवा प्रमाण पत्र एवं पेंशन पंजीयन",
        short_summary: "विधवा महिलाओं को मासिक पेंशन और सरकारी सहायता दिलाने वाला आधिकारिक दस्तावेज़।",
        fees: "निःशुल्क (₹0)",
        processing_time: "15 से 30 दिन।"
      }
    }
  },

  // 14. OTHER CENTRAL & STATE DOCUMENTS
  {
    id: "doc-digilocker-account",
    slug: "digilocker-digital-wallet",
    name: "DigiLocker Verified Digital Document Account",
    category: "Other Central & State Documents",
    short_summary: "Government of India cloud wallet legally equivalent to physical original documents under IT Act.",
    what_is_it: "DigiLocker is a flagship Digital India initiative providing a secure cloud account linked to Aadhaar where citizens can pull authentic digital copies of Aadhaar, PAN, DL, RC, Marksheets, and Certificates.",
    why_required: "Documents issued inside DigiLocker are legally valid at par with physical originals across airports, traffic police, colleges, and government offices.",
    eligibility: "Any Indian resident having an Aadhaar number or mobile number.",
    required_documents: ["Aadhaar Number & Registered Mobile Number"],
    online_steps: [
      "Visit digilocker.gov.in or install the official 'DigiLocker' app.",
      "Click 'Sign Up', enter Full Name, DOB, Mobile, and Aadhaar Number, and set a 6-digit Security PIN.",
      "Use 'Search Documents' to instantly pull your Aadhaar, PAN, Driving Licence, Vehicle RC, Class 10/12 Marksheets, and e-District Certificates."
    ],
    offline_steps: ["100% digital platform; assistance available at any Common Service Centre (CSC)."],
    official_website: "https://www.digilocker.gov.in/",
    fees: "100% FREE (₹0).",
    processing_time: "Instant (takes 2 minutes).",
    appointment_info: "Not applicable.",
    tracking_info: "Instant sync inside DigiLocker 'Issued Documents' tab.",
    correction_steps: ["Corrections must be made at the source department (e.g., UIDAI/RTO/Board), then click 'Refresh' in DigiLocker."],
    renewal_steps: ["Lifetime free digital vault."],
    duplicate_steps: ["Accessible from any smartphone or browser anytime using your credentials."],
    department: "National e-Governance Division (NeGD), Ministry of Electronics & IT (MeitY)",
    helpline: "DigiLocker Support Portal: support.digilocker.gov.in",
    grievance_info: "Raise support ticket at support.digilocker.gov.in.",
    sample_type: "digilocker",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-20",
    translations: {
      hi: {
        name: "डिजिलॉकर (DigiLocker) डिजिटल दस्तावेज़ खाता",
        short_summary: "आधार, पैन, डीएल, आरसी और मार्कशीट को मोबाइल में कानूनी रूप से सुरक्षित रखने का सरकारी ऐप।",
        fees: "100% निःशुल्क (₹0)",
        processing_time: "तुरंत (2 मिनट में)।"
      }
    }
  },

  // ADDITIONAL MANDATORY CERTIFICATES, HEALTH, BANKING, EDUCATION, LAND & SOCIAL WELFARE DOCUMENTS
  {
    id: "doc-bpl-certificate",
    slug: "bpl-certificate",
    name: "BPL Certificate / Card (गरीबी रेखा से नीचे प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Official Below Poverty Line household certification for free housing, food, medical, and welfare subsidies.",
    what_is_it: "A Below Poverty Line (BPL) Certificate / BPL Ration Card is issued by State Rural Development, Municipal, or Food & Civil Supplies authorities verifying households falling under the official poverty threshold.",
    why_required: "Essential for priority benefits under PMAY Housing, Antyodaya Anna Yojana (AAY) subsidized ration, free healthcare, social security pensions, and education fee waivers.",
    eligibility: "Families listed in the Socio-Economic Caste Census (SECC-2011) / State BPL Survey meeting prescribed state household income and exclusion rules.",
    required_documents: [
      "Aadhaar Cards of all household members",
      "Family ID / Samagra ID / Ration Card",
      "Income Certificate of Head of Family",
      "Residence Proof (Electricity bill / Panchayat certificate)"
    ],
    online_steps: [
      "Visit your State Food & Civil Supplies / e-District Portal (e.g., samagra.gov.in in MP, khadya.cg.nic.in in CG, nfsa.gov.in).",
      "Check household BPL Survey inclusion status or apply for BPL list inclusion / Priority Household Ration Card via Citizen Portal or CSC."
    ],
    offline_steps: [
      "Submit application with Income Certificate and SECC/family details to Gram Sabha / Gram Panchayat (rural) or Municipal Ward Office / Tehsildar (urban).",
      "Patwari / Panchayat Secretary verifies economic status before Tehsildar/SDM approves inclusion."
    ],
    official_website: "https://nfsa.gov.in/",
    fees: "FREE (₹0) to ₹30 at CSC / Lok Seva Kendra (varies by state). Please verify with the concerned government department if local survey charges apply.",
    processing_time: "15 to 30 working days after Gram Sabha / Revenue inspection.",
    appointment_info: "No appointment needed; walk-in at Gram Panchayat, Municipal Office, or Tehsil.",
    tracking_info: "Track status on your State e-District or State Food Portal using Application/Ration Card ID.",
    correction_steps: ["Submit member addition/deletion or correction request at Tehsil / Food Officer / Samagra portal."],
    renewal_steps: ["Subject to periodic State BPL Survey verification and mandatory Ration Card Aadhaar e-KYC."],
    duplicate_steps: ["Download digital BPL Ration Card / Family ID copy from State Food Portal or Mera Ration app."],
    department: "State Department of Food, Civil Supplies, Rural Development & Revenue",
    helpline: "National NFSA Helpline: 1967 / State CM Helpline",
    grievance_info: "Appeal before Sub-Divisional Magistrate (SDM) or District Food & Supply Officer.",
    sample_type: "certificate_bpl",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-22",
    translations: {
      hi: {
        name: "बीपीएल प्रमाण पत्र / कार्ड (BPL Certificate)",
        short_summary: "गरीबी रेखा से नीचे जीवन यापन करने वाले परिवारों के लिए आवास, राशन व पेंशन हेतु प्रमाण पत्र।",
        fees: "निःशुल्क (₹0) से ₹30 (लोक सेवा केंद्र/CSC शुल्क)",
        processing_time: "15 से 30 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-residence-certificate",
    slug: "residence-certificate",
    name: "Local Residence Certificate (स्थानीय निवास प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Official Tehsil-issued local residence certificate for state jobs, schools, gas, and local quotas.",
    what_is_it: "A Residence Certificate certifies an applicant's current residential address and duration of stay in a district/tehsil, distinct from birth-based state domicile where state rules differentiate them.",
    why_required: "Used for school admissions, local body jobs, scholarship verification, LPG/utility connections, and verifying current address when Aadhaar address differs.",
    eligibility: "Any citizen currently residing within the Tehsil / District jurisdiction with valid address/stay proof.",
    required_documents: [
      "Aadhaar Card & Passport-size Photograph",
      "Current Address Proof (Electricity/Water bill, Voter ID, Ration Card, or Rent Agreement)",
      "Self-Declaration / Ward Councillor or Sarpanch stay verification"
    ],
    online_steps: [
      "Select your State above to open your State e-District / Citizen Portal (e.g., mpedistrict.gov.in, edistrict.cgstate.gov.in, edistrict.up.gov.in).",
      "Choose 'Residence / Local Niwas Certificate', fill residential history, upload proofs, and pay state fee."
    ],
    offline_steps: [
      "Apply at your nearest Lok Seva Kendra / Choice Centre / CSC / Tehsil office with address proof and Patwari/Ward verification."
    ],
    official_website: "https://services.india.gov.in/",
    fees: "₹0 to ₹50 (varies by State e-District portal or CSC charge).",
    processing_time: "7 to 15 working days.",
    appointment_info: "Walk-in at State Facilitation Centre or apply 100% online.",
    tracking_info: "Track using Application Number on State e-District portal.",
    correction_steps: ["Apply for amendment or fresh issuance with updated utility/address proof at Tehsil."],
    renewal_steps: ["Check validity noted on certificate (permanent or 3 years depending on state)."],
    duplicate_steps: ["Download digitally signed PDF anytime from DigiLocker or State e-District portal."],
    department: "State Revenue Department (Tehsildar / SDM)",
    helpline: "State e-District Helpdesk",
    grievance_info: "Appeal before Sub-Divisional Magistrate (SDM).",
    sample_type: "certificate_domicile",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-20",
    translations: {
      hi: {
        name: "स्थानीय निवास प्रमाण पत्र (Residence Certificate)",
        short_summary: "तहसील/जिले में वर्तमान निवास की अवधि प्रमाणित करने वाला आधिकारिक प्रमाण पत्र।",
        fees: "₹0 से ₹50 (राज्य के अनुसार)",
        processing_time: "7 से 15 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-obc-ncl-certificate",
    slug: "obc-ncl-certificate",
    name: "OBC Non-Creamy Layer (NCL) Certificate",
    category: "Certificates",
    short_summary: "Annual/periodic income-verified OBC-NCL certificate required for Central & State 27% OBC quota.",
    what_is_it: "An OBC Non-Creamy Layer (NCL) Certificate verifies both that the applicant belongs to a notified OBC community AND that their parents' annual gross income/status is below the ₹8 Lakh Creamy Layer threshold.",
    why_required: "Mandatory every financial year for UPSC, SSC, JEE, NEET, CUET, State PSC, and central/state scholarships under OBC-NCL category.",
    eligibility: "Citizens belonging to the Central/State OBC List whose parents' non-salary/agriculture income is below ₹8,00,000 per annum across the last 3 consecutive years (or whose parents are not Group A/Class I govt officers).",
    required_documents: [
      "Existing Permanent OBC Caste Certificate",
      "Income Certificate / ITR / Form 16 of Parents for last 3 consecutive years",
      "Aadhaar Card & Residence Proof",
      "Self-Declaration & Affidavit confirming Non-Creamy Layer status"
    ],
    online_steps: [
      "Log in to your State e-District portal (e.g., mpedistrict.gov.in, edistrict.cgstate.gov.in, aaplesarkar.mahaonline.gov.in).",
      "Select 'OBC Non-Creamy Layer Certificate (Central/State Format)', attach Caste Certificate and 3-year parental income proofs."
    ],
    offline_steps: [
      "Submit Caste Certificate, 3-year Income Certificates, and parents' employment declaration at Tehsil / SDM / Lok Seva Kendra."
    ],
    official_website: "https://ncbc.nic.in/",
    fees: "₹0 to ₹50 (varies by State e-District / Lok Seva Kendra).",
    processing_time: "7 to 21 working days.",
    appointment_info: "Walk-in at Lok Seva Kendra / CSC or apply online.",
    tracking_info: "Track on State e-District portal using Reference Number.",
    correction_steps: ["Submit rectification application at issuing Tehsildar/SDM office with supporting income proof."],
    renewal_steps: ["Must be renewed periodically (typically every 1 year for Central Govt exams / JEE / NEET, or up to 3 years depending on state notification)."],
    duplicate_steps: ["Download PDF copy from State e-District portal or DigiLocker."],
    department: "State Revenue Department (Tehsildar / SDM) & NCBC Guidelines",
    helpline: "State e-District Helpdesk / NCBC Portal: ncbc.nic.in",
    grievance_info: "Appeal before District Collector / SDM.",
    sample_type: "certificate_caste",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-21",
    translations: {
      hi: {
        name: "ओबीसी नॉन-क्रीमी लेयर प्रमाण पत्र (OBC-NCL)",
        short_summary: "UPSC, SSC, NEET, JEE व छात्रवृत्ति में 27% ओबीसी आरक्षण के लिए आवश्यक NCL सर्टिफिकेट।",
        fees: "₹0 से ₹50 (राज्य के अनुसार)",
        processing_time: "7 से 21 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-bonafide-certificate",
    slug: "bonafide-certificate",
    name: "Bonafide Certificate (अध्ययनरत / बोनाफाइड प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Official institution/resident certificate proving genuine student enrollment or state residency.",
    what_is_it: "A Student Bonafide Certificate is issued by a School, College, or University verifying active enrollment in a course/class; in states like HP/MP/Bihar, Revenue Bonafide also certifies state residency.",
    why_required: "Mandatory for National Scholarship Portal (NSP), Post-Matric Scholarships, education loans, hostel admission, student rail/bus passes, and passport verification.",
    eligibility: "Currently enrolled students of recognized schools/colleges/universities (or state residents for Revenue Bonafide).",
    required_documents: [
      "Student ID Card & Current Year Fee Receipt",
      "Aadhaar Card & Previous Marksheet",
      "Application addressed to Principal / Head of Institution (or scholarship portal Bonafide template)"
    ],
    online_steps: [
      "Download the official Bonafide Performa from scholarships.gov.in (for NSP scholarships) or log in to your University/State ERP portal.",
      "Submit digitally through your college student portal or print and submit to the Admin/Scholarship desk for Principal signature & seal."
    ],
    offline_steps: [
      "Submit written application with Student ID and fee receipt to your School/College Principal office; collect sealed & signed certificate."
    ],
    official_website: "https://scholarships.gov.in/",
    fees: "Usually FREE (₹0) at government schools/colleges; some institutions charge ₹20–₹50 administrative fee.",
    processing_time: "1 to 5 working days.",
    appointment_info: "Walk-in at School/College Administrative Office.",
    tracking_info: "Collect directly from School/College office or download from institution ERP.",
    correction_steps: ["Request corrected reprint from Institution Office with admission register proof."],
    renewal_steps: ["Valid for the current academic session only; obtain fresh Bonafide each academic year."],
    duplicate_steps: ["Request duplicate copy from Institution Office with ID card."],
    department: "Recognized School / College / University Principal (or State e-District for Resident Bonafide)",
    helpline: "Institution Admin Desk / NSP Helpdesk: 0120-6619540",
    grievance_info: "Contact Institution Head or District Education Officer (DEO).",
    sample_type: "education_bonafide",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-19",
    translations: {
      hi: {
        name: "बोनाफाइड प्रमाण पत्र (Bonafide Certificate)",
        short_summary: "छात्रवृत्ति (NSP), शिक्षा ऋण और बस/रेल पास के लिए छात्र के नियमित अध्ययन का प्रमाण।",
        fees: "सरकारी संस्थानों में निःशुल्क (₹0)",
        processing_time: "1 से 5 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-solvency-certificate",
    slug: "solvency-certificate",
    name: "Solvency Certificate (हैसियत प्रमाण पत्र)",
    category: "Certificates",
    short_summary: "Financial standing certificate issued by District Magistrate / Tehsildar or Banks for govt tenders.",
    what_is_it: "A Solvency (Haisiyat) Certificate verifies the net financial worth (immovable property and bank balance minus liabilities) of a contractor, individual, or firm.",
    why_required: "Mandatory for registering as a PWD/CPWD/Government Contractor, bidding in government tenders, excise licences, and court bail sureties.",
    eligibility: "Indian citizens or registered firms owning debt-free immovable property or liquid deposits.",
    required_documents: [
      "Aadhaar Card & PAN Card",
      "Land / Property Registry Sale Deed & latest Khasra / Khatauni",
      "Property Valuation Report (from Govt Approved Valuer) & Non-Encumbrance Certificate",
      "Last 3 Years Income Tax Returns (ITR) & Affidavit of no govt dues"
    ],
    online_steps: [
      "Visit your State e-District / Revenue Portal (e.g., mpedistrict.gov.in, edistrict.up.gov.in, edistrict.cgstate.gov.in).",
      "Apply for 'Solvency / Haisiyat Certificate', upload property deeds, valuation report, and ITRs."
    ],
    offline_steps: [
      "Submit property valuation, bank balance certificate, and Patwari/Tehsildar verification file to the District Collector / DM office."
    ],
    official_website: "https://services.india.gov.in/",
    fees: "Varies by state and solvency slab (typically ₹50–₹500 portal/stamp charges; valuation fees extra). Please verify with the concerned government department.",
    processing_time: "15 to 30 working days after Tehsildar & Police/Revenue inquiry.",
    appointment_info: "Walk-in at District Collectorate Revenue branch or Lok Seva Kendra.",
    tracking_info: "Track via State e-District portal using Application ID.",
    correction_steps: ["Submit updated valuation & property papers before Collectorate Revenue clerk."],
    renewal_steps: ["Usually valid for 1 year; apply fresh with updated ITR & encumbrance check."],
    duplicate_steps: ["Download digitally signed copy from State e-District portal."],
    department: "District Magistrate / Collectorate & State Revenue Department",
    helpline: "District Collectorate / State e-District Helpdesk",
    grievance_info: "Appeal before Divisional Commissioner / District Collector.",
    sample_type: "certificate_generic",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-12",
    translations: {
      hi: {
        name: "हैसियत / सॉल्वेंसी प्रमाण पत्र (Solvency Certificate)",
        short_summary: "सरकारी ठेका (टेंडर), पीडब्ल्यूडी पंजीकरण और कोर्ट जमानत के लिए संपत्ति व आर्थिक क्षमता प्रमाण।",
        fees: "राज्य के अनुसार (कृपया संबंधित सरकारी विभाग से सत्यापित करें)",
        processing_time: "15 से 30 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-health-insurance-docs",
    slug: "health-insurance-documents",
    name: "Government Health Insurance Documents (PM-JAY / ESIC / State)",
    category: "Health",
    short_summary: "Official medical cover cards & e-Pehchan documents for PM-JAY, ESIC, CGHS & State health schemes.",
    what_is_it: "Government Health Insurance Documents include the Ayushman Bharat PM-JAY Card (₹5L/yr), ESIC e-Pehchan Card (for salaried workers ≤ ₹21,000/mo), CGHS Card, and State Universal Health Cards.",
    why_required: "Required for cashless hospitalization, surgeries, maternity benefits, and OPD medicines at empaneled public and private hospitals.",
    eligibility: "Eligible BPL/SECC/70+ families (PM-JAY), insured employees earning ≤ ₹21,000/mo (ESIC), Central Govt employees/pensioners (CGHS), or eligible State residents.",
    required_documents: [
      "Aadhaar Card (for e-KYC)",
      "Ration Card / Family ID / State Health Survey ID",
      "For ESIC: Employer IP Number & Bank Account details",
      "For Claim Reimbursement: Original Hospital Bills, Discharge Summary & Doctor Prescriptions"
    ],
    online_steps: [
      "For PM-JAY / State Cover: Visit beneficiary.nha.gov.in and verify eligibility by Aadhaar/Ration Card.",
      "For ESIC e-Pehchan: Log in on esic.gov.in (IP Portal) using Insurance Number to download your ESIC e-Pehchan Card."
    ],
    offline_steps: [
      "Visit your empaneled hospital's Ayushman Mitra / Aarogyamitra desk or nearest ESIC Dispensary / CSC with Aadhaar & Ration Card."
    ],
    official_website: "https://pmjay.gov.in/",
    fees: "PM-JAY / ESIC e-Pehchan Issuance: FREE (₹0). Please verify state-specific insurance card fees with the concerned health department.",
    processing_time: "Instant to 48 hours after e-KYC verification.",
    appointment_info: "Walk-in at Ayushman Mitra / ESIC Branch Office.",
    tracking_info: "Track card approval on beneficiary.nha.gov.in or ESIC claim status on esic.gov.in.",
    correction_steps: ["Update family members or Aadhaar e-KYC via beneficiary.nha.gov.in or ESIC employer portal."],
    renewal_steps: ["Check state-specific ration/SECC KYC synchronization periodically."],
    duplicate_steps: ["Download digital e-Card anytime from Ayushman App, DigiLocker, or esic.gov.in."],
    department: "National Health Authority (NHA) / ESIC (Ministry of Labour) / State Health Agency",
    helpline: "Ayushman Toll-Free: 14555 | ESIC Helpline: 1800-11-2526",
    grievance_info: "Call 14555 (PM-JAY) or lodge grievance on cgrms.pmjay.gov.in.",
    sample_type: "ayushman",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-22",
    translations: {
      hi: {
        name: "सरकारी स्वास्थ्य बीमा दस्तावेज़ (PM-JAY / ESIC)",
        short_summary: "कैशलेस अस्पताल इलाज के लिए आयुष्मान कार्ड, ESIC ई-पहचान व राज्य स्वास्थ्य बीमा दस्तावेज़।",
        fees: "निःशुल्क (₹0)",
        processing_time: "e-KYC के बाद तुरंत से 48 घंटे।"
      }
    }
  },
  {
    id: "doc-kyc-documents",
    slug: "bank-kyc-documents",
    name: "Bank & Financial KYC / Re-KYC Documents (RBI OVD)",
    category: "Banking & Finance",
    short_summary: "Official KYC, Video KYC, CKYC & Re-KYC document guide under RBI Master Direction.",
    what_is_it: "Know Your Customer (KYC) & Central KYC (CKYC) verification under RBI rules requires Officially Valid Documents (OVDs) to open or keep bank accounts, mutual funds, and Demat accounts active.",
    why_required: "Prevents bank account freeze during periodic Re-KYC, enables UPI/internet banking, subsidy DBT receipt, and Demat/FD onboarding.",
    eligibility: "All new bank/financial customers and existing account holders notified for periodic Re-KYC.",
    required_documents: [
      "One Officially Valid Document (OVD): Aadhaar Card, Passport, Voter ID, Driving Licence, NREGA Job Card, or NPR Letter",
      "PAN Card or Form 60 (mandatory for tax compliance)",
      "1 Recent Passport-size Photograph (if applying offline)"
    ],
    online_steps: [
      "Use your Bank's official Mobile App / NetBanking -> 'Update KYC / Re-KYC' via Aadhaar OTP or Video KYC (V-CIP).",
      "If address & details are unchanged, submit Self-Declaration for Re-KYC via registered email, ATM, or Mobile Banking without visiting the branch."
    ],
    offline_steps: [
      "Visit any branch of your bank with original OVD (Aadhaar + PAN) and self-attested photocopy; collect signed acknowledgement."
    ],
    official_website: "https://www.rbi.org.in/",
    fees: "100% FREE (₹0) — Banks do not charge any fee for KYC or Re-KYC.",
    processing_time: "Instant to 3 working days (up to 7 days for manual branch verification).",
    appointment_info: "Walk-in at bank branch or instant Video KYC online.",
    tracking_info: "Check CKYC number via SMS/your financial portal or bank status SMS.",
    correction_steps: ["Submit updated Aadhaar/PAN copy with KYC Updation Form at bank branch."],
    renewal_steps: ["RBI mandates periodic Re-KYC every 2 years (high-risk), 8 years (medium-risk), or 10 years (low-risk accounts)."],
    duplicate_steps: ["Request CKYC 14-digit identification number slip from your bank or CERSAI."],
    department: "Reserve Bank of India (RBI) & Scheduled Commercial / Regional Rural Banks",
    helpline: "Bank Customer Care / RBI Ombudsman Toll-Free: 14448",
    grievance_info: "If branch refuses Re-KYC without cause, complain on cms.rbi.org.in.",
    sample_type: "bank_passbook",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-20",
    translations: {
      hi: {
        name: "बैंक एवं वित्तीय केवाईसी दस्तावेज़ (KYC / Re-KYC)",
        short_summary: "बैंक खाता चालू रखने, फ्रॉड रोकने और सरकारी सब्सिडी पाने के लिए RBI मान्यता प्राप्त KYC दस्तावेज़।",
        fees: "100% निःशुल्क (₹0)",
        processing_time: "तुरंत से 3 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-kisan-credit-card",
    slug: "kisan-credit-card",
    name: "Kisan Credit Card (KCC - किसान क्रेडिट कार्ड)",
    category: "Banking & Finance",
    short_summary: "Low-interest (effective 4% p.a.) crop & animal husbandry credit card for farmers.",
    what_is_it: "Kisan Credit Card (KCC) is a Government of India subsidized credit facility issued by Banks/Cooperative Societies giving farmers timely short-term credit for seeds, fertilizers, machinery, and fisheries/dairy.",
    why_required: "Provides collateral-free farm loans up to ₹1.60 Lakh (₹2 Lakh under revised limit where applicable) at 7% interest with 3% prompt-repayment subsidy (effective 4% p.a.).",
    eligibility: "All owner-cultivator farmers, tenant farmers/sharecroppers, SHGs, and animal husbandry/fisheries farmers (including PM-KISAN beneficiaries).",
    required_documents: [
      "Aadhaar Card & PAN Card",
      "Land Ownership Record (Khasra / Khatauni / B-1) or Tenancy Agreement",
      "Passport-size Photographs (2) & Bank Passbook",
      "No-Dues Certificate declaration (not defaulting on another bank crop loan)"
    ],
    online_steps: [
      "Visit jansamarth.in (National Portal for Credit Linked Govt Schemes) -> Agri Infrastructure / Kisan Credit Card, or apply via pmkisan.gov.in KCC Form / CSC.",
      "Enter Aadhaar, land Khasra details, and preferred bank branch to generate application reference."
    ],
    offline_steps: [
      "Download 1-page KCC Application Form (PM-KISAN KCC Form), attach Khasra/B-1 and Aadhaar, and submit at your nearest Cooperative, RRB, or Public Sector Bank branch."
    ],
    official_website: "https://www.jansamarth.in/",
    fees: "Application Processing Fee: FREE (₹0) for loans up to ₹3 Lakh per RBI guidelines; nominal land search/stamp duty may apply above ₹1.6L–₹2L.",
    processing_time: "7 to 14 working days (14-day bank mandate under PM-KISAN KCC saturation).",
    appointment_info: "Walk-in at your nearest Agriculture Bank Branch / PACS Society.",
    tracking_info: "Track online at jansamarth.in or obtain acknowledgement slip from Bank Manager.",
    correction_steps: ["Submit updated crop/land acreage record at bank branch to revise KCC credit limit."],
    renewal_steps: ["Valid for 5 years subject to annual crop-cycle renewal / interest servicing."],
    duplicate_steps: ["Request RuPay KCC card replacement at home bank branch."],
    department: "Ministry of Agriculture, NABARD & Scheduled Commercial / Cooperative Banks",
    helpline: "PM-KISAN / KCC Helpline: 155261 | JanSamarth: 1800-571-1100",
    grievance_info: "Report bank delays to Lead District Manager (LDM) or cms.rbi.org.in.",
    sample_type: "kisan_id",
    is_state_dependent: false,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-21",
    translations: {
      hi: {
        name: "किसान क्रेडिट कार्ड (KCC)",
        short_summary: "किसानों को खाद-बीज व खेती के लिए मात्र 4% ब्याज पर सस्ता फसल ऋण दिलाने वाला कार्ड।",
        fees: "₹3 लाख तक के ऋण पर प्रोसेसिंग फीस निःशुल्क (₹0)",
        processing_time: "7 से 14 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-school-leaving-certificate",
    slug: "school-leaving-certificate",
    name: "School Leaving / Transfer Certificate (SLC / TC)",
    category: "Education",
    short_summary: "Mandatory official record required when changing schools or enrolling in a college.",
    what_is_it: "A School Leaving Certificate (SLC) or Transfer Certificate (TC) is issued by a school upon completion or withdrawal, certifying date of birth, attendance, character, and last class studied.",
    why_required: "Legally mandatory for new school admission, junior college/ITI enrollment, and serves as valid age/study continuity proof.",
    eligibility: "Any student leaving or graduating from a recognized school.",
    required_documents: [
      "Written Application from Parent / Guardian",
      "Library / Fee No-Dues Clearance",
      "Previous Class Marksheet / Progress Card & Aadhaar"
    ],
    online_steps: [
      "Check your State School Education Portal (e.g., educationportal.mp.gov.in in MP, eduportal.cg.nic.in in CG) where digital PEN/UDISE+ TCs are generated.",
      "Schools registered with DigiLocker/CBSE upload digital TC/Migration automatically."
    ],
    offline_steps: [
      "Submit written TC/SLC application signed by parent to School Principal Office, clear dues, and collect signed & counter-signed TC."
    ],
    official_website: "https://udiseplus.gov.in/",
    fees: "Government Schools: FREE (₹0) | Private Schools: Please verify with the concerned school or State Education Board.",
    processing_time: "2 to 7 working days.",
    appointment_info: "Visit School Office during working hours.",
    tracking_info: "Check directly with School Office or UDISE+ PEN Student Tracking.",
    correction_steps: ["Submit Birth Certificate & Admission Register proof to Principal before Board submission."],
    renewal_steps: ["One-time issuance upon leaving school; no renewal."],
    duplicate_steps: ["Submit Affidavit of loss & written application to School Principal for 'Duplicate TC'."],
    department: "Respective School Administration & State Education Department",
    helpline: "District Education Officer (DEO) / State Samagra Shiksha Helpline",
    grievance_info: "Report unjustified refusal of TC to District Education Officer (DEO).",
    sample_type: "education_bonafide",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-15",
    translations: {
      hi: {
        name: "स्कूल लीविंग / ट्रांसफर सर्टिफिकेट (SLC / TC)",
        short_summary: "नया स्कूल या कॉलेज प्रवेश लेने के लिए अनिवार्य स्थानांतरण प्रमाण पत्र।",
        fees: "सरकारी स्कूलों में निःशुल्क (₹0)",
        processing_time: "2 से 7 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-scholarship-documents",
    slug: "scholarship-documents-otr-apaar",
    name: "Scholarship Documents Bundle (NSP OTR, APAAR & ABC ID)",
    category: "Education",
    short_summary: "Complete document checklist for National Scholarship Portal (NSP OTR), APAAR/ABC ID & State Scholarships.",
    what_is_it: "Government scholarships require a verified bundle: 14-digit NSP One Time Registration (OTR) + FaceAuth, APAAR / Academic Bank of Credits (ABC) ID, Income, Caste, Domicile, Bonafide & Aadhaar-NPCI Bank Account.",
    why_required: "Missing even one linked document (especially NPCI Aadhaar seeding or OTR FaceAuth) causes Central and State scholarship rejections.",
    eligibility: "Pre-Matric, Post-Matric, Merit-cum-Means, SC/ST/OBC/Minority/EBC/Divyang students across India.",
    required_documents: [
      "NSP One Time Registration (OTR) & FaceAuth via Aadhaar",
      "APAAR ID / ABC ID (created via DigiLocker)",
      "Latest Income Certificate (Parental Annual Income)",
      "Caste Certificate (SC/ST/OBC) & Domicile Certificate",
      "Institution Bonafide Certificate, Current Fee Receipt & Previous Marksheet",
      "Aadhaar-Seeded (NPCI Mapped) Student Bank Account"
    ],
    online_steps: [
      "Visit scholarships.gov.in and install 'AadhaarFaceRD' + 'NSP OTR App' to generate your permanent 14-digit OTR ID.",
      "Create your APAAR / ABC ID inside digilocker.gov.in.",
      "Upload Income, Caste, Domicile, Bonafide & Fee Receipt on NSP or State Scholarship Portal (e.g., scholarshipportal.mp.nic.in, postmatric-scholarship.cg.nic.in) and submit for Institute Nodal Officer (INO) verification."
    ],
    offline_steps: [
      "Submit hardcopy print of online application + self-attested Income/Caste/Marksheet copies to your College/School Scholarship Nodal Officer."
    ],
    official_website: "https://scholarships.gov.in/",
    fees: "100% FREE (₹0) — Do not pay agents for OTR or scholarship submission.",
    processing_time: "OTR & APAAR ID: Instant | Scholarship Disbursement: 30 to 90 days post-verification.",
    appointment_info: "Verify hardcopy with School/College Scholarship Nodal Desk before scheme deadline.",
    tracking_info: "Track status at scholarships.gov.in -> 'Application Status' or pfms.nic.in -> 'Know Your NSP Payment'.",
    tracking_url: "https://scholarships.gov.in/",
    correction_steps: ["Ask your Institute Nodal Officer (INO) to 'Defect' the form before final lock to edit details."],
    renewal_steps: ["OTR ID is permanent lifetime; apply for 'Renewal Application' every academic year with latest Income & Marksheet."],
    duplicate_steps: ["Log in via OTR ID / Mobile OTP on scholarships.gov.in anytime."],
    department: "Ministry of Electronics & IT (NSP), Ministry of Education (APAAR/ABC) & State Welfare Depts",
    helpline: "NSP Helpdesk: 0120-6619540 | Email: helpdesk@nsp.gov.in",
    grievance_info: "Log in to scholarships.gov.in -> Redressal / Call 0120-6619540.",
    sample_type: "education_marksheet",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-22",
    translations: {
      hi: {
        name: "छात्रवृत्ति आवश्यक दस्तावेज़ एवं NSP OTR / APAAR आईडी",
        short_summary: "स्कॉलरशिप (NSP व राज्य छात्रवृत्ति) पाने के लिए OTR, APAAR/ABC ID, आय, जाति और NPCI बैंक खाते की गाइड।",
        fees: "100% निःशुल्क (₹0)",
        processing_time: "OTR/APAAR: तुरंत | छात्रवृत्ति सत्यापन: 30–90 दिन।"
      }
    }
  },
  {
    id: "doc-encumbrance-certificate",
    slug: "encumbrance-certificate",
    name: "Encumbrance Certificate (EC - भारमुक्त प्रमाण पत्र)",
    category: "Land & Property",
    short_summary: "Sub-Registrar certificate proving land/house is free from mortgages, bank liens, or legal disputes.",
    what_is_it: "An Encumbrance Certificate (EC / Form 15 or Nil-EC Form 16) is issued by the State Stamps & Registration Department recording all registered transactions, mortgages, and releases on a property over a chosen period.",
    why_required: "Mandatory for Home Loans, Loan Against Property, safe land purchase due diligence, and verifying clear title.",
    eligibility: "Property owners, prospective buyers, or lenders holding property survey/registration details.",
    required_documents: [
      "Registered Sale Deed Copy / Document Number & Year",
      "Property Survey / Khasra / Plot Number & Boundaries",
      "Applicant Aadhaar Card & Fee Receipt"
    ],
    online_steps: [
      "Visit your State Registration / IGRS Portal (e.g., sampada.mp.gov.in, epanjeeyan.cg.gov.in, igrsup.gov.in, tnreginet.gov.in).",
      "Select 'Apply for Encumbrance Certificate (EC)', enter SRO office, search period (e.g. 13 or 30 years), survey/deed details, and pay search fee."
    ],
    offline_steps: [
      "Submit Form 22 at the Sub-Registrar Office (SRO) having jurisdiction over the property, pay search fees, and collect signed EC."
    ],
    official_website: "https://dolr.gov.in/",
    fees: "₹100 to ₹500 depending on number of years searched and state rules. Please verify exact search slab on your State IGRS portal.",
    processing_time: "Instant to 7 working days (varies by state digitization).",
    appointment_info: "Online via State IGRS or walk-in at Sub-Registrar Office.",
    tracking_info: "Track on State IGRS portal using Application / Request ID.",
    correction_steps: ["Apply to Sub-Registrar with registered deed numbers if a transaction entry was omitted."],
    renewal_steps: ["No expiry, but banks require a fresh EC covering up to the current date when sanctioning loans."],
    duplicate_steps: ["Re-download digitally signed EC from State IGRS portal."],
    department: "State Department of Stamps & Registration (Sub-Registrar Office)",
    helpline: "State IGRS Helpline",
    grievance_info: "Appeal to District Registrar of Assurances.",
    sample_type: "land_record",
    is_state_dependent: true,
    is_popular: false,
    is_recently_updated: false,
    verification_status: "Verified",
    last_verified: "2026-02-14",
    translations: {
      hi: {
        name: "भारमुक्त प्रमाण पत्र / EC (Encumbrance Certificate)",
        short_summary: "जमीन या घर बैंक कर्ज और कानूनी विवाद से मुक्त है यह साबित करने वाला प्रमाण पत्र।",
        fees: "₹100 से ₹500 (खोज वर्षों और राज्य के अनुसार)",
        processing_time: "तुरंत से 7 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-old-age-pension",
    slug: "old-age-pension",
    name: "Old Age Pension Card & Sanction (वृद्धावस्था पेंशन)",
    category: "Social Welfare",
    short_summary: "Monthly social security pension under NSAP (IGNOAPS) & State Old Age Pension schemes for 60+ seniors.",
    what_is_it: "The Old Age Pension Sanction Order / Pension ID provides monthly financial assistance directly into an elderly citizen's Aadhaar-linked bank account under Central IGNOAPS and State Social Security schemes.",
    why_required: "Provides assured monthly livelihood income to senior citizens aged 60+ from BPL/low-income families.",
    eligibility: "Indian citizens aged 60 years and above belonging to BPL / State eligible income slab with Aadhaar-DBT bank account.",
    required_documents: [
      "Aadhaar Card & Age Proof (Voter ID / Birth / School / Medical Board Certificate)",
      "BPL Card / Samagra ID / Income Certificate",
      "Aadhaar-Seeded Bank Passbook & 2 Passport Photos"
    ],
    online_steps: [
      "Visit your State Social Security Portal (e.g., socialsecurity.mp.gov.in in MP, edistrict.cgstate.gov.in in CG, sspy-up.gov.in in UP) or check nsap.nic.in.",
      "Fill Old Age Pension application with Aadhaar/Samagra/BPL ID and bank account details."
    ],
    offline_steps: [
      "Submit application at Gram Panchayat / Janpad Panchayat (Rural) or Municipal Ward Office / Lok Seva Kendra (Urban)."
    ],
    official_website: "https://nsap.nic.in/",
    fees: "100% FREE (₹0) (CSC may charge ₹20–₹30 if assisted).",
    processing_time: "15 to 45 working days after Panchayat/Municipal verification.",
    appointment_info: "Walk-in at Panchayat / Ward Office / Janpad / District Social Welfare Office.",
    tracking_info: "Track status on nsap.nic.in or State Pension Portal using Sanction/Application Number.",
    correction_steps: ["Update bank account / Aadhaar e-KYC at Janpad Panchayat, Municipal Office, or CSC."],
    renewal_steps: ["Annual Life Certificate / e-KYC verification is required to keep monthly pension active."],
    duplicate_steps: ["Print sanction order / pension passbook directly from State Pension Portal."],
    department: "Ministry of Rural Development (NSAP) & State Social Justice / Welfare Department",
    helpline: "National Elderline: 14567 | State Social Welfare Helpdesk",
    grievance_info: "Call Elderline 14567 or file complaint at District Social Welfare Office.",
    sample_type: "senior_id",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-22",
    translations: {
      hi: {
        name: "वृद्धावस्था पेंशन पंजीकरण (Old Age Pension)",
        short_summary: "60+ बुजुर्गों को हर महीने सीधे बैंक खाते में सरकारी पेंशन दिलाने का पंजीकरण।",
        fees: "100% निःशुल्क (₹0)",
        processing_time: "15 से 45 कार्य दिवस।"
      }
    }
  },
  {
    id: "doc-disability-pension",
    slug: "disability-pension",
    name: "Disability Pension Registration (दिव्यांग पेंशन योजना)",
    category: "Social Welfare",
    short_summary: "Monthly financial pension for Divyangjan with 40%+ / 80% disability under IGNDPS & State schemes.",
    what_is_it: "Disability Pension Sanction / Card grants monthly monetary assistance to Persons with Disabilities (40%+ State / 80%+ Central IGNDPS) directly via DBT.",
    why_required: "Supports living expenses, medical needs, and financial independence of Persons with Disabilities.",
    eligibility: "Residents aged 18–79 (or 6+ in select state schemes) holding a valid Medical Board Disability Certificate / UDID Card (minimum 40% state / 80% IGNDPS) and meeting income/BPL criteria.",
    required_documents: [
      "UDID Card / Medical Board Disability Certificate (40%+ / 80%+)",
      "Aadhaar Card & Passport-size Photo",
      "Income Certificate / BPL Card / Samagra ID",
      "Aadhaar-linked Bank Account Passbook"
    ],
    online_steps: [
      "First ensure you hold a valid UDID Card from swavlambancard.gov.in.",
      "Apply on your State Social Security Portal (e.g., socialsecurity.mp.gov.in, edistrict.cgstate.gov.in, sspy-up.gov.in) under Divyang/Disability Pension."
    ],
    offline_steps: [
      "Submit UDID Card, Aadhaar, Bank Passbook, and Income/BPL proof at Gram Panchayat, Municipal Office, or District Social Welfare / Empowerment Office."
    ],
    official_website: "https://nsap.nic.in/",
    fees: "100% FREE (₹0).",
    processing_time: "15 to 45 working days.",
    appointment_info: "Walk-in at Gram Panchayat / Janpad / Municipal Ward Office / Social Welfare Desk.",
    tracking_info: "Track on State Social Security Portal or nsap.nic.in.",
    correction_steps: ["Update disability percentage renewal or bank IFSC at Janpad / Social Welfare Office."],
    renewal_steps: ["Renew temporary UDID before expiry and complete annual KYC/life check as notified by state."],
    duplicate_steps: ["Reprint pension sanction order from State Pension Portal."],
    department: "Ministry of Rural Development (IGNDPS) / State Social Justice & Empowerment Dept",
    helpline: "DEPwD Divyang Helpline: 1800-572-6422",
    grievance_info: "Approach District Social Welfare Officer or State Commissioner for Persons with Disabilities.",
    sample_type: "udid",
    is_state_dependent: true,
    is_popular: true,
    is_recently_updated: true,
    verification_status: "Verified",
    last_verified: "2026-02-22",
    translations: {
      hi: {
        name: "दिव्यांग पेंशन पंजीकरण (Disability Pension)",
        short_summary: "40%+ दिव्यांगता वाले नागरिकों को मासिक सरकारी पेंशन दिलाने हेतु पंजीकरण।",
        fees: "100% निःशुल्क (₹0)",
        processing_time: "15 से 45 कार्य दिवस।"
      }
    }
  }
];

export const INITIAL_STATE_PROCEDURES_SEED: DocumentStateProcedure[] = [
  // MADHYA PRADESH (Priority State)
  {
    id: "proc-mp-income",
    document_id: "doc-income-certificate",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP e-District Portal",
    portal_url: "https://mpedistrict.gov.in/",
    state_fees: "FREE (₹0) directly on MP e-District Portal via Aadhaar/Samagra | ₹40 at Lok Seva Kendra (LSK)",
    state_processing_time: "3 Working Days under MP Lok Seva Guarantee Adhiniyam",
    state_online_steps: [
      "Visit mpedistrict.gov.in and select 'आय प्रमाण-पत्र (RCPS)' under Lok Seva Guarantee services.",
      "Choose Aadhaar OTP or Samagra ID verification, fill self-declaration of annual income, and submit digitally.",
      "Alternatively, submit at your nearest Lok Seva Kendra (LSK) with ₹40 prescribed receipt."
    ],
    state_offline_steps: [
      "Visit your District/Tehsil Lok Seva Kendra (LSK) with Aadhaar Card, Samagra ID, and filled Self-Declaration.",
      "Collect the Lok Seva Guarantee acknowledgement receipt (guarantees issuance within 3 working days)."
    ],
    required_docs_override: ["Aadhaar Card", "Samagra ID (Mandatory in MP)", "Self-Declaration Form of Income"],
    appointment_available: false,
    office_finder_info: "Locate nearest MP Lok Seva Kendra at mpedistrict.gov.in -> Lok Seva Kendra Directory.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-mp-caste",
    document_id: "doc-caste-certificate",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP e-District Portal",
    portal_url: "https://mpedistrict.gov.in/",
    state_fees: "₹40 at Lok Seva Kendra (Digital Caste Certificate)",
    state_processing_time: "30 Working Days (SDM approval)",
    state_online_steps: [
      "MP provides permanent Digital Caste Certificates (including Student Campaigns) on mpedistrict.gov.in.",
      "Upload pre-1950 (SC/ST) or pre-1984 (OBC) residence/caste proof and family tree (Vanshavali)."
    ],
    state_offline_steps: ["Submit at Tehsil/SDM Lok Seva Kendra with Samagra ID, Aadhaar, and ancestral record."],
    required_docs_override: ["Aadhaar & Samagra ID", "Pre-1950 (SC/ST) or Pre-1984 (OBC) Legacy Proof", "Vanshavali Affidavit"],
    appointment_available: false,
    office_finder_info: "Visit District/Tehsil Lok Seva Kendra (mpedistrict.gov.in).",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-mp-domicile",
    document_id: "doc-domicile-certificate",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP e-District (Mool Niwas)",
    portal_url: "https://mpedistrict.gov.in/",
    state_fees: "FREE (₹0) via Citizen Login with Aadhaar e-KYC | ₹40 at Lok Seva Kendra",
    state_processing_time: "Same day (via Aadhaar/Samagra e-KYC) to 7 Working Days",
    state_online_steps: [
      "Open mpedistrict.gov.in and select 'स्थानीय निवासी प्रमाण पत्र (RCPS)'.",
      "Verify via Aadhaar OTP + Samagra ID, attach Self-Declaration confirming MP residency (10+ years / birth / education), and download digitally signed certificate."
    ],
    state_offline_steps: ["Submit Aadhaar, Samagra ID, and residency proof at any MP Lok Seva Kendra (LSK)."],
    required_docs_override: ["Aadhaar Card", "Samagra ID", "MP Residency Self-Declaration", "School/Property/Electricity Proof"],
    appointment_available: false,
    office_finder_info: "Nearest MP Lok Seva Kendra / Tehsil Office.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-mp-residence",
    document_id: "doc-residence-certificate",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP e-District (Sthaniya Niwas)",
    portal_url: "https://mpedistrict.gov.in/",
    state_fees: "FREE (₹0) on Citizen Login | ₹40 at Lok Seva Kendra",
    state_processing_time: "7 Working Days under MP Lok Seva Guarantee",
    state_online_steps: ["Visit mpedistrict.gov.in -> स्थानीय निवासी प्रमाण-पत्र -> Verify Samagra ID & Aadhaar OTP."],
    state_offline_steps: ["Visit Tehsil Lok Seva Kendra with Samagra ID, Aadhaar, and residence proof."],
    required_docs_override: ["Aadhaar Card", "Samagra ID", "Electricity Bill / Rent Agreement / School Record"],
    appointment_available: false,
    office_finder_info: "District / Tehsil Lok Seva Kendra, Madhya Pradesh.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-mp-land",
    document_id: "doc-land-records",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP Bhulekh (mpbhulekh.gov.in)",
    portal_url: "https://mpbhulekh.gov.in/",
    state_fees: "View free; Certified Digital Khasra/B-1/Naksha copy: ₹30 for first page + ₹15 per extra page",
    state_processing_time: "Instant online download via MP Bhulekh Public User login",
    state_online_steps: [
      "Visit mpbhulekh.gov.in -> Click 'भू-अभिलेख' (for free view) or log in as Public User for digitally signed Khasra/B-1/Naksha.",
      "Select District, Tehsil, Village and Khasra/Landowner Name, pay nominal fee online, and download QR-signed PDF."
    ],
    state_offline_steps: ["Obtain certified Khasra/B-1 copy at Tehsil IT Centre / Lok Seva Kendra / MPOnline Kiosk."],
    required_docs_override: ["District, Tehsil, Village & Khasra/Survey Number", "Mobile OTP registration on MP Bhulekh"],
    appointment_available: false,
    office_finder_info: "Tehsil Office / Patwari Halka / MPOnline Kiosk.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-mp-farmer",
    document_id: "doc-farmer-kisan-id",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP AgriStack Farmer Registry (mpfr.agristack.gov.in)",
    portal_url: "https://mpfr.agristack.gov.in/",
    state_fees: "FREE (₹0)",
    state_processing_time: "Instant to 7 working days",
    state_online_steps: [
      "Visit mpfr.agristack.gov.in -> Farmer Login -> Create Farmer Account using Aadhaar OTP.",
      "Fetch your MP Bhulekh Khasra land parcels automatically, verify consent, and complete e-Sign."
    ],
    state_offline_steps: ["Visit village Farmer Registry Camp, Patwari, or CSC/MPOnline Kiosk with Aadhaar and Khasra number."],
    required_docs_override: ["Aadhaar Card (with linked mobile)", "MP Bhulekh Khasra Number", "Samagra ID"],
    appointment_available: false,
    office_finder_info: "Gram Panchayat Farmer Camp / Tehsil Patwari / Krishi Kendra in MP.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-mp-ration",
    document_id: "doc-ration-card",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP Samagra & Ration Mitra Portal",
    portal_url: "https://rationmitra.nic.in/",
    state_fees: "FREE (₹0) at Gram Panchayat / Municipal Body (nominal ₹20–₹40 if via CSC)",
    state_processing_time: "15 to 30 days after Samagra e-KYC & Eligibility Slip approval",
    state_online_steps: [
      "Ensure all family members have Samagra Aadhaar e-KYC completed at samagra.gov.in.",
      "Eligible priority families apply for Patrata Parchi (Eligibility Slip) via Municipal Ward / Gram Panchayat -> Ration Mitra."
    ],
    state_offline_steps: ["Submit Samagra Family ID, Aadhaar copies, and eligibility category certificate at Gram Panchayat / Nagar Nigam Ward Office."],
    required_docs_override: ["Samagra Parivar ID", "Aadhaar Cards of all members (e-KYC verified)", "Eligibility Proof (BPL / BOCW / Antyodaya / SC-ST)"],
    appointment_available: false,
    office_finder_info: "Gram Panchayat / Municipal Ward Food Counter / Fair Price Shop in MP.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-mp-old-age-pension",
    document_id: "doc-old-age-pension",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP Samagra Social Security Pension Portal",
    portal_url: "https://socialsecurity.mp.gov.in/",
    state_fees: "FREE (₹0)",
    state_processing_time: "15 to 30 working days",
    state_online_steps: [
      "Verify Samagra e-KYC at samagra.gov.in, then visit socialsecurity.mp.gov.in -> 'पेंशन योजनाओं हेतु ऑनलाइन आवेदन'.",
      "Enter Samagra Member ID, select Indira Gandhi National Old Age Pension / Mukhyamantri Samajik Suraksha Pension, and submit."
    ],
    state_offline_steps: ["Submit Samagra ID, BPL/Age Proof (60+), Aadhaar, and Bank Passbook at Gram Panchayat / Janpad / Municipal Ward Office."],
    required_docs_override: ["Samagra ID (e-KYC updated)", "Aadhaar Card (Age 60+)", "BPL Card / Survey Number", "Aadhaar-DBT Bank Passbook"],
    appointment_available: false,
    office_finder_info: "Gram Panchayat / Janpad Panchayat / Nagar Nigam Social Welfare Desk, MP.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-mp-labour",
    document_id: "doc-labour-card",
    state_name: "Madhya Pradesh",
    district_name: "All Districts",
    portal_name: "MP Labour / Sambal & BOCW Portal",
    portal_url: "https://labour.mp.gov.in/",
    state_fees: "Registration: FREE (₹0) to ₹10 (check current state BOCW/Sambal rules)",
    state_processing_time: "15 to 30 working days",
    state_online_steps: ["Apply via labour.mp.gov.in (for BOCW Construction Worker) or sambal.mp.gov.in (for Unorganised Shramik Card via Samagra ID)."],
    state_offline_steps: ["Submit Samagra ID, Aadhaar, 90-day construction work proof, and Bank Passbook at Janpad Panchayat / Municipal Office / Lok Seva Kendra."],
    required_docs_override: ["Samagra ID (Mandatory in MP)", "Aadhaar Card", "Bank Passbook", "90-Day Construction Work Certificate (for BOCW)"],
    appointment_available: false,
    office_finder_info: "District Labour Office / Janpad / Municipal Ward Office, Madhya Pradesh.",
    last_verified: "2026-02-22"
  },

  // CHHATTISGARH (Priority State)
  {
    id: "proc-cg-income",
    document_id: "doc-income-certificate",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG e-District Portal",
    portal_url: "https://edistrict.cgstate.gov.in/",
    state_fees: "FREE (₹0) on Citizen Login | ₹30 at Choice Centre (CSC) / Lok Seva Kendra",
    state_processing_time: "15 Working Days under Chhattisgarh Lok Seva Guarantee Act",
    state_online_steps: [
      "Visit edistrict.cgstate.gov.in and log in under 'Citizen (नागरिक)' registration.",
      "Select 'आय प्रमाण पत्र (Income Certificate)', attach Patwari / Sarpanch verification report (if applicable) & self-declaration.",
      "Track Tehsildar digital signature and download online."
    ],
    state_offline_steps: [
      "Visit any Chhattisgarh Choice Centre (CSC) or Tehsil Lok Seva Kendra.",
      "Submit Aadhaar, Ration Card, Patwari Income Report / Self-Declaration and pay ₹30."
    ],
    required_docs_override: ["Aadhaar Card", "Ration Card / B-1 Land Copy (if farmer)", "Patwari / Sarpanch Income Report & Self-Declaration"],
    appointment_available: false,
    office_finder_info: "Visit nearest CG Choice Centre (CSC) or Tehsil Lok Seva Kendra.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-cg-caste",
    document_id: "doc-caste-certificate",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG e-District Portal",
    portal_url: "https://edistrict.cgstate.gov.in/",
    state_fees: "₹30 at Choice Centre / Lok Seva Kendra (Free for Citizen Login)",
    state_processing_time: "15 to 30 Working Days (SDM/Tehsildar approval)",
    state_online_steps: [
      "Visit edistrict.cgstate.gov.in -> Caste Certificate (Social Status).",
      "Upload 1950 (for SC/ST) or 1984 (for OBC) legacy proof (Misal / Adhikar Abhilekh / Father's Caste Certificate) + Vanshavali (Family Tree)."
    ],
    state_offline_steps: [
      "Submit application at Choice Centre / Lok Seva Kendra with Patwari verification, Gram Sabha/Ward resolution, and ancestral record."
    ],
    required_docs_override: ["Aadhaar Card", "Misal / Adhikar Abhilekh / 1950–1984 Ancestral Caste Proof", "Vanshavali (Family Tree)", "Patwari / Sarpanch Report"],
    appointment_available: false,
    office_finder_info: "Visit nearest CG Choice Centre or SDM Lok Seva Kendra.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-cg-domicile",
    document_id: "doc-domicile-certificate",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG e-District (Chhattisgarh Niwas)",
    portal_url: "https://edistrict.cgstate.gov.in/",
    state_fees: "FREE (₹0) on Citizen Login | ₹30 at Choice Centre / Lok Seva Kendra",
    state_processing_time: "15 Working Days under CG Lok Seva Guarantee",
    state_online_steps: [
      "Visit edistrict.cgstate.gov.in -> Select 'मूल निवास प्रमाण पत्र (Domicile Certificate)'.",
      "Upload Aadhaar, Ration Card / B-1 Land Proof / 15-year stay proof / CG School Marksheets, and Self-Declaration."
    ],
    state_offline_steps: ["Apply at nearest Choice Centre (CSC) / Tehsil Lok Seva Kendra with Patwari/Ward Councillor verification."],
    required_docs_override: ["Aadhaar Card", "Ration Card / B-1 Land Copy / 15-Yr Stay Proof", "Patwari / Ward Report & Self-Declaration"],
    appointment_available: false,
    office_finder_info: "CG Choice Centre (CSC) or Tehsil Lok Seva Kendra.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-cg-residence",
    document_id: "doc-residence-certificate",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG e-District Portal",
    portal_url: "https://edistrict.cgstate.gov.in/",
    state_fees: "FREE (₹0) Citizen Login | ₹30 Choice Centre fee",
    state_processing_time: "15 Working Days",
    state_online_steps: ["Log in at edistrict.cgstate.gov.in -> Apply for Residence Certificate -> Upload Aadhaar & address proofs."],
    state_offline_steps: ["Submit form at CG Choice Centre or Tehsil Lok Seva Kendra."],
    required_docs_override: ["Aadhaar Card", "CG Ration Card / Electricity Bill / Rent Agreement", "Self-Declaration"],
    appointment_available: false,
    office_finder_info: "CG Choice Centre (CSC) / Tehsil Office.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-cg-land",
    document_id: "doc-land-records",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG Bhuiyan & Bhunaksha (bhuiyan.cg.nic.in)",
    portal_url: "https://bhuiyan.cg.nic.in/",
    state_fees: "Online B-1 / Khasra view & download: FREE (₹0) | Digitally Signed / Choice Centre printout: nominal ₹15–₹30",
    state_processing_time: "Instant online via Bhuiyan portal",
    state_online_steps: [
      "Visit bhuiyan.cg.nic.in and select 'नागरिक सेवा -> भूमि संबंधी जानकारी (B-1 / P-II)'.",
      "Choose District, Tehsil, Revenue Inspector Circle (RI), Village, and Khasra Number or Owner Name to download B-1 & Khasra P-II."
    ],
    state_offline_steps: ["Obtain Patwari-signed / Choice Centre B-1 & Khasra copy at nearest CG Choice Centre or Tehsil."],
    required_docs_override: ["District, Tehsil, Village & Khasra Number", "Aadhaar (for certified mutation/linking)"],
    appointment_available: false,
    office_finder_info: "Tehsil Office / Patwari / CG Choice Centre.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-cg-ration",
    document_id: "doc-ration-card",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG Khadya Food Portal (khadya.cg.nic.in)",
    portal_url: "https://khadya.cg.nic.in/",
    state_fees: "FREE (₹0) through Municipal Ward / Gram Panchayat (nominal ₹30 at Choice Centre)",
    state_processing_time: "15 to 30 days",
    state_online_steps: [
      "Visit khadya.cg.nic.in -> 'राशनकार्ड हेतु ऑनलाइन आवेदन' or apply through Panchayat / Municipal Food Desk.",
      "Complete Aadhaar e-KYC of Head of Family (senior woman) and all members via Fair Price Shop or Mera eKYC app."
    ],
    state_offline_steps: ["Submit filled CG Ration Card Form with family Aadhaar copies & bank passbook at Gram Panchayat / Nagar Nigam Ward Office."],
    required_docs_override: ["Aadhaar Cards of all family members", "2 Photos of Senior Female Head", "Bank Passbook", "BPL/Antyodaya/Priority Eligibility Proof"],
    appointment_available: false,
    office_finder_info: "Gram Panchayat / Nagar Nigam Ward Office / Choice Centre in Chhattisgarh.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-cg-farmer",
    document_id: "doc-farmer-kisan-id",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG AgriStack & Integrated Kisan Portal",
    portal_url: "https://cgfr.agristack.gov.in/",
    state_fees: "FREE (₹0)",
    state_processing_time: "Instant to 7 working days (Bhuiyan Khasra sync)",
    state_online_steps: [
      "Visit cgfr.agristack.gov.in (or cooperative society portal for MSP Paddy registration).",
      "Log in via Aadhaar OTP, fetch Khasra/B-1 land parcels from CG Bhuiyan, verify ownership, and submit."
    ],
    state_offline_steps: ["Visit PACS (Sahakari Samiti), Village Farmer Camp, or CG Choice Centre with Aadhaar, B-1/Khasra & Rin Pustika."],
    required_docs_override: ["Aadhaar Card", "CG Bhuiyan B-1 & Khasra Copy", "Rin Pustika (Bhu-Adhikar Patra)", "Bank Passbook"],
    appointment_available: false,
    office_finder_info: "Sahakari Samiti (PACS) / Patwari / CG Choice Centre.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-cg-labour",
    document_id: "doc-labour-card",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG Labour Shramev Jayate Portal",
    portal_url: "https://shramevjayate.cg.gov.in/",
    state_fees: "Nominal ₹10–₹30 registration/Choice Centre fee (varies by card category)",
    state_processing_time: "15 to 30 working days",
    state_online_steps: [
      "Visit shramevjayate.cg.gov.in or 'Shramev Jayate' app -> Apply for BOCW (Bhavan evam Anya Sannirman) or Asangathit Karmakar Registration.",
      "Upload Aadhaar, Bank Passbook, Ration Card, and 90-day construction work certificate."
    ],
    state_offline_steps: ["Submit documents at CG Choice Centre (CSC) / Shramik Sahayata Kendra / District Labour Office."],
    required_docs_override: ["Aadhaar Card", "CG Ration Card", "Bank Passbook", "90-Day Construction Work Proof (Sarpanch/Contractor/Employer)"],
    appointment_available: false,
    office_finder_info: "District Labour Office / Choice Centre in Chhattisgarh.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-cg-old-age-pension",
    document_id: "doc-old-age-pension",
    state_name: "Chhattisgarh",
    district_name: "All Districts",
    portal_name: "CG e-District & Social Welfare Pension Portal",
    portal_url: "https://edistrict.cgstate.gov.in/",
    state_fees: "FREE (₹0) at Panchayat / Ward (₹30 at Choice Centre)",
    state_processing_time: "15 to 30 working days",
    state_online_steps: ["Apply via edistrict.cgstate.gov.in or Citizen CSC under Social Welfare Old Age Pension (IGNOAPS / Sukhad Sahara)."],
    state_offline_steps: ["Submit Aadhaar, Age Proof (60+), BPL/Ration Card, and Bank Passbook at Gram Panchayat / Nagar Nigam Ward Office."],
    required_docs_override: ["Aadhaar Card (Age 60+)", "BPL Survey Number / Ration Card", "Bank Passbook", "2 Passport Photos"],
    appointment_available: false,
    office_finder_info: "Gram Panchayat / Janpad / Municipal Corporation Social Welfare Desk, CG.",
    last_verified: "2026-02-22"
  },

  // OTHER KEY STATE PROCEDURES
  {
    id: "proc-mh-income",
    document_id: "doc-income-certificate",
    state_name: "Maharashtra",
    district_name: "All Districts",
    portal_name: "Aaple Sarkar (MahaOnline)",
    portal_url: "https://aaplesarkar.mahaonline.gov.in/",
    state_fees: "₹33.60 online portal charge + ₹10 Court Fee Stamp (₹50–₹60 at Setu Suvidha Kendra)",
    state_processing_time: "15 Working Days under Maharashtra Right to Public Services Act",
    state_online_steps: [
      "Register on aaplesarkar.mahaonline.gov.in -> Revenue Department -> Income Certificate (1-Year or 3-Year).",
      "Upload Mandatory Form-16 / Talathi Income Report, Ration Card, Aadhaar, and Self-Declaration.",
      "Pay ₹33.60 online via UPI/Card and download digitally signed certificate."
    ],
    state_offline_steps: [
      "Visit your Tehsil Setu Suvidha Kendra or Maha e-Seva Kendra with Talathi/Circle Officer report and ID proofs."
    ],
    required_docs_override: ["Aadhaar Card", "Ration Card", "Talathi Income Report / Form 16 / Salary Slip", "Self-Declaration with ₹10 Court Stamp"],
    appointment_available: false,
    office_finder_info: "Visit District Setu Suvidha Kendra or Maha e-Seva Kendra.",
    last_verified: "2026-02-22"
  },
  {
    id: "proc-up-income",
    document_id: "doc-income-certificate",
    state_name: "Uttar Pradesh",
    district_name: "All Districts",
    portal_name: "e-District UP / e-Sathi Citizen Portal",
    portal_url: "https://edistrict.up.gov.in/",
    state_fees: "₹15 via e-Sathi Citizen Login | ₹30 at Jan Seva Kendra (CSC)",
    state_processing_time: "15 to 20 Working Days (after Lekhpal verification)",
    state_online_steps: [
      "Visit edistrict.up.gov.in -> 'Citizen Login (e-Sathi)' and register.",
      "Choose 'आय प्रमाण पत्र', fill family details, upload Photo, Self-Declaration (Swa-Pramanit Ghoshna Patra), and Ration/Electricity bill.",
      "Pay ₹15 online; Lekhpal verifies and Tehsildar issues signed certificate."
    ],
    state_offline_steps: ["Visit nearest Jan Seva Kendra (CSC) with Aadhaar, Photo, and Self-Declaration form."],
    required_docs_override: ["Aadhaar Card", "Passport Photo", "Swa-Pramanit Ghoshna Patra (Self-Declaration)", "Ration Card / Electricity Bill"],
    appointment_available: false,
    office_finder_info: "Locate nearest Jan Seva Kendra at edistrict.up.gov.in.",
    last_verified: "2026-02-22"
  }
];
