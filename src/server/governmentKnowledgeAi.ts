import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { INDIAN_STATES_AND_UTS, getStatePortalInfo } from "../data/indianStatesDistricts";
import { resolveOfficeGuidance } from "../data/officeGuidanceResolver";
import { VERIFIED_SCHEMES_SEED } from "../data/schemesSeed";
import {
  AiDocumentCardItem,
  AiSchemeCardItem,
  AiStructuredBlock,
} from "../types";

export const HINGLISH_SYNONYMS: Record<string, string[]> = {
  jati: ["caste"],
  jaati: ["caste"],
  aay: ["income"],
  aaye: ["income"],
  niwas: ["domicile", "residence"],
  nivas: ["domicile", "residence"],
  mool: ["domicile"],
  mul: ["domicile"],
  chhatravritti: ["scholarship"],
  chatravriti: ["scholarship"],
  scholarship: ["scholarship", "education", "student"],
  scholarships: ["scholarship", "education", "student"],
  kisan: ["farmer", "agriculture", "kcc", "krishi"],
  kheti: ["farmer", "agriculture", "krishi"],
  farmer: ["farmer", "agriculture", "kisan", "krishi"],
  farmers: ["farmer", "agriculture", "kisan", "krishi"],
  mahila: ["women", "woman", "female", "girl"],
  mahilao: ["women", "woman", "female"],
  mahilaon: ["women", "woman", "female"],
  women: ["women", "woman", "female", "girl", "widow"],
  woman: ["women", "woman", "female", "girl"],
  ladli: ["women", "girl"],
  vidhwa: ["widow", "women"],
  vidhva: ["widow", "women"],
  divyang: ["disability", "udid", "disabled"],
  viklang: ["disability", "udid", "disabled"],
  rashan: ["ration", "food", "pds"],
  raashan: ["ration", "food", "pds"],
  ration: ["ration", "food", "pds", "nfsa"],
  shramik: ["labour", "eshram", "worker"],
  majdoor: ["labour", "worker"],
  mazdoor: ["labour", "worker"],
  labour: ["labour", "worker", "bocw"],
  janam: ["birth"],
  janm: ["birth"],
  mrityu: ["death"],
  awas: ["housing", "home", "pmay"],
  aawas: ["housing", "home", "pmay"],
  makan: ["housing", "home"],
  ghar: ["housing", "home"],
  rojgar: ["employment", "job", "skill"],
  rozgar: ["employment", "job", "skill"],
  berozgar: ["unemployment", "employment"],
  budhapa: ["old age", "pension", "senior"],
  vridha: ["old age", "pension", "senior"],
  vriddha: ["old age", "pension", "senior"],
  pension: ["pension", "retirement", "senior", "old age"],
  aadhar: ["aadhaar"],
  adhar: ["aadhaar"],
  ayushman: ["ayushman", "health"],
  ilaj: ["health", "medical", "ayushman"],
  swasthya: ["health", "medical"],
  shiksha: ["education", "scholarship", "school"],
  padhai: ["education", "scholarship", "student"],
  student: ["student", "scholarship", "education"],
  students: ["student", "scholarship", "education"],
  business: ["business", "msme", "startup", "entrepreneur", "loan", "udyam"],
  vyapar: ["business", "msme", "startup", "self-employment"],
  udyam: ["msme", "business", "startup"],
  bhumi: ["land", "property", "khasra"],
  jameen: ["land", "property", "khasra"],
  zameen: ["land", "property", "khasra"],
  khasra: ["land"],
  khata: ["bank", "passbook"],
  driving: ["driving licence"],
  license: ["driving licence"],
  licence: ["driving licence"],
  voter: ["voter id"],
  matdata: ["voter id"],
  praman: ["certificate"],
  bijli: ["electricity", "solar"],
  pani: ["water", "sanitation"],
  shadi: ["marriage"],
  vivah: ["marriage"],
  shaadi: ["marriage"],
  tribal: ["tribal", "adivasi", "st"],
  adivasi: ["tribal", "st"],
  minority: ["minority"],
  alpsankhyak: ["minority"],
};

const TOPIC_CATEGORY_MAP: Array<{ patterns: RegExp; categories: string[]; extraSql?: string }> = [
  {
    patterns: /\b(pension|vridha|vriddha|budhapa|old age|retirement|atal pension|nsap)\b/i,
    categories: ["Pension and Retirement", "Senior Citizens", "Social Security", "Widows and Single Women", "Disability Welfare"],
    extraSql: "(LOWER(title) LIKE '%pension%' OR LOWER(description) LIKE '%pension%')",
  },
  {
    patterns: /\b(kisan|farmer|farmers|kheti|agricult|krishi|crop|irrigation|dairy|livestock|fisheries)\b/i,
    categories: ["Farmers and Agriculture", "Agricultural Equipment and Irrigation", "Livestock and Dairy Farming", "Fisheries"],
    extraSql: "(LOWER(occupation_req) = 'farmer' OR LOWER(title) LIKE '%kisan%' OR LOWER(title) LIKE '%farmer%')",
  },
  {
    patterns: /\b(scholarship|scholarships|chhatravritti|student|students|education|school|college|university|shiksha|padhai)\b/i,
    categories: ["Education and Scholarships", "School Students", "College and University Students"],
    extraSql: "(LOWER(occupation_req) = 'student' OR LOWER(title) LIKE '%scholarship%')",
  },
  {
    patterns: /\b(women|woman|mahila|mahilaon|girl|ladli|ladki|beti|widow|vidhwa|maternity|marriage|kanya)\b/i,
    categories: ["Girls and Women Empowerment", "Widows and Single Women", "Marriage Assistance", "Child Welfare"],
    extraSql: "(LOWER(gender_req) = 'female' OR LOWER(COALESCE(beneficiary_groups_json, '')) LIKE '%women%' OR LOWER(COALESCE(beneficiary_groups_json, '')) LIKE '%girl%' OR LOWER(title) LIKE '%women%' OR LOWER(title) LIKE '%mahila%')",
  },
  {
    patterns: /\b(business|msme|startup|entrepreneur|self-employment|self employment|vyapar|udyog|udyam|mudra|vishwakarma|industry|industries)\b/i,
    categories: ["Business and Startups", "MSME and Entrepreneurship", "Small Industries", "Self-Employment"],
    extraSql: "(LOWER(occupation_req) = 'business' OR LOWER(title) LIKE '%msme%' OR LOWER(title) LIKE '%udyam%' OR LOWER(title) LIKE '%entrepreneur%')",
  },
  {
    patterns: /\b(health|medical|ayushman|hospital|swasthya|ilaj|maternity)\b/i,
    categories: ["Health and Medical Assistance"],
  },
  {
    patterns: /\b(housing|awas|aawas|pmay|home|shelter|makan|ghar|rural development|urban development)\b/i,
    categories: ["Housing and Home Construction", "Housing for Rural and Urban Families", "Rural Development", "Urban Development"],
  },
  {
    patterns: /\b(employment|unemployment|rojgar|rozgar|job|skill|training|kaushal)\b/i,
    categories: ["Employment and Unemployment Assistance", "Skill Development and Training"],
  },
  {
    patterns: /\b(disability|divyang|viklang|handicap|udid)\b/i,
    categories: ["Disability Welfare"],
  },
  {
    patterns: /\b(labour|labor|worker|shramik|majdoor|mazdoor|construction|bocw)\b/i,
    categories: ["Labour and Construction Workers"],
  },
  {
    patterns: /\b(ration|food|pds|nfsa|antyodaya)\b/i,
    categories: ["Food Security and Ration"],
  },
  {
    patterns: /\b(electricity|solar|bijli|water|sanitation|toilet|jal|pani)\b/i,
    categories: ["Electricity and Solar Energy", "Water and Sanitation"],
  },
  {
    patterns: /\b(tribal|adivasi|sc\/st|obc|minority|alpsankhyak)\b/i,
    categories: ["Tribal Communities", "SC/ST/OBC Welfare", "Minority Communities"],
  },
  {
    patterns: /\b(financial|bank|loan|insurance|bima|jan dhan)\b/i,
    categories: ["Financial Inclusion", "Social Security"],
  },
  {
    patterns: /\b(transport|mobility|vehicle|bus|cycle|rickshaw)\b/i,
    categories: ["Transport and Mobility"],
  },
];

function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function cleanHtmlText(input?: string | null): string {
  if (!input) return "";
  return String(input)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(p|div|li|ul|ol|strong|em|b|i|span)[^>]*>/gi, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function mapDbRowToAiSchemeCard(row: any, extras?: Partial<AiSchemeCardItem>): AiSchemeCardItem {
  const docs = safeJson<string[]>(row.documents, []);
  const guidance = resolveOfficeGuidance({
    schemeTitle: row.title,
    department: row.department,
    category: row.category,
    subcategory: row.subcategory,
    type: row.type,
    state: row.state_applicability,
    documents: docs,
    officialLink: row.official_link,
  });

  return {
    id: row.id,
    title: row.title,
    name_hi: row.name_hi || null,
    department: row.department || "Government Department",
    type: row.type === "State" ? "State" : "Central",
    state_applicability: row.state_applicability || "All",
    category: row.category,
    subcategory: row.subcategory || row.category,
    description: cleanHtmlText(row.description).slice(0, 380),
    benefits: cleanHtmlText(row.benefits).slice(0, 380),
    financial_amount: row.financial_amount || "Refer to verified scheme benefits",
    income_limit_text:
      row.income_limit_text ||
      (row.max_income && row.max_income < 10000000
        ? `Up to ₹${Number(row.max_income).toLocaleString("en-IN")} / year`
        : "No specific income ceiling stated"),
    eligibility_summary: cleanHtmlText(row.eligibility_summary) || undefined,
    min_age: row.min_age ?? 0,
    max_age: row.max_age ?? 120,
    gender_req: row.gender_req || "All",
    category_req: row.category_req || "All",
    occupation_req: row.occupation_req || "All",
    documents: docs,
    application_process: cleanHtmlText(row.application_process || row.offline_process || "") || undefined,
    application_start_date: row.application_start_date || "Information not verified yet",
    application_end_date: row.application_end_date || "Information not verified yet",
    application_status: row.application_status || "Open",
    official_link: row.official_link,
    official_source: row.official_source || row.official_link,
    last_verified: row.last_verified || "Verified",
    relevant_office_type: guidance.officeType,
    ...extras,
  };
}

export function normalizeStateQuery(raw?: string): string {
  const s = (raw || "").trim();
  if (!s || s.toLowerCase() === "all" || s.toLowerCase() === "india") return "";
  const aliases: Record<string, string> = {
    mp: "Madhya Pradesh",
    "m.p.": "Madhya Pradesh",
    cg: "Chhattisgarh",
    "c.g.": "Chhattisgarh",
    up: "Uttar Pradesh",
    "u.p.": "Uttar Pradesh",
    uk: "Uttarakhand",
    hp: "Himachal Pradesh",
    jk: "Jammu and Kashmir",
    "j&k": "Jammu and Kashmir",
    ap: "Andhra Pradesh",
    tn: "Tamil Nadu",
    wb: "West Bengal",
    rj: "Rajasthan",
    mh: "Maharashtra",
    gj: "Gujarat",
    hr: "Haryana",
    pb: "Punjab",
    br: "Bihar",
    jh: "Jharkhand",
    od: "Odisha",
    orissa: "Odisha",
    chattisgarh: "Chhattisgarh",
    pondicherry: "Puducherry",
    "new delhi": "Delhi",
    "nct of delhi": "Delhi",
  };
  const lower = s.toLowerCase();
  if (aliases[lower]) return aliases[lower];
  const matched = INDIAN_STATES_AND_UTS.find(st => st.state.toLowerCase() === lower);
  return matched ? matched.state : s;
}

export function searchGovernmentSchemesInDb(
  db: Database.Database,
  args: {
    query?: string;
    state?: string;
    district?: string;
    category?: string;
    beneficiaryGroup?: string;
    type?: string;
    status?: string;
    page?: number;
    limit?: number;
    includeCentralWithState?: boolean;
  }
) {
  const query = (args.query || "").trim();
  const state = normalizeStateQuery(args.state);
  const district =
    args.district && args.district !== "All Districts" ? args.district.trim() : "";
  const category = (args.category || "").trim();
  const beneficiaryGroup = (args.beneficiaryGroup || "").trim();
  const typeArg = (args.type || "").trim();
  const statusArg = (args.status || "").trim();
  const page = Math.max(1, Number(args.page) || 1);
  const limit = Math.min(12, Math.max(1, Number(args.limit) || 6));
  const offset = (page - 1) * limit;
  const includeCentralWithState = args.includeCentralWithState !== false;

  let where = " WHERE status IN ('Verified', 'Published', 'Discontinued', 'Closed')";
  const params: any[] = [];

  if (typeArg && typeArg.toLowerCase() !== "all") {
    if (/central/i.test(typeArg)) {
      where += " AND type = 'Central'";
    } else if (/state/i.test(typeArg)) {
      where += " AND type = 'State'";
    }
  }

  if (state) {
    if (/^central$/i.test(state)) {
      where += " AND type = 'Central'";
    } else if (/^state$/i.test(typeArg) || !includeCentralWithState) {
      where += " AND LOWER(state_applicability) = LOWER(?)";
      params.push(state);
    } else {
      where += " AND (LOWER(state_applicability) = LOWER(?) OR state_applicability = 'All')";
      params.push(state);
    }
  }

  if (statusArg && statusArg.toLowerCase() !== "all") {
    if (/active|open/i.test(statusArg)) {
      where += " AND COALESCE(application_status, 'Open') IN ('Open', 'Closing Soon')";
    } else if (/closed|discontinued/i.test(statusArg)) {
      where += " AND (COALESCE(application_status, 'Open') IN ('Closed', 'Discontinued') OR status = 'Discontinued')";
    } else if (/upcoming/i.test(statusArg)) {
      where += " AND COALESCE(application_status, 'Open') = 'Upcoming'";
    } else if (/closing/i.test(statusArg)) {
      where += " AND COALESCE(application_status, 'Open') = 'Closing Soon'";
    }
  }

  // Topic/category/beneficiary semantic SQL clause
  const combinedTopic = `${query} ${category} ${beneficiaryGroup}`.trim();
  const matchedTopicRules = TOPIC_CATEGORY_MAP.filter(rule => rule.patterns.test(combinedTopic));

  if (category && category.toLowerCase() !== "all") {
    const catTopic = TOPIC_CATEGORY_MAP.find(r => r.patterns.test(category));
    if (catTopic) {
      const ph = catTopic.categories.map(() => "?").join(", ");
      const subParts = [`category IN (${ph})`];
      params.push(...catTopic.categories);
      if (catTopic.extraSql) subParts.push(catTopic.extraSql);
      where += ` AND (${subParts.join(" OR ")})`;
    } else {
      where += " AND (LOWER(category) LIKE LOWER(?) OR LOWER(COALESCE(subcategory, '')) LIKE LOWER(?))";
      params.push(`%${category}%`, `%${category}%`);
    }
  }

  if (beneficiaryGroup && beneficiaryGroup.toLowerCase() !== "all") {
    const benTopic = TOPIC_CATEGORY_MAP.find(r => r.patterns.test(beneficiaryGroup));
    if (benTopic) {
      const ph = benTopic.categories.map(() => "?").join(", ");
      const subParts = [
        `category IN (${ph})`,
        `LOWER(COALESCE(beneficiary_groups_json, '')) LIKE LOWER(?)`,
        `LOWER(description) LIKE LOWER(?)`,
      ];
      params.push(...benTopic.categories, `%${beneficiaryGroup}%`, `%${beneficiaryGroup}%`);
      if (benTopic.extraSql) subParts.push(benTopic.extraSql);
      where += ` AND (${subParts.join(" OR ")})`;
    } else {
      where +=
        " AND (LOWER(COALESCE(beneficiary_groups_json, '')) LIKE LOWER(?) OR LOWER(occupation_req) LIKE LOWER(?) OR LOWER(gender_req) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?))";
      const likeBen = `%${beneficiaryGroup}%`;
      params.push(likeBen, likeBen, likeBen, likeBen);
    }
  }

  // Keyword filter (only filter out noise words)
  const searchNoise = new Set([
    "all", "available", "india", "indian", "government", "central", "state",
    "scheme", "schemes", "yojana", "yojanaon", "list", "show", "tell",
    "batao", "bataiye", "dikhao", "kaun", "kaun-kaun", "si", "ke", "ki",
    "liye", "mein", "for", "and", "the", "are", "with", "give", "mujhe", "sabhi",
    "in", "of", "to", "a", "an",
  ]);
  const rawTokens = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .map(w => w.trim())
    .filter(w => w.length >= 2 && !searchNoise.has(w) && w.toLowerCase() !== state.toLowerCase());

  if (rawTokens.length > 0) {
    const expanded = new Set<string>();
    for (const w of rawTokens) {
      expanded.add(w);
      (HINGLISH_SYNONYMS[w] || []).forEach(s => expanded.add(s));
    }

    const tokenClauses: string[] = [];
    for (const term of Array.from(expanded).slice(0, 8)) {
      tokenClauses.push(
        "(LOWER(title) LIKE ? OR LOWER(COALESCE(name_hi, '')) LIKE ? OR LOWER(category) LIKE ? OR LOWER(description) LIKE ? OR LOWER(benefits) LIKE ? OR LOWER(COALESCE(eligibility_summary, '')) LIKE ? OR LOWER(COALESCE(beneficiary_groups_json, '')) LIKE ? OR LOWER(occupation_req) LIKE ?)"
      );
      const like = `%${term}%`;
      params.push(like, like, like, like, like, like, like, like);
    }

    // Include category rule matches alongside keyword search when user asks e.g. "women schemes" or "pension schemes"
    for (const rule of matchedTopicRules) {
      const ph = rule.categories.map(() => "?").join(", ");
      tokenClauses.push(`category IN (${ph})`);
      params.push(...rule.categories);
      if (rule.extraSql) tokenClauses.push(rule.extraSql);
    }

    where += ` AND (${tokenClauses.join(" OR ")})`;
  }

  // Order clause prioritizing exact state, district mentions, active status, and exact title matches
  const orderParts: string[] = [];
  const orderParams: any[] = [];

  orderParts.push(
    "CASE WHEN COALESCE(application_status, 'Open') IN ('Open', 'Closing Soon') THEN 0 WHEN COALESCE(application_status, 'Open') = 'Upcoming' THEN 1 ELSE 2 END"
  );

  if (district) {
    orderParts.push(
      "CASE WHEN (LOWER(title) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?) OR LOWER(COALESCE(eligibility_summary, '')) LIKE LOWER(?)) THEN 0 ELSE 1 END"
    );
    const dLike = `%${district}%`;
    orderParams.push(dLike, dLike, dLike);
  }

  if (state && !/^central$/i.test(state)) {
    orderParts.push("CASE WHEN LOWER(state_applicability) = LOWER(?) THEN 0 ELSE 1 END");
    orderParams.push(state);
  } else {
    orderParts.push("CASE WHEN type = 'Central' THEN 0 ELSE 1 END");
  }

  if (rawTokens.length > 0) {
    orderParts.push("CASE WHEN LOWER(title) LIKE ? THEN 0 ELSE 1 END");
    orderParams.push(`%${rawTokens[0]}%`);
  }

  orderParts.push("title ASC");
  const orderSql = ` ORDER BY ${orderParts.join(", ")}`;

  const countRow = db.prepare(`SELECT COUNT(*) as total FROM schemes${where}`).get(...params) as { total: number };
  const totalMatched = countRow?.total || 0;

  const rows = db
    .prepare(`SELECT * FROM schemes${where}${orderSql} LIMIT ? OFFSET ?`)
    .all(...params, ...orderParams, limit, offset) as any[];

  const schemes = rows.map(r => mapDbRowToAiSchemeCard(r));
  const hasMore = offset + schemes.length < totalMatched;

  return {
    totalMatched,
    page,
    limit,
    hasMore,
    stateApplied: state || (typeArg === "Central" ? "Central (All India)" : "All India"),
    districtApplied: district || null,
    schemes,
  };
}

export function findBestSchemeInDb(db: Database.Database, schemeId?: string, schemeQuery?: string) {
  if (schemeId && schemeId.trim()) {
    const byId = db.prepare("SELECT * FROM schemes WHERE id = ? LIMIT 1").get(schemeId.trim()) as any;
    if (byId) return byId;
  }
  if (schemeQuery && schemeQuery.trim()) {
    const clean = schemeQuery.trim().toLowerCase();
    // 1. Exact or substring title match first
    const exactTitle = db
      .prepare("SELECT * FROM schemes WHERE status = 'Verified' AND LOWER(title) LIKE ? ORDER BY CASE WHEN type = 'Central' THEN 0 ELSE 1 END, LENGTH(title) ASC LIMIT 1")
      .get(`%${clean}%`) as any;
    if (exactTitle) return exactTitle;

    // 2. Meaningful token matching (strictly exclude generic words like "scheme", "yojana", "this", "office")
    const genericWords = new Set([
      "scheme", "schemes", "yojana", "yojanaon", "this", "that", "iske", "iska",
      "is", "the", "for", "government", "sarkari", "office", "nearest", "documents",
      "document", "apply", "process", "eligibility", "benefits", "details", "mein", "ka", "ki", "ke",
    ]);
    const words = clean
      .replace(/[^\p{L}\p{N}\s-]/gu, " ")
      .split(/\s+/)
      .filter(w => w.length >= 2 && !genericWords.has(w));

    if (words.length === 0) return null;

    const andClauses: string[] = [];
    const params: any[] = [];
    for (const w of words.slice(0, 5)) {
      andClauses.push("(LOWER(title) LIKE ? OR LOWER(COALESCE(name_hi, '')) LIKE ?)");
      const like = `%${w}%`;
      params.push(like, like);
    }
    const strictRow = db
      .prepare(`SELECT * FROM schemes WHERE status = 'Verified' AND (${andClauses.join(" AND ")}) ORDER BY CASE WHEN type = 'Central' THEN 0 ELSE 1 END, LENGTH(title) ASC LIMIT 1`)
      .get(...params) as any;
    if (strictRow) return strictRow;
  }
  return null;
}

export function evaluateCitizenEligibilityInDb(
  db: Database.Database,
  profile: {
    state?: string;
    district?: string;
    age?: number;
    occupation?: string;
    isStudent?: boolean;
    isFarmer?: boolean;
    annualIncome?: number;
    gender?: string;
    socialCategory?: string;
    disability?: boolean;
    residenceType?: string;
    topic?: string;
  }
) {
  const normalizedState = normalizeStateQuery(profile.state);
  const district =
    profile.district && profile.district !== "All Districts" ? profile.district.trim() : "";

  const missingQuestions: string[] = [];
  if (!normalizedState) missingQuestions.push("Your State/UT (and District if known)");
  if (profile.age === undefined || profile.age === null) missingQuestions.push("Your Age");
  if (!profile.occupation && profile.isStudent === undefined && profile.isFarmer === undefined) {
    missingQuestions.push("Your Occupation (Student, Farmer, Self-Employed, Worker, Unemployed, Senior Citizen, etc.)");
  }
  if (profile.annualIncome === undefined || profile.annualIncome === null) {
    missingQuestions.push("Your approximate Annual Family Income (in ₹)");
  }
  if (!profile.socialCategory) missingQuestions.push("Your Social Category (General / OBC / SC / ST / EWS)");

  let sql = "SELECT * FROM schemes WHERE status = 'Verified' AND COALESCE(application_status, 'Open') != 'Closed'";
  const params: any[] = [];

  if (normalizedState) {
    sql += " AND (LOWER(state_applicability) = LOWER(?) OR state_applicability = 'All')";
    params.push(normalizedState);
  }
  if (profile.topic && profile.topic.trim()) {
    const topicMatch = TOPIC_CATEGORY_MAP.find(r => r.patterns.test(profile.topic!));
    if (topicMatch) {
      const ph = topicMatch.categories.map(() => "?").join(", ");
      sql += ` AND (category IN (${ph}) OR LOWER(title) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?))`;
      params.push(...topicMatch.categories, `%${profile.topic.trim()}%`, `%${profile.topic.trim()}%`);
    }
  }

  const allRows = db.prepare(sql).all(...params) as any[];

  const effectiveOcc = profile.isFarmer
    ? "Farmer"
    : profile.isStudent
      ? "Student"
      : profile.occupation || "";

  const confirmed: AiSchemeCardItem[] = [];
  const potentiallyEligible: AiSchemeCardItem[] = [];
  const moreInfoRequired: AiSchemeCardItem[] = [];
  const notEligibleSample: AiSchemeCardItem[] = [];

  for (const row of allRows) {
    const reasons: string[] = [];
    const missingCriteria: string[] = [];
    let disqualifierReason: string | null = null;

    if (row.type === "State" && row.state_applicability !== "All") {
      if (!normalizedState) {
        missingCriteria.push(`Confirm residence in ${row.state_applicability}`);
      } else if (row.state_applicability.toLowerCase() !== normalizedState.toLowerCase()) {
        disqualifierReason = `State-specific scheme for ${row.state_applicability} residents only.`;
      } else {
        reasons.push(`Available in ${normalizedState}`);
      }
    } else {
      reasons.push("All-India Central Government scheme");
    }

    // Age check
    if (!disqualifierReason) {
      if (row.min_age > 0 || row.max_age < 120) {
        if (profile.age === undefined || profile.age === null) {
          missingCriteria.push(`Age requirement: ${row.min_age}–${row.max_age} years`);
        } else if (profile.age < row.min_age || profile.age > row.max_age) {
          disqualifierReason = `Requires age between ${row.min_age} and ${row.max_age} years (given: ${profile.age}).`;
        } else {
          reasons.push(`Age ${profile.age} meets ${row.min_age}–${row.max_age} yrs criterion`);
        }
      }
    }

    // Income check
    if (!disqualifierReason && row.max_income && row.max_income < 9000000) {
      if (profile.annualIncome === undefined || profile.annualIncome === null) {
        missingCriteria.push(`Annual income ceiling: up to ₹${Number(row.max_income).toLocaleString("en-IN")}`);
      } else if (profile.annualIncome > row.max_income) {
        disqualifierReason = `Annual family income exceeds ₹${Number(row.max_income).toLocaleString("en-IN")} limit.`;
      } else {
        reasons.push(`Income ₹${profile.annualIncome.toLocaleString("en-IN")} within ₹${Number(row.max_income).toLocaleString("en-IN")} limit`);
      }
    }

    // Gender check
    if (!disqualifierReason && row.gender_req && row.gender_req !== "All") {
      if (!profile.gender || profile.gender === "All") {
        missingCriteria.push(`Specific to ${row.gender_req} applicants`);
      } else if (row.gender_req.toLowerCase() !== profile.gender.toLowerCase()) {
        disqualifierReason = `Restricted to ${row.gender_req} applicants.`;
      } else {
        reasons.push(`Matches ${row.gender_req} beneficiary criterion`);
      }
    }

    // Occupation check
    if (!disqualifierReason && row.occupation_req && row.occupation_req !== "All") {
      if (!effectiveOcc || effectiveOcc === "All") {
        missingCriteria.push(`Targeted for ${row.occupation_req}`);
      } else if (
        row.occupation_req.toLowerCase() !== effectiveOcc.toLowerCase() &&
        !(row.occupation_req === "Daily Wage" && /worker|labour/i.test(effectiveOcc)) &&
        !(row.occupation_req === "Business" && /entrepreneur|self|msme|business/i.test(effectiveOcc))
      ) {
        disqualifierReason = `Targeted for ${row.occupation_req} occupation.`;
      } else {
        reasons.push(`Matches ${row.occupation_req} profile`);
      }
    }

    // Category check
    if (!disqualifierReason && row.category_req && row.category_req !== "All") {
      if (!profile.socialCategory || profile.socialCategory === "All") {
        missingCriteria.push(`Targeted for ${row.category_req} category`);
      } else if (
        row.category_req !== profile.socialCategory &&
        !(row.category_req === "SC/ST" && (profile.socialCategory === "SC" || profile.socialCategory === "ST"))
      ) {
        disqualifierReason = `Targeted for ${row.category_req} category.`;
      } else {
        reasons.push(`Matches ${row.category_req} social category`);
      }
    }

    // Disability filter
    if (!disqualifierReason && row.category === "Disability Welfare" && profile.disability === false) {
      disqualifierReason = "Requires certified disability (UDID/Disability Certificate).";
    }

    if (disqualifierReason) {
      if (notEligibleSample.length < 4) {
        notEligibleSample.push(
          mapDbRowToAiSchemeCard(row, {
            match_status: "Not Eligible",
            match_reasons: [disqualifierReason],
          })
        );
      }
      continue;
    }

    // Score relevance to prioritize targeted state/occupation matches over broad All-All schemes
    const specificityScore =
      (row.type === "State" && normalizedState && row.state_applicability.toLowerCase() === normalizedState.toLowerCase() ? 4 : 0) +
      (row.occupation_req !== "All" && effectiveOcc ? 4 : 0) +
      (row.gender_req !== "All" && profile.gender ? 3 : 0) +
      (row.category_req !== "All" && profile.socialCategory ? 3 : 0) +
      (district && `${row.title} ${row.description}`.toLowerCase().includes(district.toLowerCase()) ? 3 : 0);

    if (missingCriteria.length > 0) {
      moreInfoRequired.push(
        mapDbRowToAiSchemeCard(row, {
          match_status: "More Info Required",
          match_reasons: reasons,
          missing_criteria: missingCriteria,
        })
      );
    } else if (specificityScore >= 3 && row.eligibility_summary) {
      confirmed.push(
        mapDbRowToAiSchemeCard(row, {
          match_status: "Eligibility Confirmed",
          match_reasons: [...reasons, "All core published demographic/income criteria match (subject to official document verification)."],
        })
      );
    } else {
      potentiallyEligible.push(
        mapDbRowToAiSchemeCard(row, {
          match_status: "Potentially Eligible",
          match_reasons: [...reasons, "Appears compatible; verify scheme-specific land/institute/residence conditions before applying."],
        })
      );
    }
  }

  // Sort confirmed/potential so State-specific & occupation-matched schemes appear first
  const prioritize = (list: AiSchemeCardItem[]) =>
    list.sort((a, b) => {
      const aState = normalizedState && a.state_applicability.toLowerCase() === normalizedState.toLowerCase() ? 0 : 1;
      const bState = normalizedState && b.state_applicability.toLowerCase() === normalizedState.toLowerCase() ? 0 : 1;
      if (aState !== bState) return aState - bState;
      const aOcc = effectiveOcc && a.occupation_req?.toLowerCase() === effectiveOcc.toLowerCase() ? 0 : 1;
      const bOcc = effectiveOcc && b.occupation_req?.toLowerCase() === effectiveOcc.toLowerCase() ? 0 : 1;
      return aOcc - bOcc;
    });

  prioritize(confirmed);
  prioritize(potentiallyEligible);
  prioritize(moreInfoRequired);

  const report: AiStructuredBlock = {
    kind: "eligibility_report",
    profileSummary: {
      state: normalizedState || "Not specified",
      district: district || "Not specified",
      age: profile.age ?? "Not specified",
      occupation: effectiveOcc || "Not specified",
      annualIncome: profile.annualIncome ?? "Not specified",
      gender: profile.gender || "Not specified",
      socialCategory: profile.socialCategory || "Not specified",
    },
    missingQuestions,
    counts: {
      eligible: confirmed.length,
      potentiallyEligible: potentiallyEligible.length,
      moreInfoRequired: moreInfoRequired.length,
      notEligible: notEligibleSample.length,
    },
    eligible: confirmed.slice(0, 6),
    potentiallyEligible: potentiallyEligible.slice(0, 6),
    moreInfoRequired: moreInfoRequired.slice(0, 4),
    notEligibleSample: notEligibleSample.slice(0, 3),
  };

  return report;
}

export function buildDocumentPrepTips(docs: string[]): string[] {
  const tips: string[] = [];
  const joined = docs.join(" ").toLowerCase();
  if (/aadhaar|aadhar/.test(joined)) {
    tips.push("Aadhaar Card: Ensure your active mobile number is linked with Aadhaar for e-KYC OTP and your bank account is Aadhaar-seeded (NPCI DBT mapped).");
  }
  if (/income/.test(joined)) {
    tips.push("Income Certificate: Obtain a valid state e-District / Tehsil Income Certificate issued within the last 6–12 months showing annual family income.");
  }
  if (/caste|sc|st|obc|ews/.test(joined)) {
    tips.push("Caste / EWS Certificate: Keep a digital/QR-verified certificate issued by the Tehsildar/SDM (with OBC Non-Creamy Layer validity if applicable).");
  }
  if (/domicile|residence|niwas/.test(joined)) {
    tips.push("Domicile / Residence Certificate: Keep proof of continuous state residence ready from e-District / Lok Seva Kendra.");
  }
  if (/bank|passbook|ifsc/.test(joined)) {
    tips.push("Bank Passbook: Verify account holder name matches Aadhaar spelling exactly and IFSC/branch code is active (avoid dormant accounts).");
  }
  if (/land|khasra|khatauni|b-1|7\/12|ror|patta/.test(joined)) {
    tips.push("Land Records (Khasra/Khatauni/RoR): Download latest certified Bhulekh copy or obtain signed Patwari/Revenue extract clearly showing cultivable area.");
  }
  if (/photo|passport size/.test(joined)) {
    tips.push("Photographs & PDFs: Keep 2 recent passport-size photos and clear scanned PDF/JPG copies (under 200 KB–500 KB) ready for upload.");
  }
  if (tips.length === 0) {
    tips.push("Keep originals plus 1 set of self-attested photocopies ready, and verify name, date of birth, and Aadhaar spelling match across every document.");
  }
  return tips;
}

export function build10PointApplicationGuide(row: any): {
  scheme: AiSchemeCardItem;
  officeType: string;
  prepTips: string[];
  verificationInfo: string;
  statusTrackingInfo: string;
  rejectionResolutionTips: string[];
} {
  const scheme = mapDbRowToAiSchemeCard(row);
  const guidance = resolveOfficeGuidance({
    schemeTitle: scheme.title,
    department: scheme.department,
    category: scheme.category,
    subcategory: scheme.subcategory,
    type: scheme.type,
    state: scheme.state_applicability,
    documents: scheme.documents,
    officialLink: scheme.official_link,
  });

  const verificationInfo = `${guidance.officialAuthorityNote} Submitted forms and uploaded documents undergo initial scrutiny at the Block/Tehsil/Ward/Institute or District level (${guidance.officeType}) and Aadhaar/bank DBT validation before sanction.`;

  const statusTrackingInfo =
    scheme.official_link && scheme.official_link.includes(".gov")
      ? `Save your Application/Acknowledgement Reference Number upon submission. You can track status in Scheme Setu's Application Tracker (status & ref number log) and verify official sanction/DBT payment status on the implementing department portal (${scheme.official_source || scheme.official_link}) or at your ${guidance.officeType}.`
      : `Save your Application/Acknowledgement Receipt Number and track updates via Scheme Setu's Application Tracker or by visiting your ${guidance.officeType}.`;

  const rejectionResolutionTips = [
    "Check the exact rejection/pending remark on your acknowledgement or DBT portal (common reasons: Aadhaar-bank NPCI seeding mismatch, blurred/expired Income or Caste certificate, name spelling mismatch, or incomplete land/institute verification).",
    "Correct the specific document error (e.g. re-link Aadhaar DBT at bank branch or renew expired certificate via Document Guide) before re-applying or submitting a rectification request.",
    `Visit your nearest ${guidance.officeType} with your acknowledgement slip and original documents, or file a grievance with the implementing department (${scheme.department}) / CPGRAMS / State CM Helpline.`,
  ];

  return {
    scheme,
    officeType: guidance.officeType,
    prepTips: buildDocumentPrepTips(scheme.documents),
    verificationInfo,
    statusTrackingInfo,
    rejectionResolutionTips,
  };
}

export function searchDocumentsInDb(
  db: Database.Database,
  query: string,
  state?: string,
  limit = 6
) {
  const cleanQ = (query || "").trim();
  const normalizedState = normalizeStateQuery(state);
  const noise = new Set(["document", "documents", "doc", "docs", "card", "certificate", "kaise", "banega", "banwaye", "banwayein", "banana", "hai", "how", "to", "apply", "update", "for", "of", "the", "in"]);
  const words = cleanQ
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter(w => w.length >= 2 && !noise.has(w));

  const expanded = new Set<string>(words);
  for (const w of words) {
    (HINGLISH_SYNONYMS[w] || []).forEach(s => expanded.add(s));
  }

  let rows: any[] = [];
  if (expanded.size > 0) {
    const clauses: string[] = [];
    const params: string[] = [];
    for (const term of Array.from(expanded).slice(0, 6)) {
      clauses.push(
        "(LOWER(name) LIKE ? OR LOWER(short_summary) LIKE ? OR LOWER(category) LIKE ? OR LOWER(what_is_it) LIKE ? OR LOWER(COALESCE(purpose_keywords_json, '')) LIKE ?)"
      );
      const like = `%${term}%`;
      params.push(like, like, like, like, like);
    }
    rows = db
      .prepare(
        `SELECT * FROM documents_guide WHERE (${clauses.join(" OR ")}) ORDER BY is_popular DESC, CASE WHEN LOWER(name) LIKE ? THEN 0 ELSE 1 END, CASE WHEN id NOT LIKE 'doc_%' THEN 0 ELSE 1 END LIMIT ?`
      )
      .all(...params, `%${Array.from(expanded)[0]}%`, limit) as any[];
  } else {
    rows = db
      .prepare("SELECT * FROM documents_guide WHERE is_popular = 1 ORDER BY name ASC LIMIT ?")
      .all(limit) as any[];
  }

  return rows.map(row => formatDocumentGuideRecord(db, row, normalizedState));
}

export function formatDocumentGuideRecord(
  db: Database.Database,
  row: any,
  normalizedState?: string
): AiDocumentCardItem {
  const guidance = resolveOfficeGuidance({
    documentName: row.name,
    department: row.department,
    category: row.category,
    state: normalizedState,
    officialLink: row.official_website,
    officeSearchQuery: row.office_search_query,
    officeServices: safeJson<string[]>(row.office_services_json, []),
  });

  let stateProcedure: AiDocumentCardItem["state_procedure"] = null;
  if (normalizedState) {
    const sp = db
      .prepare("SELECT * FROM document_state_procedures WHERE document_id = ? AND LOWER(state_name) = LOWER(?) LIMIT 1")
      .get(row.id, normalizedState) as any;
    if (sp) {
      stateProcedure = {
        state_name: sp.state_name,
        portal_name: sp.portal_name,
        portal_url: sp.portal_url,
        state_fees: sp.state_fees,
        state_processing_time: sp.state_processing_time,
        office_finder_info: sp.office_finder_info,
      };
    } else if (row.is_state_dependent) {
      const portal = getStatePortalInfo(normalizedState);
      if (portal) {
        stateProcedure = {
          state_name: portal.state,
          portal_name: portal.portalName,
          portal_url: portal.portalUrl,
          state_fees: portal.feeNote,
          state_processing_time: portal.timelineNote,
          office_finder_info: portal.kendraName,
        };
      }
    }
  }

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    what_is_it: row.what_is_it,
    why_required: row.why_required,
    eligibility: row.eligibility,
    required_documents: safeJson<string[]>(row.required_documents_json, []),
    online_steps: safeJson<string[]>(row.online_steps_json, []),
    offline_steps: safeJson<string[]>(row.offline_steps_json, []),
    fees: row.fees || "Information not verified yet",
    processing_time: row.processing_time || "Information not verified yet",
    tracking_info: row.tracking_info || "Track via official portal acknowledgement number",
    correction_steps: safeJson<string[]>(row.correction_steps_json, []),
    renewal_steps: safeJson<string[]>(row.renewal_steps_json, []),
    department: row.department,
    helpline: row.helpline,
    official_website: row.official_website,
    last_verified: row.last_verified,
    office_type: guidance.officeType,
    state_procedure: stateProcedure,
  };
}

const COMMERCIAL_EXCLUSION_PATTERNS = /\b(restaurant|cafe|bakery|hotel|resort|jewelry|jeweller|boutique|salon|parlour|gym|fitness|cinema|mall|supermarket|grocery|sweet|pharmacy|medical store|coaching|tuition|petrol|showroom)\b/i;

export async function searchLiveVerifiedGovernmentPlaces(opts: {
  searchQuery: string;
  state?: string;
  district?: string;
  city?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
}): Promise<{
  source: "google_places" | "guidance_only";
  places: Array<{
    placeId: string;
    governmentOfficeName: string;
    completeAddress: string;
    distanceKm?: number;
    contactDetails?: string;
    openingHours?: string[];
    coordinates: { lat: number; lng: number };
    mapDestination: string;
    directionsLink: string;
  }>;
}> {
  const serverMapsKey = (process.env.GOOGLE_MAPS_API_KEY || "").trim();
  if (!serverMapsKey) {
    return { source: "guidance_only", places: [] };
  }

  const areaText = [opts.city, opts.district, opts.state, opts.pinCode, "India"].filter(Boolean).join(", ");
  const textQuery = areaText ? `${opts.searchQuery} near ${areaText}` : opts.searchQuery;
  const radiusMeters = Math.min(50000, Math.max(3000, (opts.radiusKm || 20) * 1000));

  const bodyPayload: Record<string, any> = {
    textQuery,
    maxResultCount: 8,
  };
  if (opts.lat !== undefined && opts.lng !== undefined) {
    bodyPayload.locationBias = {
      circle: { center: { latitude: opts.lat, longitude: opts.lng }, radius: radiusMeters },
    };
  }

  try {
    const resp = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": serverMapsKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.nationalPhoneNumber,places.regularOpeningHours.weekdayDescriptions,places.googleMapsUri,places.types",
      },
      body: JSON.stringify(bodyPayload),
    });

    if (!resp.ok) {
      return { source: "guidance_only", places: [] };
    }
    const data = (await resp.json()) as any;
    const rawPlaces = Array.isArray(data?.places) ? data.places : [];

    const filtered = rawPlaces
      .filter((p: any) => {
        if (!p.location?.latitude || !p.location?.longitude) return false;
        const name = String(p.displayName?.text || "");
        if (COMMERCIAL_EXCLUSION_PATTERNS.test(name)) return false;
        return true;
      })
      .slice(0, 6)
      .map((p: any) => {
        const pLat = Number(p.location.latitude);
        const pLng = Number(p.location.longitude);
        let distanceKm: number | undefined;
        if (opts.lat !== undefined && opts.lng !== undefined) {
          const toRad = (d: number) => (d * Math.PI) / 180;
          const R = 6371;
          const dLat = toRad(pLat - opts.lat);
          const dLon = toRad(pLng - opts.lng);
          const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(opts.lat)) * Math.cos(toRad(pLat)) * Math.sin(dLon / 2) ** 2;
          distanceKm = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
        }
        const name = p.displayName?.text || "Government Office";
        const address = p.formattedAddress || "";
        return {
          placeId: p.id || "",
          governmentOfficeName: name,
          completeAddress: address,
          distanceKm,
          contactDetails: p.nationalPhoneNumber || undefined,
          openingHours: Array.isArray(p.regularOpeningHours?.weekdayDescriptions)
            ? p.regularOpeningHours.weekdayDescriptions
            : undefined,
          coordinates: { lat: pLat, lng: pLng },
          mapDestination:
            p.googleMapsUri ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`,
          directionsLink: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${pLat},${pLng}`)}`,
        };
      });

    return {
      source: filtered.length > 0 ? "google_places" : "guidance_only",
      places: filtered,
    };
  } catch {
    return { source: "guidance_only", places: [] };
  }
}

export async function fetchVerifiedPlaceDetails(placeId: string) {
  const serverMapsKey = (process.env.GOOGLE_MAPS_API_KEY || "").trim();
  if (!serverMapsKey || !placeId.trim()) return null;
  try {
    const resp = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId.trim())}`, {
      headers: {
        "X-Goog-Api-Key": serverMapsKey,
        "X-Goog-FieldMask":
          "id,displayName,formattedAddress,location,nationalPhoneNumber,internationalPhoneNumber,regularOpeningHours.weekdayDescriptions,websiteUri,googleMapsUri",
      },
    });
    if (!resp.ok) return null;
    const p = (await resp.json()) as any;
    return {
      placeId: p.id,
      name: p.displayName?.text,
      address: p.formattedAddress,
      phone: p.nationalPhoneNumber || p.internationalPhoneNumber || undefined,
      hours: p.regularOpeningHours?.weekdayDescriptions || undefined,
      website: p.websiteUri || undefined,
      googleMapsUri: p.googleMapsUri || undefined,
      coordinates: p.location ? { lat: p.location.latitude, lng: p.location.longitude } : undefined,
    };
  } catch {
    return null;
  }
}

export function ensureKnowledgeSyncTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS scheme_sync_runs (
      id TEXT PRIMARY KEY,
      source_name TEXT NOT NULL,
      records_checked INTEGER DEFAULT 0,
      records_added INTEGER DEFAULT 0,
      records_updated INTEGER DEFAULT 0,
      records_marked_closed INTEGER DEFAULT 0,
      status TEXT NOT NULL,
      notes TEXT,
      synced_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_schemes_filter ON schemes(status, type, state_applicability, category, application_status);
    CREATE INDEX IF NOT EXISTS idx_schemes_title ON schemes(title);
    CREATE INDEX IF NOT EXISTS idx_docs_cat_pop ON documents_guide(category, is_popular);
  `);
}

export function syncOfficialSchemeDatasets(
  db: Database.Database,
  opts: { rootDir: string; sourceName?: string }
) {
  ensureKnowledgeSyncTables(db);
  const nowIso = new Date().toISOString();
  const todayDate = nowIso.slice(0, 10);
  let checked = 0;
  let added = 0;
  let updated = 0;
  let markedClosed = 0;

  const verifiedSchemesFile = path.resolve(opts.rootDir, "data", "verified_schemes.json");
  let datasetRecords: any[] = [];
  if (fs.existsSync(verifiedSchemesFile)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(verifiedSchemesFile, "utf8"));
      if (Array.isArray(parsed)) datasetRecords = parsed;
    } catch {
      // Ignore parse issue
    }
  }

  const allIncoming = [...datasetRecords, ...VERIFIED_SCHEMES_SEED];
  const existingById = new Map<string, any>();
  for (const row of db.prepare("SELECT id, title, last_verified, application_status, application_end_date FROM schemes").all() as any[]) {
    existingById.set(row.id, row);
  }

  const tx = db.transaction(() => {
    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO schemes (
        id, title, department, type, state_applicability, category, subcategory,
        description, benefits, financial_amount, min_age, max_age, min_income, max_income,
        income_limit_text, gender_req, category_req, occupation_req, documents,
        official_link, official_source, offline_process, application_process,
        eligibility_summary, application_start_date, application_end_date,
        application_status, last_verified, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const s of allIncoming) {
      if (!s?.id || !s?.title) continue;
      checked++;
      const existing = existingById.get(s.id);
      if (!existing) {
        const res = insertStmt.run(
          s.id,
          s.title,
          s.department || "Government of India",
          s.type === "State" ? "State" : "Central",
          s.state_applicability || "All",
          s.category || "Social Security",
          s.subcategory || s.category || "Social Security",
          s.description || s.title,
          s.benefits || "Refer to verified scheme details.",
          s.financial_amount || "See scheme benefits",
          s.min_age ?? 0,
          s.max_age ?? 120,
          s.min_income ?? 0,
          s.max_income ?? 10000000,
          s.income_limit_text || "No specific income ceiling stated",
          s.gender_req || "All",
          s.category_req || "All",
          s.occupation_req || "All",
          JSON.stringify(Array.isArray(s.documents) ? s.documents : []),
          s.official_link || "https://www.myscheme.gov.in/",
          s.official_source || s.official_link || "https://www.myscheme.gov.in/",
          s.application_process || s.offline_process || "",
          s.application_process || s.offline_process || "",
          s.eligibility_summary || null,
          s.application_start_date || "Information not verified yet",
          s.application_end_date || "Information not verified yet",
          s.application_status || "Open",
          s.last_verified || todayDate,
          s.status || "Verified"
        );
        if (res.changes > 0) added++;
      } else if (s.last_verified && existing.last_verified && s.last_verified > existing.last_verified) {
        db.prepare("UPDATE schemes SET benefits = ?, application_status = ?, last_verified = ? WHERE id = ?")
          .run(s.benefits || existing.benefits, s.application_status || existing.application_status, s.last_verified, s.id);
        updated++;
      }
    }

    // Automatically mark explicitly dated past-deadline schemes as Closed without deleting records
    const datedOpen = db
      .prepare("SELECT id, application_end_date FROM schemes WHERE application_status = 'Open' AND application_end_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'")
      .all() as Array<{ id: string; application_end_date: string }>;
    for (const item of datedOpen) {
      if (item.application_end_date < todayDate) {
        db.prepare("UPDATE schemes SET application_status = 'Closed' WHERE id = ?").run(item.id);
        markedClosed++;
      }
    }

    const syncId = `sync_${Date.now()}_${crypto.randomBytes(2).toString("hex")}`;
    db.prepare(
      `INSERT INTO scheme_sync_runs (id, source_name, records_checked, records_added, records_updated, records_marked_closed, status, notes, synced_at)
       VALUES (?, ?, ?, ?, ?, ?, 'Completed', ?, ?)`
    ).run(
      syncId,
      opts.sourceName || "myScheme + Curated Government Dataset Sync",
      checked,
      added,
      updated,
      markedClosed,
      "Verified records synchronized cleanly without deleting historical schemes.",
      nowIso
    );
  });

  tx();
  return { checked, added, updated, markedClosed, syncedAt: nowIso };
}

export function getSchemeUpdatesReport(
  db: Database.Database,
  opts: { state?: string; category?: string; statusFilter?: string; limit?: number }
) {
  ensureKnowledgeSyncTables(db);
  const state = normalizeStateQuery(opts.state);
  const limit = Math.min(10, Math.max(1, Number(opts.limit) || 6));

  let where = " WHERE status IN ('Verified', 'Published', 'Discontinued', 'Closed')";
  const params: any[] = [];
  if (state) {
    where += " AND (LOWER(state_applicability) = LOWER(?) OR state_applicability = 'All')";
    params.push(state);
  }
  if (opts.category && opts.category !== "All") {
    where += " AND LOWER(category) LIKE LOWER(?)";
    params.push(`%${opts.category}%`);
  }
  if (opts.statusFilter && opts.statusFilter !== "All") {
    where += " AND COALESCE(application_status, 'Open') = ?";
    params.push(opts.statusFilter);
  }

  const totalSchemes = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE status = 'Verified'").get() as { c: number })?.c || 0;
  const openCount = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE COALESCE(application_status, 'Open') = 'Open'").get() as { c: number })?.c || 0;
  const closedCount = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE COALESCE(application_status, 'Open') IN ('Closed', 'Discontinued') OR status = 'Discontinued'").get() as { c: number })?.c || 0;
  const upcomingCount = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE COALESCE(application_status, 'Open') = 'Upcoming'").get() as { c: number })?.c || 0;
  const closingSoonCount = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE COALESCE(application_status, 'Open') = 'Closing Soon'").get() as { c: number })?.c || 0;

  const latestSync = db.prepare("SELECT * FROM scheme_sync_runs ORDER BY synced_at DESC LIMIT 1").get() as any;

  const rows = db
    .prepare(
      `SELECT * FROM schemes${where}
       ORDER BY CASE WHEN COALESCE(application_status, 'Open') IN ('Closing Soon', 'Upcoming') THEN 0 WHEN COALESCE(application_status, 'Open') = 'Closed' THEN 1 ELSE 2 END,
                last_verified DESC,
                title ASC
       LIMIT ?`
    )
    .all(...params, limit) as any[];

  return {
    syncInfo: {
      totalSchemes,
      openCount,
      closedCount,
      upcomingCount,
      closingSoonCount,
      lastSyncedAt: latestSync?.synced_at || new Date().toISOString(),
    },
    updates: rows.map(r => mapDbRowToAiSchemeCard(r)),
  };
}
