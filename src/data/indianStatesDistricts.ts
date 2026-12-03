import { StatePortalInfo } from '../types';

export const INDIAN_STATES_AND_UTS: StatePortalInfo[] = [
  {
    state: "Andhra Pradesh",
    type: "State",
    portalName: "AP Meeseva / Grama Ward Sachivalayam",
    portalUrl: "https://ap.meeseva.gov.in/",
    kendraName: "Grama / Ward Sachivalayam & MeeSeva Centre",
    districts: ["All Districts", "Visakhapatnam", "Vijayawada (NTR)", "Guntur", "Tirupati", "Kurnool", "Kakinada", "Anantapur", "Nellore"],
    feeNote: "₹35 – ₹45 standard Meeseva user charges (varies by certificate)",
    timelineNote: "7 to 15 working days via Tehsildar / MRO verification"
  },
  {
    state: "Arunachal Pradesh",
    type: "State",
    portalName: "Arunachal e-Service",
    portalUrl: "https://eservice.arunachal.gov.in/",
    kendraName: "Jan Suvidha / District Facilitation Centre",
    districts: ["All Districts", "Itanagar Capital Complex", "Tawang", "Papum Pare", "East Siang", "Lower Subansiri", "Changlang"],
    feeNote: "₹20 – ₹50 nominal service charge",
    timelineNote: "15 to 21 working days"
  },
  {
    state: "Assam",
    type: "State",
    portalName: "Sewa Setu Assam (RTPS)",
    portalUrl: "https://sewasetu.assam.gov.in/",
    kendraName: "Arunodoy / CSC / Public Facilitation Centre (PFC)",
    districts: ["All Districts", "Kamrup Metropolitan (Guwahati)", "Dibrugarh", "Jorhat", "Cachar (Silchar)", "Nagaon", "Sonitpur", "Tinsukia"],
    feeNote: "₹30 RTPS portal fee (₹10/page printing at PFC)",
    timelineNote: "7 to 14 days under Assam RTPS Act"
  },
  {
    state: "Bihar",
    type: "State",
    portalName: "RTPS Bihar (ServicePlus)",
    portalUrl: "https://serviceonline.bihar.gov.in/",
    kendraName: "RTPS Counter (Block Office) / Vasudha Kendra",
    districts: ["All Districts", "Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia", "Nalanda", "Begusarai", "Saran"],
    feeNote: "Free online via ServicePlus; nominal CSC fee if applied at Vasudha Kendra",
    timelineNote: "10 working days (normal) / 2–3 days (Tatkal where available)"
  },
  {
    state: "Chhattisgarh",
    type: "State",
    portalName: "CG e-District (Chhattisgarh)",
    portalUrl: "https://edistrict.cgstate.gov.in/",
    kendraName: "Lok Seva Kendra / Choice Centre (CSC)",
    districts: ["All Districts", "Raipur", "Bilaspur", "Durg", "Korba", "Raigarh", "Rajnandgaon", "Bastar (Jagdalpur)", "Surguja (Ambikapur)", "Dhamtari"],
    feeNote: "₹30 Choice Centre / Lok Seva Kendra fee (Free citizen login on CG e-District)",
    timelineNote: "15 working days under Chhattisgarh Lok Seva Guarantee Act"
  },
  {
    state: "Goa",
    type: "State",
    portalName: "Goa Online",
    portalUrl: "https://goaonline.gov.in/",
    kendraName: "Goa Electronic Services / Mamlatdar Office",
    districts: ["All Districts", "North Goa (Panaji)", "South Goa (Margao)"],
    feeNote: "₹20 – ₹100 depending on certificate type",
    timelineNote: "7 to 15 working days"
  },
  {
    state: "Gujarat",
    type: "State",
    portalName: "Digital Gujarat",
    portalUrl: "https://www.digitalgujarat.gov.in/",
    kendraName: "e-Gram Vishwagram Kendra / Jan Seva Kendra",
    districts: ["All Districts", "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Gandhinagar", "Junagadh", "Kutch"],
    feeNote: "₹20 at Jan Seva Kendra; free online citizen application",
    timelineNote: "7 to 15 working days"
  },
  {
    state: "Haryana",
    type: "State",
    portalName: "Antyodaya-SARAL Haryana",
    portalUrl: "https://saralharyana.gov.in/",
    kendraName: "Atal Seva Kendra / Antyodaya SARAL Kendra",
    districts: ["All Districts", "Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar", "Karnal", "Rohtak", "Sonipat", "Panchkula"],
    feeNote: "₹30 SARAL service fee (PPP / Family ID linked)",
    timelineNote: "7 to 15 working days under Right to Service Act"
  },
  {
    state: "Himachal Pradesh",
    type: "State",
    portalName: "e-District Himachal Pradesh",
    portalUrl: "https://edistrict.hp.gov.in/",
    kendraName: "Lok Mitra Kendra (LMK) / Sugam Centre",
    districts: ["All Districts", "Shimla", "Kangra", "Mandi", "Solan", "Kullu", "Hamirpur", "Una", "Bilaspur"],
    feeNote: "₹15 – ₹25 at Lok Mitra Kendra",
    timelineNote: "7 to 15 working days"
  },
  {
    state: "Jharkhand",
    type: "State",
    portalName: "Jharsewa (Jharkhand e-District)",
    portalUrl: "https://jharsewa.jharkhand.gov.in/",
    kendraName: "Pragya Kendra (CSC)",
    districts: ["All Districts", "Ranchi", "East Singhbhum (Jamshedpur)", "Dhanbad", "Bokaro", "Hazaribagh", "Deoghar", "Giridih"],
    feeNote: "₹30 Pragya Kendra processing fee",
    timelineNote: "15 to 30 working days"
  },
  {
    state: "Karnataka",
    type: "State",
    portalName: "Seva Sindhu / Nadakacheri",
    portalUrl: "https://sevasindhu.karnataka.gov.in/",
    kendraName: "Nadakacheri (Atalji Janasnehi Kendra) / KarnatakaOne / GramOne",
    districts: ["All Districts", "Bengaluru Urban", "Mysuru", "Mangaluru (Dakshina Kannada)", "Hubballi-Dharwad", "Belagavi", "Kalaburagi", "Tumakuru"],
    feeNote: "₹25 – ₹40 at Nadakacheri / GramOne",
    timelineNote: "7 to 21 working days under Sakala Services"
  },
  {
    state: "Kerala",
    type: "State",
    portalName: "e-District Kerala",
    portalUrl: "https://edistrict.kerala.gov.in/",
    kendraName: "Akshaya Centre",
    districts: ["All Districts", "Thiruvananthapuram", "Ernakulam (Kochi)", "Kozhikode", "Thrissur", "Kollam", "Kannur", "Malappuram", "Palakkad"],
    feeNote: "₹15 – ₹45 (Akshaya Centre service charge + govt fee)",
    timelineNote: "5 to 15 working days via Village Officer"
  },
  {
    state: "Madhya Pradesh",
    type: "State",
    portalName: "MP e-District",
    portalUrl: "https://mpedistrict.gov.in/",
    kendraName: "Lok Seva Kendra (LSK) / MPOnline Kiosk",
    districts: ["All Districts", "Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Rewa", "Satna", "Dewas", "Chhindwara"],
    feeNote: "₹40 at Lok Seva Kendra (Free directly on MP e-District portal with Samagra/Aadhaar)",
    timelineNote: "3 to 7 working days under MP Lok Seva Guarantee Adhiniyam"
  },
  {
    state: "Maharashtra",
    type: "State",
    portalName: "Aaple Sarkar (MahaOnline)",
    portalUrl: "https://aaplesarkar.mahaonline.gov.in/",
    kendraName: "Setu Suvidha Kendra / Maha e-Seva Kendra",
    districts: ["All Districts", "Mumbai City", "Mumbai Suburban", "Pune", "Nagpur", "Thane", "Nashik", "Chhatrapati Sambhajinagar", "Kolhapur", "Solapur"],
    feeNote: "₹33.60 online portal fee + applicable court stamp fee (varies at Setu Kendra)",
    timelineNote: "15 working days under Maharashtra Right to Public Services Act"
  },
  {
    state: "Manipur",
    type: "State",
    portalName: "e-District Manipur",
    portalUrl: "https://edistrict.manipur.gov.in/",
    kendraName: "Common Service Centre (CSC)",
    districts: ["All Districts", "Imphal West", "Imphal East", "Thoubal", "Bishnupur", "Churachandpur", "Senapati"],
    feeNote: "₹20 – ₹50 nominal fee",
    timelineNote: "15 working days"
  },
  {
    state: "Meghalaya",
    type: "State",
    portalName: "Meghalaya e-District",
    portalUrl: "https://edistrict.meghalaya.gov.in/",
    kendraName: "Common Service Centre (CSC) / DC Office",
    districts: ["All Districts", "East Khasi Hills (Shillong)", "West Garo Hills (Tura)", "Ri-Bhoi", "West Jaintia Hills"],
    feeNote: "₹20 – ₹50 nominal fee",
    timelineNote: "10 to 15 working days"
  },
  {
    state: "Mizoram",
    type: "State",
    portalName: "Mizoram e-District",
    portalUrl: "https://edistrict.mizoram.gov.in/",
    kendraName: "Common Service Centre (CSC)",
    districts: ["All Districts", "Aizawl", "Lunglei", "Champhai", "Kolasib", "Serchhip"],
    feeNote: "₹20 – ₹30 nominal fee",
    timelineNote: "7 to 15 working days"
  },
  {
    state: "Nagaland",
    type: "State",
    portalName: "Nagaland e-District",
    portalUrl: "https://edistrict.nagaland.gov.in/",
    kendraName: "Common Service Centre (CSC) / DC Office",
    districts: ["All Districts", "Kohima", "Dimapur", "Mokokchung", "Tuensang", "Mon"],
    feeNote: "₹20 – ₹50 nominal fee",
    timelineNote: "15 working days"
  },
  {
    state: "Odisha",
    type: "State",
    portalName: "e-District Odisha",
    portalUrl: "https://edistrict.odisha.gov.in/",
    kendraName: "Mo Seba Kendra / CSC / Tahasil Office",
    districts: ["All Districts", "Khordha (Bhubaneswar)", "Cuttack", "Ganjam", "Puri", "Sambalpur", "Sundargarh", "Balasore", "Mayurbhanj"],
    feeNote: "₹30 Mo Seba Kendra fee (Free for citizen online login for select certificates)",
    timelineNote: "15 working days under ORTPS Act"
  },
  {
    state: "Punjab",
    type: "State",
    portalName: "Connect Punjab / e-Sewa Punjab",
    portalUrl: "https://esewa.punjab.gov.in/",
    kendraName: "Sewa Kendra",
    districts: ["All Districts", "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "SAS Nagar (Mohali)", "Bathinda", "Hoshiarpur"],
    feeNote: "₹50 – ₹100 Sewa Kendra facilitation fee",
    timelineNote: "7 to 15 working days"
  },
  {
    state: "Rajasthan",
    type: "State",
    portalName: "e-Mitra / SSO Rajasthan",
    portalUrl: "https://sso.rajasthan.gov.in/",
    kendraName: "e-Mitra Kiosk",
    districts: ["All Districts", "Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar", "Bhilwara", "Sikar"],
    feeNote: "₹50 e-Mitra token & processing fee",
    timelineNote: "7 to 15 working days"
  },
  {
    state: "Sikkim",
    type: "State",
    portalName: "Sikkim e-Services",
    portalUrl: "https://sikkim.gov.in/",
    kendraName: "District Administrative Centre / CSC",
    districts: ["All Districts", "Gangtok", "Namchi", "Gyalshing", "Mangan"],
    feeNote: "Nominal state fee (₹20 – ₹50)",
    timelineNote: "15 working days"
  },
  {
    state: "Tamil Nadu",
    type: "State",
    portalName: "TNeGA / TN e-Sevai",
    portalUrl: "https://www.tnesevai.tn.gov.in/",
    kendraName: "e-Sevai Maiyam (TACTV / CSC)",
    districts: ["All Districts", "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Vellore", "Erode"],
    feeNote: "₹60 at e-Sevai Maiyam",
    timelineNote: "7 to 15 working days via VAO & Tahsildar"
  },
  {
    state: "Telangana",
    type: "State",
    portalName: "TS MeeSeva",
    portalUrl: "https://ts.meeseva.telangana.gov.in/",
    kendraName: "MeeSeva Centre",
    districts: ["All Districts", "Hyderabad", "Rangareddy", "Medchal-Malkajgiri", "Warangal", "Karimnagar", "Nizamabad", "Khammam"],
    feeNote: "₹35 – ₹45 at MeeSeva Centre",
    timelineNote: "7 to 15 working days"
  },
  {
    state: "Tripura",
    type: "State",
    portalName: "e-District Tripura",
    portalUrl: "https://edistrict.tripura.gov.in/",
    kendraName: "CSC / Tathya Mitra Kendra",
    districts: ["All Districts", "West Tripura (Agartala)", "South Tripura", "North Tripura", "Dhalai", "Gomati"],
    feeNote: "₹20 – ₹40 nominal charge",
    timelineNote: "15 working days"
  },
  {
    state: "Uttar Pradesh",
    type: "State",
    portalName: "e-District UP / e-Sathi",
    portalUrl: "https://edistrict.up.gov.in/",
    kendraName: "Jan Seva Kendra (CSC) / Lokvani",
    districts: ["All Districts", "Lucknow", "Varanasi", "Kanpur Nagar", "Prayagraj", "Agra", "Ghaziabad", "Gautam Buddha Nagar (Noida)", "Meerut", "Gorakhpur"],
    feeNote: "₹15 via e-Sathi Citizen Login; ₹30 at Jan Seva Kendra",
    timelineNote: "15 to 20 working days via Lekhpal & Tehsildar verification"
  },
  {
    state: "Uttarakhand",
    type: "State",
    portalName: "Apuni Sarkar (e-Services Uttarakhand)",
    portalUrl: "https://eservices.uk.gov.in/",
    kendraName: "CSC / e-District Centre",
    districts: ["All Districts", "Dehradun", "Haridwar", "Nainital", "Udham Singh Nagar", "Almora", "Tehri Garhwal", "Pauri Garhwal"],
    feeNote: "₹30 standard citizen portal / CSC fee",
    timelineNote: "15 working days"
  },
  {
    state: "West Bengal",
    type: "State",
    portalName: "WB e-District 2.0",
    portalUrl: "https://edistrict.wb.gov.in/",
    kendraName: "Bangla Sahayata Kendra (BSK) / Tathya Mitra",
    districts: ["All Districts", "Kolkata", "Howrah", "North 24 Parganas", "South 24 Parganas", "Darjeeling", "Hooghly", "Paschim Bardhaman", "Murshidabad"],
    feeNote: "Free at Bangla Sahayata Kendra (BSK) and citizen portal",
    timelineNote: "15 to 30 working days"
  },
  {
    state: "Andaman and Nicobar Islands",
    type: "Union Territory",
    portalName: "e-District A&N Islands",
    portalUrl: "https://edistrict.andaman.gov.in/",
    kendraName: "CSC / e-Dweep Kendra",
    districts: ["All Districts", "South Andaman (Port Blair)", "North and Middle Andaman", "Nicobar"],
    feeNote: "₹20 nominal charge",
    timelineNote: "15 working days"
  },
  {
    state: "Chandigarh",
    type: "Union Territory",
    portalName: "e-Sampark Chandigarh",
    portalUrl: "https://sampark.chd.nic.in/",
    kendraName: "Sampark Centre",
    districts: ["All Districts", "Chandigarh"],
    feeNote: "₹25 – ₹50 at Sampark Centre",
    timelineNote: "7 to 15 working days"
  },
  {
    state: "Dadra and Nagar Haveli and Daman and Diu",
    type: "Union Territory",
    portalName: "DNH & DD e-District",
    portalUrl: "https://daman.nic.in/",
    kendraName: "Sugam / CSC Centre",
    districts: ["All Districts", "Daman", "Diu", "Dadra and Nagar Haveli (Silvassa)"],
    feeNote: "₹20 nominal charge",
    timelineNote: "15 working days"
  },
  {
    state: "Delhi",
    type: "Union Territory",
    portalName: "e-District Delhi",
    portalUrl: "https://edistrict.delhigovt.nic.in/",
    kendraName: "SDM Office / Doorstep Delivery (1076)",
    districts: ["All Districts", "Central Delhi", "New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "North West Delhi", "South West Delhi"],
    feeNote: "Free online via e-District Delhi; ₹50 if using Doorstep Delivery",
    timelineNote: "14 working days via SDM verification"
  },
  {
    state: "Jammu and Kashmir",
    type: "Union Territory",
    portalName: "JanSugam (J&K ServicePlus)",
    portalUrl: "https://jansugam.jk.gov.in/",
    kendraName: "Khidmat Centre (CSC)",
    districts: ["All Districts", "Srinagar", "Jammu", "Anantnag", "Baramulla", "Udhampur", "Kathua"],
    feeNote: "₹20 – ₹30 at Khidmat Centre",
    timelineNote: "15 working days under PSGA"
  },
  {
    state: "Ladakh",
    type: "Union Territory",
    portalName: "Ladakh e-District / ServicePlus",
    portalUrl: "https://ladakh.nic.in/",
    kendraName: "CSC / Tehsil Office",
    districts: ["All Districts", "Leh", "Kargil"],
    feeNote: "Nominal service fee",
    timelineNote: "15 to 21 working days"
  },
  {
    state: "Lakshadweep",
    type: "Union Territory",
    portalName: "Lakshadweep e-District",
    portalUrl: "https://lakshadweep.gov.in/",
    kendraName: "CSC / Island Sub-Division Office",
    districts: ["All Districts", "Kavaratti", "Agatti", "Minicoy"],
    feeNote: "Nominal service fee",
    timelineNote: "15 working days"
  },
  {
    state: "Puducherry",
    type: "Union Territory",
    portalName: "e-District Puducherry",
    portalUrl: "https://edistrict.py.gov.in/",
    kendraName: "CSC / Taluk Office",
    districts: ["All Districts", "Puducherry", "Karaikal", "Mahe", "Yanam"],
    feeNote: "₹20 – ₹30 nominal fee",
    timelineNote: "7 to 15 working days"
  }
];

export function getStatePortalInfo(stateName: string): StatePortalInfo | undefined {
  return INDIAN_STATES_AND_UTS.find(s => s.state.toLowerCase() === stateName.toLowerCase());
}
