export interface AppFeatureSeed {
  id: string;
  name: string;
  category: string;
  description: string;
  purpose: string;
  page_name: string;
  navigation_route: string;
  how_to_access: string;
  steps: string[];
  required_info: string;
  login_required: boolean;
  is_functional: boolean;
  notes?: string;
}

export interface AiKnowledgeFaqSeed {
  id: string;
  topic: string;
  question: string;
  answer: string;
  related_route: string;
}

export const INITIAL_APP_FEATURES_SEED: AppFeatureSeed[] = [
  {
    id: "feat-home-dashboard",
    name: "Home Dashboard & Portal Overview",
    category: "Core Navigation",
    description: "Main landing portal displaying live counts of verified Central & State schemes, 35 welfare sectors, quick access to Eligibility Checker, Schemes Directory, and the Document Kaise Banwayein banner.",
    purpose: "Give citizens a single starting point to check eligibility, browse schemes by category, or jump into document guides.",
    page_name: "Home",
    navigation_route: "home",
    how_to_access: "Click 'Home' in the top navigation bar or click the SchemeSetu logo at the top-left.",
    steps: [
      "Open the Home tab from the top navigation bar.",
      "Click 'Check My Eligibility' to launch the personal eligibility wizard, or 'Explore All Schemes' to open the directory.",
      "Scroll to 'Explore Welfare Categories' and click any of the 8 featured sector cards or 35 category chips to filter schemes immediately.",
      "Use the 'DOCUMENT KAISE BANWAYEIN' section card near the bottom to open the Document Information Centre."
    ],
    required_info: "None required.",
    login_required: false,
    is_functional: true,
    notes: "Primary overview portal."
  },
  {
    id: "feat-eligibility-checker",
    name: "Eligibility Checker & Personalized Results",
    category: "Government Schemes",
    description: "Interactive questionnaire that evaluates a citizen's age, annual household income, state, gender, social category, occupation, and landholding against all verified Central and State schemes.",
    purpose: "Automatically filter thousands of government schemes to show which schemes you qualify for right now.",
    page_name: "Check Eligibility / Results Dashboard",
    navigation_route: "questionnaire",
    how_to_access: "Click 'Check Eligibility' in the top navigation bar or 'Check My Eligibility' on the Home Hero section.",
    steps: [
      "Open the 'Check Eligibility' tab.",
      "Enter your State/UT, Age, Annual Family Income, Gender, Social Category (General/OBC/SC/ST/EWS), and Occupation (Farmer, Student, Woman, Business, Senior Citizen, etc.).",
      "Submit the form to view your personalized Results Dashboard categorized into Eligible, More Info Required, and Not Eligible schemes.",
      "Click any matched scheme to inspect full benefits, required documents, and save it to your Application Tracker."
    ],
    required_info: "State/UT, Age, Annual Income, Gender, Social Category, Occupation (optional land acres).",
    login_required: false,
    is_functional: true,
    notes: "No account or login needed."
  },
  {
    id: "feat-scheme-directory",
    name: "Government Schemes Directory, State Filter & Comparison",
    category: "Government Schemes",
    description: "Searchable directory of Central and all 28 States + 8 UT welfare schemes with State/UT filter, State-Only toggle, 35 Categories, Age/Gender/Income/Beneficiary Role filters, Scheme Comparison (up to 3 schemes side-by-side), Recently Viewed list, and detailed modals.",
    purpose: "Discover, filter by state or category, compare benefits/documents, and bookmark welfare schemes inside Scheme Setu.",
    page_name: "All Schemes Directory",
    navigation_route: "directory",
    how_to_access: "Click 'All Schemes' in the top navigation bar or select any category card on the Home page.",
    steps: [
      "Open 'All Schemes' from the top navigation bar.",
      "Use the search bar for keywords (e.g. 'scholarship', 'PM-KISAN', 'housing') or pick your State (e.g. 'Chhattisgarh') in the State/UT quick explorer or filter dropdown.",
      "Optionally toggle 'Only Selected State Schemes', choose a Category (e.g. 'Education and Scholarships'), Occupation/Role, Income limit, or Application Status, and click Apply Filters.",
      "Click any scheme card to open the full Scheme Detail modal with eligibility summary, benefits, required documents, FAQs, and official application steps, or click 'Compare' to compare schemes side-by-side."
    ],
    required_info: "Optional keyword, State/UT, Category, Income, Age, or Beneficiary group.",
    login_required: false,
    is_functional: true,
    notes: "Supports paginated browsing and multi-language card/detail translation."
  },
  {
    id: "feat-document-centre",
    name: "Document Information Centre (Document Kaise Banwayein)",
    category: "Government Documents",
    description: "Comprehensive repository of Indian Government Document & Certificate guides including Aadhaar Card, PAN Card, Voter ID, Ration Card, Caste Certificate, Income Certificate, Domicile Certificate, Birth/Death Certificate, EWS, UDID, Labour/e-Shram Card, Ayushman Card, Driving Licence, Passport, and Land Records.",
    purpose: "Give citizens verified 20-point step-by-step instructions, interactive checklists, 8-step progress tracking, sample previews, YouTube video tutorials, fees, timelines, and state/district rules inside Scheme Setu.",
    page_name: "Document Guide",
    navigation_route: "documents",
    how_to_access: "Click 'Document Guide' in the top navigation bar or click the 'DOCUMENT KAISE BANWAYEIN' banner card on the Home page.",
    steps: [
      "Open 'Document Guide' from the top navigation bar.",
      "Search by document name or purpose (e.g. 'Aadhaar Card', 'PAN Card', 'Caste Certificate', 'scholarship'), or filter by State/District and Procedure Type (New, Correction, Renewal, Duplicate).",
      "Click any document card to open its full 20-point Document Detail Page inside Scheme Setu.",
      "Use the interactive document checklist, check off your 8-step application progress, watch the embedded YouTube tutorial, inspect the sample preview, and view State/District rules."
    ],
    required_info: "Optional State, District, Document name, or procedure type (New / Correction / Renewal / Duplicate).",
    login_required: false,
    is_functional: true,
    notes: "Includes Aadhaar Card Guide, PAN Card Guide, and 1,000+ document/state variations."
  },
  {
    id: "feat-appointment-guidance",
    name: "In-App Assistance Appointment Booking & Official Slot Guidance",
    category: "Appointments & Offices",
    description: "Book, view, reschedule, and cancel in-app Citizen Assistance Appointments for any Government Scheme or Document directly at a chosen Government Office, Seva Kendra, or CSC. Generates a persistent booking reference ID stored in Scheme Setu's database alongside verified guidance on when official biometric slots (like UIDAI Aadhaar Seva Kendra or Passport Seva) also require statutory portal confirmation.",
    purpose: "Let citizens select a nearby office from the Office Finder or AI Assistant and schedule an in-app assistance visit, manage dates/slots inside Tracker -> Appointments, and receive instant confirmation notifications.",
    page_name: "Appointment Booking Modal & Tracker -> My Office Appointments",
    navigation_route: "tracker",
    how_to_access: "Select an office inside any Scheme Office Finder, Document Office Finder, or AI Assistant office card and click 'Book Appointment', or open 'Tracker' -> 'My Office Appointments' (or Citizen Services -> Office Appointments).",
    steps: [
      "Locate your nearest relevant office for a Scheme or Document via Scheme Detail -> 'Find Nearest Office', Document Detail -> 'Government Office Finder', or by asking the AI Assistant.",
      "Click 'Select Office' and then 'Book Appointment' on the office card (or ask the AI Assistant to book an appointment).",
      "Enter your name, phone number, preferred date, and time slot to receive an instant Scheme Setu Booking Reference ID.",
      "Open 'Tracker' -> 'My Office Appointments' anytime to reschedule or cancel your booking, and note that statutory biometric services (e.g., UIDAI Aadhaar or Passport Seva) also provide official .gov.in portal links on the Document page."
    ],
    required_info: "Selected Office, Scheme or Document context, Applicant Name, 10-digit Phone, Preferred Date & Slot.",
    login_required: false,
    is_functional: true,
    notes: "Fully persisted in SQLite (office_appointments); statutory government biometric portals are also linked honestly where required."
  },
  {
    id: "feat-office-finder",
    name: "Nearby Government Office & Service Centre Finder (Schemes + Documents)",
    category: "Appointments & Offices",
    description: "Interactive Google Maps + Indian Postal PIN Code + GPS locator available inside Scheme Detail modals, Document Detail pages, Citizen Services Hub, and inline inside the AI Assistant chat. Automatically maps each scheme's department/category (or document type) to the right government office (DSWO/Pension Cell, Agriculture Office, DEO, District Hospital/CMO, BDO/Municipal Office, Tehsil/Lok Seva Kendra, Aadhaar Kendra, etc.) and displays office name, complete address, distance (km), verified phone, opening hours, directions, Select Office, and Book Appointment.",
    purpose: "Help citizens locate the exact relevant physical government office near their GPS location, State/District, City, or 6-digit PIN code without leaving Scheme Setu.",
    page_name: "Scheme Office Finder / Document Office Finder / AI Assistant Inline Map",
    navigation_route: "services",
    how_to_access: "Click 'Find Nearest Office' on any Scheme card/modal, scroll to 'Government Office Finder' in any Document Guide, open Citizen Services -> 'Nearby Government Office & PIN Finder', or ask the AI Assistant for the nearest office.",
    steps: [
      "Choose a scheme (e.g., Old Age Pension or PM-KISAN) or a document (e.g., Aadhaar Card or Caste Certificate), or open Citizen Services -> Office Finder.",
      "Click 'Use GPS Location', enter your City/Town or State & District, or enter your 6-digit Indian PIN code (verified via India Post).",
      "Inspect nearby matching offices plotted on Google Maps with complete address, distance (km), verified contact info, opening hours, and directions link.",
      "Click 'Select Office' or 'Book Appointment' directly from the office card."
    ],
    required_info: "Scheme/Document context (optional) plus GPS permission, City/State/District, or 6-digit Indian PIN code.",
    login_required: false,
    is_functional: true,
    notes: "Powered by Google Maps Platform (Maps JS API, Places API New, Advanced Markers) and India Post PIN verification (/api/documents/pincode/:pin)."
  },
  {
    id: "feat-video-guides",
    name: "Embedded YouTube Video Tutorials & Document Sample Previews",
    category: "Government Documents",
    description: "Inside every Document Detail Page, citizens can watch verified embedded YouTube walkthrough tutorials and inspect sample visual previews showing what an official document/certificate looks like.",
    purpose: "Make complex application steps easy to understand visually in Hindi/English/regional context.",
    page_name: "Document Detail Page -> Video Tutorial & Sample Preview",
    navigation_route: "documents",
    how_to_access: "Open 'Document Guide' -> select any document -> view the embedded Sample Preview and Video Tutorial section.",
    steps: [
      "Open 'Document Guide' and choose a document guide.",
      "Check the 'Official Document Sample Preview' card to verify layout and key fields.",
      "Scroll to the 'Step-by-Step Video Tutorial' card (or click 'Watch Tutorial' at the top) to play the embedded video guide inside Scheme Setu."
    ],
    required_info: "None required.",
    login_required: false,
    is_functional: true
  },
  {
    id: "feat-saved-tracker",
    name: "Saved Schemes & Application Tracker",
    category: "Application Tracking",
    description: "Dedicated tracker storing bookmarked government schemes in SQLite, letting citizens update progress stages (Interested, Documents Pending, Ready to Apply, Applied, Under Review, Approved, Rejected) and save their official Application Reference Number.",
    purpose: "Keep track of schemes you plan to apply for and record your submission reference numbers in one place inside Scheme Setu.",
    page_name: "Application Tracker",
    navigation_route: "tracker",
    how_to_access: "Click 'Tracker' (bookmark icon) in the top navigation bar.",
    steps: [
      "Save any scheme from Results Dashboard, All Schemes Directory, or Scheme Detail Modal by clicking the Bookmark / Save button.",
      "Open the 'Tracker' tab in the top navigation bar to view all saved schemes.",
      "Click 'Update Status' on any saved scheme card to change your progress stage (e.g. Applied, Under Review, Approved) and record your official Application Reference Number.",
      "Note: Scheme Setu stores your personal notes/reference ID cleanly for tracking; live official backend status checks happen on the scheme's official government portal."
    ],
    required_info: "At least one bookmarked scheme; optional Application Reference Number.",
    login_required: false,
    is_functional: true
  },
  {
    id: "feat-language-settings",
    name: "Multilingual Language Settings (32+ Languages)",
    category: "Settings & Accessibility",
    description: "Built-in language switcher supporting 32+ Indian and global languages (English, Hindi, Chhattisgarhi, Bengali, Telugu, Marathi, Tamil, Gujarati, Urdu, Kannada, Odia, Malayalam, Punjabi, Assamese, Maithili, Santali, Kashmiri, Nepali, Sindhi, Dogri, Konkani, Manipuri, Bodo, Sanskrit, and more), translating UI labels, schemes, and document guides.",
    purpose: "Let every citizen browse the entire app, schemes, documents, and AI guidance in their preferred native language.",
    page_name: "Top Navigation Bar Language Selector / AI Header / Document Guide",
    navigation_route: "language-settings",
    how_to_access: "Use the language dropdown selector in the top-right of the navigation bar, inside Document Guide filters, or inside the AI Assistant header.",
    steps: [
      "Look at the top-right corner of the Scheme Setu navigation bar (next to the golden AI Assistant button).",
      "Click the language dropdown menu and select your preferred language (for example Hindi, Chhattisgarhi, Marathi, Tamil, etc.).",
      "The interface, scheme cards, document guides, and AI Assistant responses automatically switch and persist across reloads."
    ],
    required_info: "None required.",
    login_required: false,
    is_functional: true,
    notes: "Persists automatically in localStorage and SQLite (/api/user/language)."
  },
  {
    id: "feat-ai-assistant",
    name: "Scheme Setu AI Assistant (Chat, Voice Input, TTS & Live Voice AI)",
    category: "AI Assistant",
    description: "Context-aware multilingual AI assistant inside Scheme Setu supporting streaming text chat, Voice Input microphone transcription, Listen/Text-to-Speech playback, real-time two-way Live Voice AI conversations, Live Speech-to-Speech Translation, Saved Conversation History, and direct in-app feature navigation.",
    purpose: "Help citizens understand Scheme Setu features, find eligible schemes, follow document guides, locate nearby offices, and navigate inside the app.",
    page_name: "AI Assistant Modal",
    navigation_route: "ai-assistant",
    how_to_access: "Click the golden 'AI Assistant' button on the top-right of the navigation bar from any page.",
    steps: [
      "Click 'AI Assistant' in the top navigation bar.",
      "Choose 'SchemeSetu & Document AI Assistant' for text/voice chat, 'Live Voice AI' for real-time two-way spoken conversation, or 'Live Voice Translate' for speech translation.",
      "Type your question or tap the Microphone button to speak, select any language in the modal header, listen to answers with 'Listen', or click AI navigation buttons to open Scheme Setu pages directly."
    ],
    required_info: "Question related to Government Schemes, Government Documents, or Scheme Setu features.",
    login_required: false,
    is_functional: true
  },
  {
    id: "feat-admin-panel",
    name: "Admin Panel (Schemes, Documents & AI Knowledge Base)",
    category: "Administration",
    description: "Administrative management console with three workspaces: Government Schemes Admin (add/import CSV & JSON schemes, detect/deduplicate duplicates), Document Kaise Banwayein Admin (add/edit/verify document guides, state/district procedures & translations), and AI Knowledge Base Admin (manage indexed features, FAQs, rebuild knowledge index, and test AI responses).",
    purpose: "Allow administrators to maintain accurate schemes, document procedures, state portals, and Scheme Setu AI knowledge.",
    page_name: "Admin Panel",
    navigation_route: "admin",
    how_to_access: "Click 'Admin' in the top navigation bar.",
    steps: [
      "Open the 'Admin' tab from the top navigation bar.",
      "Switch between 'Government Schemes Admin', 'Document Kaise Banwayein Admin', and 'AI Knowledge Base'.",
      "Add or edit verified records, import CSV/JSON scheme datasets, add state/district overrides, or update AI feature instructions and test AI outputs."
    ],
    required_info: "Admin details for schemes, document guides, or AI feature entries (optional admin passcode if configured by server owner).",
    login_required: false,
    is_functional: true
  },
  {
    id: "feat-citizen-services",
    name: "Citizen Services Hub",
    category: "Core Navigation",
    description: "Central Citizen Services directory inside Scheme Setu organizing Eligibility Checker, Nearby Government Office & PIN Finder, Saved Schemes & Application Tracker, Scheme Comparison, Multilingual Support (32+ Languages), PWA Offline Access, and Scheme Setu AI & Live Voice Assistant.",
    purpose: "Give citizens one structured desk to launch every utility, verification check, and guidance workflow in Scheme Setu.",
    page_name: "Citizen Services",
    navigation_route: "services",
    how_to_access: "Click 'Citizen Services' in the top navigation bar or scroll to the Citizen Services showcase on Home.",
    steps: [
      "Open 'Citizen Services' in the top navigation bar.",
      "Select the service you need—Eligibility Checker, Saved Schemes Tracker, Government Office & PIN Finder, Language Settings, or Scheme Setu AI Assistant.",
      "Launch directly into any tool with your saved schemes and optional Citizen Profile intact."
    ],
    required_info: "None required.",
    login_required: false,
    is_functional: true,
    notes: "Primary portal organizing citizen tools."
  },
  {
    id: "feat-about-portal",
    name: "About Scheme Setu & Official Data Standards",
    category: "Core Navigation",
    description: "Dedicated About portal explaining Scheme Setu's mission, verified Central + 36 States/UTs scheme coverage, official .gov.in source transparency, citizen privacy principles, verified national portal links, and Admin Verification Console access.",
    purpose: "Provide transparency on how Scheme Setu verifies schemes/documents and link citizens safely to official government portals.",
    page_name: "About",
    navigation_route: "about",
    how_to_access: "Click 'About' in the top navigation bar.",
    steps: [
      "Open 'About' from the top navigation bar.",
      "Review our verification methodology, official .gov.in portal directory, and privacy safeguards.",
      "Administrators can open the Admin Verification Console directly from the bottom of the About page."
    ],
    required_info: "None required.",
    login_required: false,
    is_functional: true
  },
  {
    id: "feat-citizen-auth",
    name: "Citizen Sign In, Registration & Profile Prefill",
    category: "Settings & Accessibility",
    description: "Optional citizen account registration and sign-in stored in Scheme Setu's database with profile fields (State, District, Age, Gender, Category, Occupation, Annual Income) that can pre-fill the Eligibility Checker with one click.",
    purpose: "Let returning citizens store their demographic profile cleanly while preserving full guest access without requiring login.",
    page_name: "Sign in / Profile Modal",
    navigation_route: "home",
    how_to_access: "Click 'Sign in' (or your profile name) in the top-right header.",
    steps: [
      "Click 'Sign in' in the top-right navigation bar.",
      "Choose 'Create Account' to register or 'Sign In' with your email and password.",
      "Update your State, District, Age, Gender, Category, Occupation, or Annual Income anytime and click 'Check Eligibility Using My Profile' to auto-fill the questionnaire."
    ],
    required_info: "Full Name, Email, and Password for registration; demographic details optional.",
    login_required: false,
    is_functional: true,
    notes: "Optional convenience account; all portals work for guests too."
  },
  {
    id: "feat-pwa-install",
    name: "Install Scheme Setu App (PWA & Offline Indicator)",
    category: "Settings & Accessibility",
    description: "Progressive Web App install button in the top Navbar (when browser install prompt is available) plus browser 'Add to Home Screen' support and offline connectivity indicator.",
    purpose: "Allow mobile and desktop users to install Scheme Setu like a native app and see cached guides even on weak connections.",
    page_name: "Top Navbar Install Button / Mobile Browser Menu",
    navigation_route: "home",
    how_to_access: "Click 'Install App' / 'Download App' in the top Navbar if visible, or open Chrome/Safari browser menu -> 'Add to Home Screen' / 'Install app'.",
    steps: [
      "Look for the 'Download App' / 'Install' button in the top navigation bar when supported by your browser.",
      "If not visible, open your mobile browser's 3-dot menu (Chrome) or Share menu (Safari) and tap 'Install app' or 'Add to Home Screen'."
    ],
    required_info: "Supported browser (Chrome, Edge, Safari).",
    login_required: false,
    is_functional: true
  },
  {
    id: "feat-notifications-center",
    name: "Citizen Notifications Center",
    category: "Settings & Accessibility",
    description: "Live top-header notification bell and drawer storing appointment confirmations, reschedules, cancellations, saved scheme status updates, and system alerts persisted in SQLite.",
    purpose: "Keep citizens updated inside Scheme Setu on all their bookings, saved schemes, and status changes without leaving the app.",
    page_name: "Header Notifications Bell Drawer",
    navigation_route: "notifications",
    how_to_access: "Click the Bell icon in the top navigation bar next to 'Ask AI'.",
    steps: [
      "Click the Gold Bell icon in the top navigation bar (shows unread count badge).",
      "Inspect appointment confirmations, status alerts, or scheme tracker updates.",
      "Click any notification to mark it read and jump straight to your Tracker or Appointments."
    ],
    required_info: "None required.",
    login_required: false,
    is_functional: true
  }
];

export const INITIAL_AI_KNOWLEDGE_FAQS: AiKnowledgeFaqSeed[] = [
  {
    id: "faq-portals-count",
    topic: "Scheme Setu Portals",
    question: "Scheme Setu mein kitne portals ya sections hain?",
    answer: "Scheme Setu mein 5 main top navigation portals hain: (1) Home (Smart Search, Popular Categories, Scheme Explorer preview, Document Spotlight, aur Citizen Services), (2) Government Schemes (4,700+ Central/State schemes filter, comparison aur Find Nearest Office), (3) Documents (1,000+ document guides, Aadhaar/PAN, video tutorials, checklists aur Nearby Government Office Finder), (4) Citizen Services (Eligibility Checker, Saved Schemes & Application Tracker, Office & PIN Finder, Office Appointments & Bookings, Voice AI aur Language tools), aur (5) About (verified .gov.in standards, privacy policy aur Admin Console) — saath hi header mein Notifications Bell, Sign in / Profile aur 32+ Languages selector bhi maujood hain.",
    related_route: "home"
  },
  {
    id: "faq-appointment-booking",
    topic: "Appointments & Rescheduling",
    question: "Appointment kaise book, cancel ya reschedule karun?",
    answer: "Scheme Setu mein aap kisi bhi Government Scheme ya Document ke liye apna nazdeeki office select karke in-app Assistance Appointment book kar sakte hain! Bas Scheme Detail ya Document Page par 'Find Nearest Office' kholen (ya AI Assistant se poochhen), office par 'Book Appointment' dabayein, aur apna naam, phone, date aur time slot chunein — aapko turant Booking Reference ID aur Notification mil jayegi. Reschedule ya Cancel karne ke liye 'Tracker' -> 'My Office Appointments' kholen. Note: Aadhaar biometric ya Passport jaise statutory slots ke liye official .gov.in portal link bhi Document page par diya gaya hai.",
    related_route: "tracker"
  },
  {
    id: "faq-scheme-nearest-office",
    topic: "Nearest Government Office for a Scheme",
    question: "Kisi bhi government scheme ke liye nearest government office ka location kaise dhundhein?",
    answer: "Kisi bhi scheme (jaise Old Age Pension, PM-KISAN, Ayushman Bharat, PMAY ya Scholarship) ka detail modal kholkar 'Find Nearest Office' button dabayein, ya seedhe Scheme Setu AI Assistant se poochhen (jaise 'Mujhe is scheme ke liye nearest office chahiye'). AI aur Office Finder us scheme ke verified Department (jaise Pension ke liye District Social Welfare Office, Krishi ke liye Agriculture Office, ya Lok Seva Kendra/CSC) ko pehchankar aapke GPS, City/District, ya 6-digit PIN code se nazdeeki offices ki poori list, distance (km), address, phone aur Google Map dikhate hain.",
    related_route: "services"
  },
  {
    id: "faq-login-profile-notifications",
    topic: "User Profile, Sign In & Notifications",
    question: "Kya Scheme Setu mein login, user profile aur notifications section hai?",
    answer: "Haan! Top-right header mein Notifications Bell icon hai jahan aapke Appointment confirmations aur Tracker updates dikhte hain, aur saath hi optional 'Sign in / Profile' button diya gaya hai jahan aap free citizen account register ya login karke apna State, District, Age, Gender, Social Category, Occupation aur Annual Income save kar sakte hain — aur ek click mein Eligibility Checker pre-fill kar sakte hain.",
    related_route: "services"
  },
  {
    id: "faq-change-language",
    topic: "Language Settings",
    question: "Scheme Setu mein app ki language kaise change karun?",
    answer: "Top navigation bar ke right side mein Language dropdown menu click karein aur Hindi, English, Chhattisgarhi, Marathi, Bengali, Tamil ya kisi bhi 32+ language ko select karein. Aap Document Guide ke filter panel aur AI Assistant ke header dropdown se bhi turant language badal sakte hain.",
    related_route: "language-settings"
  }
];
