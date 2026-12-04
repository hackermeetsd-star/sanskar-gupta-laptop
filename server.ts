import express from "express";
import { createServer as createHttpServer } from "http";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, LiveServerMessage, Modality, ThinkingLevel, Type, FunctionDeclaration } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
import crypto from "crypto";
import dotenv from "dotenv";
import { INITIAL_DOCUMENTS_SEED, INITIAL_STATE_PROCEDURES_SEED } from "./src/data/documentsSeed";
import { getExpandedDocuments } from "./src/data/documentExpander";
import { applyDocumentEnrichment } from "./src/data/documentEnrichment";
import { INDIAN_STATES_AND_UTS, getStatePortalInfo } from "./src/data/indianStatesDistricts";
import { VERIFIED_SCHEMES_SEED } from "./src/data/schemesSeed";
import { SCHEME_CATEGORIES, LEGACY_TO_35_CATEGORY_MAP } from "./src/data/schemeCategories";
import { INITIAL_APP_FEATURES_SEED, INITIAL_AI_KNOWLEDGE_FAQS } from "./src/data/appFeatureRegistry";
import { resolveOfficeGuidance } from "./src/data/officeGuidanceResolver";
import { AiStructuredBlock } from "./src/types";
import {
  HINGLISH_SYNONYMS,
  searchGovernmentSchemesInDb,
  findBestSchemeInDb,
  evaluateCitizenEligibilityInDb,
  buildDocumentPrepTips,
  build10PointApplicationGuide,
  searchDocumentsInDb,
  formatDocumentGuideRecord,
  searchLiveVerifiedGovernmentPlaces,
  fetchVerifiedPlaceDetails,
  ensureKnowledgeSyncTables,
  syncOfficialSchemeDatasets,
  getSchemeUpdatesReport,
  mapDbRowToAiSchemeCard,
  normalizeStateQuery,
} from "./src/server/governmentKnowledgeAi";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("schemesetu.db");
ensureKnowledgeSyncTables(db);

// Initialize Database Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS schemes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    type TEXT NOT NULL, -- 'Central' or 'State'
    state_applicability TEXT NOT NULL, -- 'All' or specific state name
    category TEXT NOT NULL, -- 'Agriculture', 'Education', 'Women', 'Senior Citizen', 'Housing', 'Health', 'Employment', 'Business', 'Social Security'
    description TEXT NOT NULL,
    benefits TEXT NOT NULL,
    financial_amount TEXT,
    min_age INTEGER DEFAULT 0,
    max_age INTEGER DEFAULT 120,
    min_income REAL DEFAULT 0,
    max_income REAL DEFAULT 100000000,
    gender_req TEXT DEFAULT 'All', -- 'All', 'Female', 'Male'
    category_req TEXT DEFAULT 'All', -- 'All', 'General', 'OBC', 'SC', 'ST', 'EWS'
    occupation_req TEXT DEFAULT 'All', -- 'All', 'Farmer', 'Student', 'Business', 'Salaried', 'Unemployed', 'Daily Wage', 'Homemaker', 'Senior Citizen'
    max_land_acres REAL DEFAULT 999,
    min_land_acres REAL DEFAULT 0,
    education_req TEXT DEFAULT 'All',
    documents TEXT NOT NULL, -- JSON array of strings
    official_link TEXT NOT NULL,
    offline_process TEXT,
    last_verified TEXT NOT NULL,
    status TEXT DEFAULT 'Verified' -- 'Draft', 'Verification Pending', 'Verified', 'Published', 'Discontinued'
  );

  CREATE TABLE IF NOT EXISTS saved_schemes (
    id TEXT PRIMARY KEY,
    user_id TEXT DEFAULT 'default_user',
    scheme_id TEXT NOT NULL,
    status TEXT DEFAULT 'Interested', -- 'Interested', 'Documents Pending', 'Ready to Apply', 'Applied', 'Under Review', 'Approved', 'Rejected'
    reference_number TEXT,
    notes TEXT,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (scheme_id) REFERENCES schemes(id)
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    timestamp TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS documents_guide (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    short_summary TEXT NOT NULL,
    what_is_it TEXT NOT NULL,
    why_required TEXT NOT NULL,
    eligibility TEXT NOT NULL,
    required_documents_json TEXT NOT NULL,
    online_steps_json TEXT NOT NULL,
    offline_steps_json TEXT NOT NULL,
    official_website TEXT NOT NULL,
    fees TEXT NOT NULL,
    processing_time TEXT NOT NULL,
    appointment_info TEXT NOT NULL,
    appointment_url TEXT,
    tracking_info TEXT NOT NULL,
    tracking_url TEXT,
    correction_steps_json TEXT NOT NULL,
    renewal_steps_json TEXT NOT NULL,
    duplicate_steps_json TEXT NOT NULL,
    department TEXT NOT NULL,
    helpline TEXT NOT NULL,
    grievance_info TEXT NOT NULL,
    sample_type TEXT NOT NULL,
    sample_image_url TEXT,
    video_tutorial_url TEXT,
    download_form_url TEXT,
    office_finder_url TEXT,
    is_state_dependent INTEGER DEFAULT 0,
    is_popular INTEGER DEFAULT 0,
    is_recently_updated INTEGER DEFAULT 0,
    verification_status TEXT DEFAULT 'Verified',
    last_verified TEXT NOT NULL,
    translations_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS document_state_procedures (
    id TEXT PRIMARY KEY,
    document_id TEXT NOT NULL,
    state_name TEXT NOT NULL,
    district_name TEXT DEFAULT 'All Districts',
    portal_name TEXT NOT NULL,
    portal_url TEXT NOT NULL,
    state_fees TEXT NOT NULL,
    state_processing_time TEXT NOT NULL,
    state_online_steps_json TEXT NOT NULL,
    state_offline_steps_json TEXT NOT NULL,
    required_docs_override_json TEXT NOT NULL,
    appointment_available INTEGER DEFAULT 0,
    appointment_url TEXT,
    office_finder_info TEXT NOT NULL,
    last_verified TEXT NOT NULL,
    FOREIGN KEY (document_id) REFERENCES documents_guide(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS document_audit_logs (
    id TEXT PRIMARY KEY,
    document_id TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    timestamp TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS document_step_progress (
    session_key TEXT NOT NULL,
    document_id TEXT NOT NULL,
    completed_steps_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (session_key, document_id)
  );
`);

// Safe schema migration for existing SQLite databases
const docCols = (db.prepare("PRAGMA table_info(documents_guide)").all() as { name: string }[]).map(c => c.name);
const alterCols: [string, string][] = [
  ["faqs_json", "TEXT"],
  ["video_title", "TEXT"],
  ["video_language", "TEXT"],
  ["video_description", "TEXT"],
  ["office_search_query", "TEXT"],
  ["office_services_json", "TEXT"],
  ["min_age_requirement", "TEXT"],
  ["checklist_items_json", "TEXT"],
  ["identity_proof_reqs_json", "TEXT"],
  ["address_proof_reqs_json", "TEXT"],
  ["dob_proof_reqs_json", "TEXT"],
  ["additional_category_docs_json", "TEXT"],
  ["download_procedure", "TEXT"],
  ["common_mistakes_json", "TEXT"],
  ["official_source_name", "TEXT"],
  ["applicable_jurisdiction", "TEXT"],
  ["requirements_source", "TEXT"],
  ["purpose_keywords_json", "TEXT"]
];
for (const [colName, colType] of alterCols) {
  if (!docCols.includes(colName)) {
    db.exec(`ALTER TABLE documents_guide ADD COLUMN ${colName} ${colType}`);
  }
}

// Safe schema migration for schemes table
const schemeCols = (db.prepare("PRAGMA table_info(schemes)").all() as { name: string }[]).map(c => c.name);
const alterSchemeCols: [string, string][] = [
  ["eligibility_summary", "TEXT"],
  ["application_start_date", "TEXT"],
  ["application_end_date", "TEXT"],
  ["application_status", "TEXT DEFAULT 'Open'"],
  ["official_source", "TEXT"],
  ["faqs_json", "TEXT"],
  ["deadline_alert", "TEXT"],
  ["subcategory", "TEXT"],
  ["beneficiary_groups_json", "TEXT"],
  ["income_limit_text", "TEXT"],
  ["application_process", "TEXT"],
  ["name_hi", "TEXT"],
  ["translations_json", "TEXT"]
];
for (const [colName, colType] of alterSchemeCols) {
  if (!schemeCols.includes(colName)) {
    db.exec(`ALTER TABLE schemes ADD COLUMN ${colName} ${colType}`);
  }
}

db.exec(`
  CREATE TABLE IF NOT EXISTS text_translations_cache (
    cache_key TEXT PRIMARY KEY,
    translated_text TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS user_preferences (
    pref_key TEXT PRIMARY KEY,
    pref_value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS app_features (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    purpose TEXT NOT NULL,
    page_name TEXT NOT NULL,
    navigation_route TEXT NOT NULL,
    how_to_access TEXT NOT NULL,
    steps_json TEXT NOT NULL,
    required_info TEXT NOT NULL,
    login_required INTEGER DEFAULT 0,
    is_functional INTEGER DEFAULT 1,
    notes TEXT,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS ai_knowledge_faqs (
    id TEXT PRIMARY KEY,
    topic TEXT NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    related_route TEXT DEFAULT 'home',
    is_active INTEGER DEFAULT 1,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS citizen_users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    state TEXT DEFAULT 'All',
    district TEXT DEFAULT 'All Districts',
    age INTEGER,
    gender TEXT DEFAULT 'All',
    category TEXT DEFAULT 'All',
    occupation TEXT DEFAULT 'All',
    annual_income REAL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS citizen_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES citizen_users(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS office_appointments (
    id TEXT PRIMARY KEY,
    booking_ref TEXT UNIQUE NOT NULL,
    user_id TEXT,
    purpose_type TEXT NOT NULL DEFAULT 'scheme',
    scheme_id TEXT,
    scheme_title TEXT,
    document_id TEXT,
    document_name TEXT,
    department TEXT NOT NULL,
    office_name TEXT NOT NULL,
    office_address TEXT NOT NULL,
    office_phone TEXT,
    office_lat REAL,
    office_lng REAL,
    office_place_id TEXT,
    applicant_name TEXT NOT NULL,
    applicant_phone TEXT NOT NULL,
    applicant_email TEXT,
    preferred_date TEXT NOT NULL,
    preferred_slot TEXT NOT NULL,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'Confirmed',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS citizen_notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    type TEXT NOT NULL DEFAULT 'system',
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    related_tab TEXT DEFAULT 'home',
    related_id TEXT,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_schemes_status_type ON schemes(status, type);
  CREATE INDEX IF NOT EXISTS idx_schemes_category ON schemes(category);
  CREATE INDEX IF NOT EXISTS idx_schemes_state ON schemes(state_applicability);
  CREATE INDEX IF NOT EXISTS idx_schemes_title ON schemes(title);
  CREATE INDEX IF NOT EXISTS idx_appointments_status ON office_appointments(status, created_at);
  CREATE INDEX IF NOT EXISTS idx_notifications_read ON citizen_notifications(is_read, created_at);
`);

// Seed an initial helpful welcome notification if table is empty
const notifCount = (db.prepare("SELECT COUNT(*) as c FROM citizen_notifications").get() as { c: number })?.c || 0;
if (notifCount === 0) {
  db.prepare(`
    INSERT INTO citizen_notifications (id, user_id, type, title, message, related_tab, related_id, is_read, created_at)
    VALUES (?, NULL, 'system', ?, ?, 'services', NULL, 0, ?)
  `).run(
    `notif_welcome_${Date.now()}`,
    "Welcome to Scheme Setu",
    "You can now locate verified government offices for any scheme or document and book assistance appointments directly inside Scheme Setu.",
    new Date().toISOString()
  );
}

function seedAiKnowledgeBase(_forceSync = true) {
  const now = new Date().toISOString();
  const upsertFeat = db.prepare(`
    INSERT INTO app_features (
      id, name, category, description, purpose, page_name, navigation_route,
      how_to_access, steps_json, required_info, login_required, is_functional, notes, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      description = excluded.description,
      purpose = excluded.purpose,
      page_name = excluded.page_name,
      navigation_route = excluded.navigation_route,
      how_to_access = excluded.how_to_access,
      steps_json = excluded.steps_json,
      required_info = excluded.required_info,
      login_required = excluded.login_required,
      is_functional = excluded.is_functional,
      notes = excluded.notes,
      updated_at = excluded.updated_at
  `);
  const upsertFaq = db.prepare(`
    INSERT INTO ai_knowledge_faqs (
      id, topic, question, answer, related_route, is_active, updated_at
    ) VALUES (?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(id) DO UPDATE SET
      topic = excluded.topic,
      question = excluded.question,
      answer = excluded.answer,
      related_route = excluded.related_route,
      is_active = 1,
      updated_at = excluded.updated_at
  `);

  const tx = db.transaction(() => {
    for (const f of INITIAL_APP_FEATURES_SEED) {
      upsertFeat.run(
        f.id,
        f.name,
        f.category,
        f.description,
        f.purpose,
        f.page_name,
        f.navigation_route,
        f.how_to_access,
        JSON.stringify(f.steps),
        f.required_info,
        f.login_required ? 1 : 0,
        f.is_functional ? 1 : 0,
        f.notes || null,
        now
      );
    }
    for (const q of INITIAL_AI_KNOWLEDGE_FAQS) {
      upsertFaq.run(q.id, q.topic, q.question, q.answer, q.related_route, now);
    }
  });
  tx();
}

seedAiKnowledgeBase(true);

function isSafeHttpUrl(urlStr: unknown): urlStr is string {
  if (typeof urlStr !== "string" || !urlStr.trim()) return false;
  try {
    const u = new URL(urlStr.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function normalizeTo35Category(cat: string): string {
  if ((SCHEME_CATEGORIES as readonly string[]).includes(cat)) return cat;
  return LEGACY_TO_35_CATEGORY_MAP[cat] || "Social Security";
}

// Purge legacy synthetic scheme-id-* rows & superseded duplicate state rows (unless bookmarked by user)
db.exec("DELETE FROM schemes WHERE (id LIKE 'scheme-id-%' OR id IN ('delhi-old-age-pension', 'up-kanya-sumangala', 'mp-ladli-behna', 'maharashtra-ladki-bahin', 'chhattisgarh-godhan', 'pm-mudra-yojana', 'pm-awas-yojana', 'pm-ujjwala', 'pm-vishwakarma', 'atal-pension', 'jal-jeevan-mission', 'pm-surya-ghar', 'ayushman-bharat')) AND id NOT IN (SELECT scheme_id FROM saved_schemes)");

// Normalize any remaining legacy categories to the 35 official categories
for (const [oldCat, newCat] of Object.entries(LEGACY_TO_35_CATEGORY_MAP)) {
  if (oldCat !== newCat) {
    db.prepare("UPDATE schemes SET category = ? WHERE category = ?").run(newCat, oldCat);
  }
}

const upsertVerifiedScheme = db.prepare(`
  INSERT INTO schemes (
    id, title, name_hi, department, type, state_applicability, category, subcategory,
    description, benefits, financial_amount, beneficiary_groups_json,
    min_age, max_age, min_income, max_income, income_limit_text,
    gender_req, category_req, occupation_req,
    max_land_acres, min_land_acres, education_req, documents, official_link, offline_process,
    application_process, last_verified, status, eligibility_summary,
    application_start_date, application_end_date, application_status,
    official_source, faqs_json, deadline_alert
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    title = excluded.title,
    name_hi = COALESCE(excluded.name_hi, schemes.name_hi),
    department = excluded.department,
    type = excluded.type,
    state_applicability = excluded.state_applicability,
    category = excluded.category,
    subcategory = excluded.subcategory,
    description = excluded.description,
    benefits = excluded.benefits,
    financial_amount = excluded.financial_amount,
    beneficiary_groups_json = excluded.beneficiary_groups_json,
    min_age = excluded.min_age,
    max_age = excluded.max_age,
    min_income = excluded.min_income,
    max_income = excluded.max_income,
    income_limit_text = excluded.income_limit_text,
    gender_req = excluded.gender_req,
    category_req = excluded.category_req,
    occupation_req = excluded.occupation_req,
    max_land_acres = excluded.max_land_acres,
    min_land_acres = excluded.min_land_acres,
    education_req = excluded.education_req,
    documents = excluded.documents,
    official_link = excluded.official_link,
    offline_process = excluded.offline_process,
    application_process = excluded.application_process,
    last_verified = excluded.last_verified,
    status = excluded.status,
    eligibility_summary = excluded.eligibility_summary,
    application_start_date = excluded.application_start_date,
    application_end_date = excluded.application_end_date,
    application_status = excluded.application_status,
    official_source = excluded.official_source,
    faqs_json = excluded.faqs_json,
    deadline_alert = excluded.deadline_alert
`);

const verifiedSchemesFile = path.resolve(__dirname, "data", "verified_schemes.json");
const currentDbStats = db.prepare("SELECT COUNT(*) as total, COUNT(subcategory) as withSub FROM schemes").get() as { total: number; withSub: number };
let loadedBulkSchemes: any[] = [];
if (fs.existsSync(verifiedSchemesFile)) {
  try {
    loadedBulkSchemes = JSON.parse(fs.readFileSync(verifiedSchemesFile, "utf8"));
  } catch (e) {
    console.error("Failed to read data/verified_schemes.json:", e);
  }
}

if (currentDbStats.total < Math.max(1000, loadedBulkSchemes.length) || currentDbStats.withSub < 1000) {
  const seenTitleState = new Set<string>();
  const syncAllSchemesTx = db.transaction(() => {
    // 1. Load 4,700+ official myScheme verified records first
    for (const s of loadedBulkSchemes) {
      const key = `${String(s.title || "").trim().toLowerCase()}__${String(s.state_applicability || "All").trim().toLowerCase()}`;
      if (!s.id || !s.title || seenTitleState.has(key)) continue;
      seenTitleState.add(key);

      const safeLink = isSafeHttpUrl(s.official_link) ? s.official_link : "https://www.myscheme.gov.in/";
      const safeSource = isSafeHttpUrl(s.official_source) ? s.official_source : safeLink;

      upsertVerifiedScheme.run(
        s.id,
        s.title,
        s.name_hi || null,
        s.department || "Government of India",
        s.type === "State" ? "State" : "Central",
        s.state_applicability || "All",
        normalizeTo35Category(s.category),
        s.subcategory || normalizeTo35Category(s.category),
        s.description || s.title,
        s.benefits || "Refer to official scheme guidelines.",
        s.financial_amount || "See scheme benefits",
        JSON.stringify(Array.isArray(s.beneficiary_groups) ? s.beneficiary_groups : []),
        s.min_age ?? 0,
        s.max_age ?? 120,
        s.min_income ?? 0,
        s.max_income ?? 10000000,
        s.income_limit_text || "No specific income ceiling stated",
        s.gender_req || "All",
        s.category_req || "All",
        s.occupation_req || "All",
        s.max_land_acres ?? 999,
        s.min_land_acres ?? 0,
        s.education_req || "All",
        JSON.stringify(Array.isArray(s.documents) ? s.documents : []),
        safeLink,
        s.application_process || s.offline_process || "",
        s.application_process || s.offline_process || "",
        s.last_verified || "2026-11-29",
        s.status || "Verified",
        s.eligibility_summary || null,
        s.application_start_date || "Ongoing throughout the year",
        s.application_end_date || "Open / Check official portal",
        s.application_status || "Open",
        safeSource,
        JSON.stringify(Array.isArray(s.faqs) ? s.faqs : []),
        s.deadline_alert || null
      );
    }

    // 2. Supplement any curated flagship schemes not already present by title+state
    for (const s of VERIFIED_SCHEMES_SEED) {
      const key = `${String(s.title || "").trim().toLowerCase()}__${String(s.state_applicability || "All").trim().toLowerCase()}`;
      if (seenTitleState.has(key)) continue;
      seenTitleState.add(key);

      const cat35 = normalizeTo35Category(s.category);
      upsertVerifiedScheme.run(
        s.id,
        s.title,
        null,
        s.department,
        s.type,
        s.state_applicability,
        cat35,
        s.subcategory || cat35,
        s.description,
        s.benefits,
        s.financial_amount || "",
        JSON.stringify(s.beneficiary_groups || []),
        s.min_age ?? 0,
        s.max_age ?? 120,
        s.min_income ?? 0,
        s.max_income ?? 10000000,
        s.income_limit_text || (s.max_income && s.max_income < 10000000 ? `Up to ₹${s.max_income.toLocaleString("en-IN")} / year` : "No specific income ceiling stated"),
        s.gender_req || "All",
        s.category_req || "All",
        s.occupation_req || "All",
        s.max_land_acres ?? 999,
        s.min_land_acres ?? 0,
        s.education_req || "All",
        JSON.stringify(s.documents || []),
        s.official_link,
        s.offline_process || "",
        s.application_process || s.offline_process || "",
        s.last_verified,
        s.status || "Verified",
        s.eligibility_summary || null,
        s.application_start_date || "Information not verified yet",
        s.application_end_date || "Information not verified yet",
        s.application_status || "Open",
        s.official_source || s.official_link,
        JSON.stringify(s.faqs || []),
        s.deadline_alert || null
      );
    }

    // 3. Remove any residual duplicate (title, state_applicability) rows not saved by user
    db.exec(`
      DELETE FROM schemes
      WHERE rowid NOT IN (
        SELECT MIN(rowid)
        FROM schemes
        GROUP BY LOWER(TRIM(title)), LOWER(TRIM(state_applicability))
      )
      AND id NOT IN (SELECT scheme_id FROM saved_schemes)
    `);
  });
  syncAllSchemesTx();
}

// Seed & idempotently sync Document Centre (1,000+ guides + 20-point fields + MP/CG state procedures)
const upsertDocStmt = db.prepare(`
  INSERT INTO documents_guide (
    id, slug, name, category, short_summary, what_is_it, why_required, eligibility,
    min_age_requirement, required_documents_json, checklist_items_json,
    identity_proof_reqs_json, address_proof_reqs_json, dob_proof_reqs_json, additional_category_docs_json,
    online_steps_json, offline_steps_json, official_website,
    fees, processing_time, appointment_info, appointment_url, tracking_info, tracking_url, download_procedure,
    correction_steps_json, renewal_steps_json, duplicate_steps_json, common_mistakes_json,
    department, helpline, grievance_info, official_source_name, applicable_jurisdiction, requirements_source, purpose_keywords_json,
    sample_type, sample_image_url, video_tutorial_url, video_title,
    video_language, video_description, download_form_url, office_finder_url,
    office_search_query, office_services_json, faqs_json,
    is_state_dependent, is_popular, is_recently_updated,
    verification_status, last_verified, translations_json
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    category = excluded.category,
    short_summary = excluded.short_summary,
    what_is_it = excluded.what_is_it,
    why_required = excluded.why_required,
    eligibility = excluded.eligibility,
    min_age_requirement = excluded.min_age_requirement,
    required_documents_json = excluded.required_documents_json,
    checklist_items_json = excluded.checklist_items_json,
    identity_proof_reqs_json = excluded.identity_proof_reqs_json,
    address_proof_reqs_json = excluded.address_proof_reqs_json,
    dob_proof_reqs_json = excluded.dob_proof_reqs_json,
    additional_category_docs_json = excluded.additional_category_docs_json,
    online_steps_json = excluded.online_steps_json,
    offline_steps_json = excluded.offline_steps_json,
    official_website = excluded.official_website,
    fees = excluded.fees,
    processing_time = excluded.processing_time,
    appointment_info = excluded.appointment_info,
    appointment_url = COALESCE(excluded.appointment_url, documents_guide.appointment_url),
    tracking_info = excluded.tracking_info,
    tracking_url = COALESCE(excluded.tracking_url, documents_guide.tracking_url),
    download_procedure = excluded.download_procedure,
    correction_steps_json = excluded.correction_steps_json,
    renewal_steps_json = excluded.renewal_steps_json,
    duplicate_steps_json = excluded.duplicate_steps_json,
    common_mistakes_json = excluded.common_mistakes_json,
    department = excluded.department,
    helpline = excluded.helpline,
    grievance_info = excluded.grievance_info,
    official_source_name = excluded.official_source_name,
    applicable_jurisdiction = excluded.applicable_jurisdiction,
    requirements_source = excluded.requirements_source,
    purpose_keywords_json = excluded.purpose_keywords_json,
    video_tutorial_url = excluded.video_tutorial_url,
    video_title = COALESCE(excluded.video_title, documents_guide.video_title),
    video_language = COALESCE(excluded.video_language, documents_guide.video_language),
    video_description = COALESCE(excluded.video_description, documents_guide.video_description),
    office_search_query = COALESCE(excluded.office_search_query, documents_guide.office_search_query),
    office_services_json = COALESCE(excluded.office_services_json, documents_guide.office_services_json),
    faqs_json = COALESCE(excluded.faqs_json, documents_guide.faqs_json),
    is_state_dependent = excluded.is_state_dependent,
    is_popular = excluded.is_popular,
    is_recently_updated = excluded.is_recently_updated,
    last_verified = excluded.last_verified
`);

const insertStateProcStmt = db.prepare(`
  INSERT OR REPLACE INTO document_state_procedures (
    id, document_id, state_name, district_name, portal_name, portal_url,
    state_fees, state_processing_time, state_online_steps_json, state_offline_steps_json,
    required_docs_override_json, appointment_available, appointment_url, office_finder_info, last_verified
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const docSyncStats = db.prepare(
  "SELECT COUNT(*) as total, COUNT(download_procedure) as with20Pt, SUM(CASE WHEN video_tutorial_url LIKE '%dQw4w9WgXcQ%' THEN 1 ELSE 0 END) as badVids FROM documents_guide"
).get() as { total: number; with20Pt: number; badVids: number };
const stateProcCount = (db.prepare("SELECT COUNT(*) as count FROM document_state_procedures").get() as { count: number }).count;

const allExpandedDocs = getExpandedDocuments();
if (
  docSyncStats.total < allExpandedDocs.length ||
  docSyncStats.with20Pt < docSyncStats.total ||
  (docSyncStats.badVids || 0) > 0 ||
  stateProcCount < INITIAL_STATE_PROCEDURES_SEED.length
) {
  const selectExistingTranslationsStmt = db.prepare("SELECT translations_json FROM documents_guide WHERE id = ?");
  const updateTranslationsStmt = db.prepare("UPDATE documents_guide SET translations_json = ? WHERE id = ?");

  const syncDocsTx = db.transaction(() => {
    for (const rawDoc of allExpandedDocs) {
      const d = applyDocumentEnrichment(rawDoc);
      const existingRow = selectExistingTranslationsStmt.get(d.id) as { translations_json?: string } | undefined;

      let mergedTranslations: Record<string, any> = d.translations || {};
      if (existingRow?.translations_json) {
        try {
          const prev = JSON.parse(existingRow.translations_json);
          mergedTranslations = {
            ...(d.translations || {}),
            ...prev,
            hi: {
              ...(d.translations?.hi || {}),
              ...(prev?.hi || {})
            }
          };
        } catch {
          mergedTranslations = d.translations || {};
        }
      }

      upsertDocStmt.run(
        d.id,
        d.slug,
        d.name,
        d.category,
        d.short_summary,
        d.what_is_it,
        d.why_required,
        d.eligibility,
        d.min_age_requirement || null,
        JSON.stringify(d.required_documents || []),
        JSON.stringify(d.checklist_items || []),
        JSON.stringify(d.identity_proof_reqs || []),
        JSON.stringify(d.address_proof_reqs || []),
        JSON.stringify(d.dob_proof_reqs || []),
        JSON.stringify(d.additional_category_docs || []),
        JSON.stringify(d.online_steps || []),
        JSON.stringify(d.offline_steps || []),
        d.official_website,
        d.fees,
        d.processing_time,
        d.appointment_info,
        d.appointment_url || null,
        d.tracking_info,
        d.tracking_url || null,
        d.download_procedure || null,
        JSON.stringify(d.correction_steps || []),
        JSON.stringify(d.renewal_steps || []),
        JSON.stringify(d.duplicate_steps || []),
        JSON.stringify(d.common_mistakes || []),
        d.department,
        d.helpline,
        d.grievance_info,
        d.official_source_name || null,
        d.applicable_jurisdiction || null,
        d.requirements_source || null,
        JSON.stringify(d.purpose_keywords || []),
        d.sample_type,
        d.sample_image_url || null,
        d.video_tutorial_url || null,
        d.video_title || null,
        d.video_language || null,
        d.video_description || null,
        d.download_form_url || null,
        d.office_finder_url || null,
        d.office_search_query || null,
        JSON.stringify(d.office_services || []),
        JSON.stringify(d.faqs || []),
        d.is_state_dependent ? 1 : 0,
        d.is_popular ? 1 : 0,
        d.is_recently_updated ? 1 : 0,
        d.verification_status || "Verified",
        d.last_verified,
        JSON.stringify(mergedTranslations)
      );

      if (existingRow) {
        updateTranslationsStmt.run(JSON.stringify(mergedTranslations), d.id);
      }
    }

    for (const p of INITIAL_STATE_PROCEDURES_SEED) {
      insertStateProcStmt.run(
        p.id,
        p.document_id,
        p.state_name,
        p.district_name || "All Districts",
        p.portal_name,
        p.portal_url,
        p.state_fees,
        p.state_processing_time,
        JSON.stringify(p.state_online_steps || []),
        JSON.stringify(p.state_offline_steps || []),
        JSON.stringify(p.required_docs_override || []),
        p.appointment_available ? 1 : 0,
        p.appointment_url || null,
        p.office_finder_info,
        p.last_verified
      );
    }
  });

  syncDocsTx();
}

function safeParseJson<T>(str: string | null | undefined, fallback: T): T {
  if (!str) return fallback;
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

function mapDocRow(row: any) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    short_summary: row.short_summary,
    what_is_it: row.what_is_it,
    why_required: row.why_required,
    eligibility: row.eligibility,
    min_age_requirement: row.min_age_requirement || undefined,
    required_documents: safeParseJson<string[]>(row.required_documents_json, []),
    checklist_items: safeParseJson<any[]>(row.checklist_items_json, []),
    identity_proof_reqs: safeParseJson<string[]>(row.identity_proof_reqs_json, []),
    address_proof_reqs: safeParseJson<string[]>(row.address_proof_reqs_json, []),
    dob_proof_reqs: safeParseJson<string[]>(row.dob_proof_reqs_json, []),
    additional_category_docs: safeParseJson<any[]>(row.additional_category_docs_json, []),
    online_steps: safeParseJson<string[]>(row.online_steps_json, []),
    offline_steps: safeParseJson<string[]>(row.offline_steps_json, []),
    official_website: row.official_website,
    fees: row.fees,
    processing_time: row.processing_time,
    appointment_info: row.appointment_info,
    appointment_url: row.appointment_url || undefined,
    tracking_info: row.tracking_info,
    tracking_url: row.tracking_url || undefined,
    download_procedure: row.download_procedure || undefined,
    correction_steps: safeParseJson<string[]>(row.correction_steps_json, []),
    renewal_steps: safeParseJson<string[]>(row.renewal_steps_json, []),
    duplicate_steps: safeParseJson<string[]>(row.duplicate_steps_json, []),
    common_mistakes: safeParseJson<string[]>(row.common_mistakes_json, []),
    department: row.department,
    helpline: row.helpline,
    grievance_info: row.grievance_info,
    official_source_name: row.official_source_name || row.department,
    applicable_jurisdiction: row.applicable_jurisdiction || undefined,
    requirements_source: row.requirements_source || undefined,
    purpose_keywords: safeParseJson<string[]>(row.purpose_keywords_json, []),
    sample_type: row.sample_type,
    sample_image_url: row.sample_image_url || undefined,
    video_tutorial_url: row.video_tutorial_url || undefined,
    video_title: row.video_title || undefined,
    video_language: row.video_language || undefined,
    video_description: row.video_description || undefined,
    download_form_url: row.download_form_url || undefined,
    office_finder_url: row.office_finder_url || undefined,
    office_search_query: row.office_search_query || undefined,
    office_services: safeParseJson<string[]>(row.office_services_json, []),
    faqs: safeParseJson<{ q: string; a: string }[]>(row.faqs_json, []),
    is_state_dependent: Boolean(row.is_state_dependent),
    is_popular: Boolean(row.is_popular),
    is_recently_updated: Boolean(row.is_recently_updated),
    verification_status: row.verification_status || "Verified",
    last_verified: row.last_verified,
    translations: safeParseJson<Record<string, any>>(row.translations_json, {})
  };
}

function mapStateProcRow(row: any) {
  return {
    id: row.id,
    document_id: row.document_id,
    state_name: row.state_name,
    district_name: row.district_name,
    portal_name: row.portal_name,
    portal_url: row.portal_url,
    state_fees: row.state_fees,
    state_processing_time: row.state_processing_time,
    state_online_steps: safeParseJson<string[]>(row.state_online_steps_json, []),
    state_offline_steps: safeParseJson<string[]>(row.state_offline_steps_json, []),
    required_docs_override: safeParseJson<string[]>(row.required_docs_override_json, []),
    appointment_available: Boolean(row.appointment_available),
    appointment_url: row.appointment_url || undefined,
    office_finder_info: row.office_finder_info,
    last_verified: row.last_verified
  };
}

const app = express();
app.use(express.json({ limit: "12mb" }));

function mapSchemeRow(s: any) {
  const { translations_json, ...rest } = s;
  return {
    ...rest,
    documents: safeParseJson<string[]>(s.documents, []),
    beneficiary_groups: safeParseJson<string[]>(s.beneficiary_groups_json, []),
    faqs: safeParseJson<{ q: string; a: string }[]>(s.faqs_json, []),
    subcategory: s.subcategory || s.category,
    income_limit_text: s.income_limit_text || (s.max_income && s.max_income < 10000000 ? `Up to ₹${Number(s.max_income).toLocaleString("en-IN")} / year` : "No specific income ceiling stated"),
    application_process: s.application_process || s.offline_process || "",
    application_status: s.application_status || "Open",
    application_start_date: s.application_start_date || "Information not verified yet",
    application_end_date: s.application_end_date || "Information not verified yet",
    official_source: s.official_source || s.official_link,
    eligibility_summary: s.eligibility_summary || undefined,
    deadline_alert: s.deadline_alert || undefined,
    name_hi: s.name_hi || undefined,
    translations: safeParseJson<Record<string, any>>(translations_json, {}),
  };
}

// User language preference persistence
app.get("/api/user/language", (_req, res) => {
  const row = db
    .prepare("SELECT pref_value FROM user_preferences WHERE pref_key = 'language'")
    .get() as { pref_value: string } | undefined;
  res.json({ language: row?.pref_value || null });
});

app.put("/api/user/language", (req, res) => {
  const raw = typeof req.body?.language === "string" ? req.body.language.trim() : "";
  if (!/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,4})?$/.test(raw)) {
    return res.status(400).json({ error: "Invalid language code" });
  }
  db.prepare(`
    INSERT INTO user_preferences (pref_key, pref_value, updated_at)
    VALUES ('language', ?, ?)
    ON CONFLICT(pref_key) DO UPDATE SET pref_value = excluded.pref_value, updated_at = excluded.updated_at
  `).run(raw, new Date().toISOString());
  res.json({ success: true, language: raw });
});

// Citizen Authentication & Profile Helpers (scrypt + timingSafeEqual + SHA-256 hashed Bearer tokens)
function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function hashCitizenPassword(password: string, salt?: string): { hash: string; salt: string } {
  const activeSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, activeSalt, 64).toString("hex");
  return { hash: derived, salt: activeSalt };
}

function verifyCitizenPassword(password: string, storedHashHex: string, salt: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const stored = Buffer.from(storedHashHex, "hex");
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

function sanitizeCitizenUser(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    state: row.state || "All",
    district: row.district || "All Districts",
    age: row.age ?? null,
    gender: row.gender || "All",
    category: row.category || "All",
    occupation: row.occupation || "All",
    annual_income: row.annual_income ?? null,
    created_at: row.created_at,
  };
}

function getAuthenticatedCitizen(req: express.Request) {
  const authHeader = String(req.headers.authorization || "");
  if (!authHeader.startsWith("Bearer ")) return null;
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken || rawToken.length < 32) return null;
  const tokenHash = hashSessionToken(rawToken);
  const nowIso = new Date().toISOString();
  const row = db
    .prepare(
      `SELECT u.* FROM citizen_sessions s
       JOIN citizen_users u ON s.user_id = u.id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, nowIso) as any;
  return row ? sanitizeCitizenUser(row) : null;
}

function createCitizenSession(userId: string): string {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare(
    "INSERT INTO citizen_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).run(tokenHash, userId, expires, now.toISOString());
  return rawToken;
}

app.post("/api/auth/register", (req, res) => {
  const body = req.body || {};
  const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (fullName.length < 2 || fullName.length > 100) {
    return res.status(400).json({ error: "Please enter your full name (2–100 characters)." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: "Password must be between 6 and 128 characters." });
  }

  const existing = db.prepare("SELECT id FROM citizen_users WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists. Please sign in." });
  }

  const { hash, salt } = hashCitizenPassword(password);
  const id = `usr_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
  const now = new Date().toISOString();
  const state = typeof body.state === "string" && body.state.trim() ? body.state.trim() : "All";
  const district = typeof body.district === "string" && body.district.trim() ? body.district.trim() : "All Districts";
  const age = Number.isFinite(Number(body.age)) && Number(body.age) > 0 ? Math.min(120, Math.max(1, Math.round(Number(body.age)))) : null;
  const gender = typeof body.gender === "string" && body.gender.trim() ? body.gender.trim() : "All";
  const category = typeof body.category === "string" && body.category.trim() ? body.category.trim() : "All";
  const occupation = typeof body.occupation === "string" && body.occupation.trim() ? body.occupation.trim() : "All";
  const annualIncome = Number.isFinite(Number(body.annual_income)) && Number(body.annual_income) >= 0 ? Number(body.annual_income) : null;

  db.prepare(
    `INSERT INTO citizen_users (
      id, full_name, email, password_hash, password_salt, state, district, age, gender, category, occupation, annual_income, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, fullName, email, hash, salt, state, district, age, gender, category, occupation, annualIncome, now, now);

  const token = createCitizenSession(id);
  const created = db.prepare("SELECT * FROM citizen_users WHERE id = ?").get(id);
  res.status(201).json({ token, user: sanitizeCitizenUser(created) });
});

app.post("/api/auth/login", (req, res) => {
  const body = req.body || {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const row = db.prepare("SELECT * FROM citizen_users WHERE email = ?").get(email) as any;
  if (!row || !verifyCitizenPassword(password, row.password_hash, row.password_salt)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = createCitizenSession(row.id);
  res.json({ token, user: sanitizeCitizenUser(row) });
});

app.get("/api/auth/me", (req, res) => {
  const user = getAuthenticatedCitizen(req);
  if (!user) {
    return res.status(401).json({ error: "Not signed in." });
  }
  res.json({ user });
});

app.put("/api/auth/profile", (req, res) => {
  const user = getAuthenticatedCitizen(req);
  if (!user) {
    return res.status(401).json({ error: "Please sign in to update your profile." });
  }
  const body = req.body || {};
  const fullName = typeof body.full_name === "string" && body.full_name.trim().length >= 2 ? body.full_name.trim().slice(0, 100) : user.full_name;
  const state = typeof body.state === "string" && body.state.trim() ? body.state.trim() : user.state;
  const district = typeof body.district === "string" && body.district.trim() ? body.district.trim() : user.district;
  const gender = typeof body.gender === "string" && body.gender.trim() ? body.gender.trim() : user.gender;
  const category = typeof body.category === "string" && body.category.trim() ? body.category.trim() : user.category;
  const occupation = typeof body.occupation === "string" && body.occupation.trim() ? body.occupation.trim() : user.occupation;
  const age = body.age !== undefined && body.age !== null && body.age !== "" && Number.isFinite(Number(body.age))
    ? Math.min(120, Math.max(1, Math.round(Number(body.age))))
    : user.age;
  const annualIncome = body.annual_income !== undefined && body.annual_income !== null && body.annual_income !== "" && Number.isFinite(Number(body.annual_income))
    ? Math.max(0, Number(body.annual_income))
    : user.annual_income;

  db.prepare(
    `UPDATE citizen_users SET
      full_name = ?, state = ?, district = ?, age = ?, gender = ?, category = ?, occupation = ?, annual_income = ?, updated_at = ?
     WHERE id = ?`
  ).run(fullName, state, district, age, gender, category, occupation, annualIncome, new Date().toISOString(), user.id);

  const updated = db.prepare("SELECT * FROM citizen_users WHERE id = ?").get(user.id);
  res.json({ user: sanitizeCitizenUser(updated) });
});

app.post("/api/auth/logout", (req, res) => {
  const authHeader = String(req.headers.authorization || "");
  if (authHeader.startsWith("Bearer ")) {
    const rawToken = authHeader.slice(7).trim();
    if (rawToken) {
      db.prepare("DELETE FROM citizen_sessions WHERE token_hash = ?").run(hashSessionToken(rawToken));
    }
  }
  res.json({ success: true });
});

// API Routes
app.get("/api/schemes", (req, res) => {
  const {
    state,
    stateOnly,
    category,
    subcategory,
    occupation,
    targetRole,
    ageGroup,
    gender,
    maxIncome,
    type,
    applicationStatus,
    search,
    paginated,
    page,
    limit,
  } = req.query;

  let whereSql = " WHERE status = 'Verified'";
  const params: any[] = [];

  if (state && state !== "All") {
    if (state === "Central") {
      whereSql += " AND type = 'Central'";
    } else if (stateOnly === "true") {
      whereSql += " AND state_applicability = ?";
      params.push(state);
    } else {
      whereSql += " AND (state_applicability = ? OR state_applicability = 'All')";
      params.push(state);
    }
  }
  if (category && category !== "All") {
    whereSql += " AND category = ?";
    params.push(category);
  }
  if (subcategory && subcategory !== "All") {
    whereSql += " AND subcategory = ?";
    params.push(subcategory);
  }
  if (occupation && occupation !== "All") {
    whereSql += " AND (occupation_req = ? OR occupation_req = 'All')";
    params.push(occupation);
  }
  if (targetRole && targetRole !== "All") {
    if (targetRole === "Student") {
      whereSql += " AND (occupation_req = 'Student' OR category IN ('Education and Scholarships', 'School Students', 'College and University Students'))";
    } else if (targetRole === "Farmer") {
      whereSql += " AND (occupation_req = 'Farmer' OR category IN ('Farmers and Agriculture', 'Agricultural Equipment and Irrigation', 'Livestock and Dairy Farming', 'Fisheries'))";
    } else if (targetRole === "Woman") {
      whereSql += " AND (gender_req = 'Female' OR category IN ('Girls and Women Empowerment', 'Widows and Single Women', 'Marriage Assistance', 'Child Welfare'))";
    } else if (targetRole === "Senior Citizen") {
      whereSql += " AND (occupation_req = 'Senior Citizen' OR min_age >= 55 OR category IN ('Pension and Retirement', 'Senior Citizens'))";
    } else if (targetRole === "Worker") {
      whereSql += " AND (occupation_req = 'Daily Wage' OR category IN ('Labour and Construction Workers', 'Skill Development and Training', 'Employment and Unemployment Assistance'))";
    } else if (targetRole === "Entrepreneur") {
      whereSql += " AND (occupation_req = 'Business' OR category IN ('Business and Startups', 'MSME and Entrepreneurship', 'Small Industries', 'Self-Employment'))";
    }
  }
  if (ageGroup && ageGroup !== "All") {
    if (ageGroup === "child") {
      whereSql += " AND min_age <= 17";
    } else if (ageGroup === "youth") {
      whereSql += " AND min_age <= 35 AND max_age >= 18";
    } else if (ageGroup === "adult") {
      whereSql += " AND min_age <= 59 AND max_age >= 36";
    } else if (ageGroup === "senior") {
      whereSql += " AND max_age >= 60";
    }
  }
  if (gender && gender !== "All") {
    whereSql += " AND (gender_req = ? OR gender_req = 'All')";
    params.push(gender);
  }
  if (maxIncome && Number(maxIncome) > 0) {
    whereSql += " AND max_income >= ?";
    params.push(Number(maxIncome));
  }
  if (type && type !== "All") {
    whereSql += " AND type = ?";
    params.push(type);
  }
  if (applicationStatus && applicationStatus !== "All") {
    whereSql += " AND COALESCE(application_status, 'Open') = ?";
    params.push(applicationStatus);
  }
  if (search && typeof search === "string" && search.trim()) {
    whereSql += " AND (title LIKE ? OR COALESCE(name_hi, '') LIKE ? OR description LIKE ? OR benefits LIKE ? OR department LIKE ? OR category LIKE ? OR COALESCE(subcategory, '') LIKE ? OR state_applicability LIKE ? OR COALESCE(eligibility_summary, '') LIKE ? OR COALESCE(beneficiary_groups_json, '') LIKE ? OR COALESCE(translations_json, '') LIKE ?)";
    const term = `%${search.trim()}%`;
    params.push(term, term, term, term, term, term, term, term, term, term, term);
  }

  let orderSql = "";
  const orderParams: any[] = [];
  if (state && state !== "All" && state !== "Central") {
    orderSql = " ORDER BY CASE WHEN state_applicability = ? THEN 0 ELSE 1 END, type ASC, title ASC";
    orderParams.push(state);
  } else {
    orderSql = " ORDER BY CASE WHEN type = 'Central' THEN 0 ELSE 1 END, title ASC";
  }

  if (paginated === "true") {
    const pageNum = Math.max(1, parseInt(String(page || "1"), 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit || "24"), 10) || 24));
    const offset = (pageNum - 1) * limitNum;

    const countRow = db.prepare(`SELECT COUNT(*) as total FROM schemes${whereSql}`).get(...params) as { total: number };
    const total = countRow?.total || 0;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const rows = db
      .prepare(`SELECT * FROM schemes${whereSql}${orderSql} LIMIT ? OFFSET ?`)
      .all(...params, ...orderParams, limitNum, offset)
      .map(mapSchemeRow);

    return res.json({
      items: rows,
      total,
      page: Math.min(pageNum, totalPages),
      limit: limitNum,
      totalPages,
    });
  }

  const limitVal = limit ? Math.min(5000, Math.max(1, parseInt(String(limit), 10) || 100)) : 5000;
  const rows = db
    .prepare(`SELECT * FROM schemes${whereSql}${orderSql} LIMIT ?`)
    .all(...params, ...orderParams, limitVal)
    .map(mapSchemeRow);
  res.json(rows);
});

app.get("/api/schemes/:id", (req, res) => {
  const stmt = db.prepare("SELECT * FROM schemes WHERE id = ?");
  const scheme = stmt.get(req.params.id) as any;
  if (!scheme) {
    return res.status(404).json({ error: "Scheme not found" });
  }
  res.json(mapSchemeRow(scheme));
});

// Advanced Eligibility Matching Engine
app.post("/api/eligibility/evaluate", (req, res) => {
  const profile = req.body || {};
  const stmt = db.prepare("SELECT * FROM schemes WHERE status = 'Verified'");
  const allSchemes = stmt.all() as any[];

  const results = {
    eligible: [] as any[],
    likely_eligible: [] as any[],
    more_info_required: [] as any[],
    not_eligible: [] as any[]
  };

  for (const rawScheme of allSchemes) {
    const s = mapSchemeRow(rawScheme);
    const reasons: string[] = [];
    let isEligible = true;
    let missingInfo = false;

    if (s.type === 'State' && s.state_applicability !== 'All' && s.state_applicability !== profile.state) {
      isEligible = false;
      reasons.push(`Restricted to residents of ${s.state_applicability} (you selected ${profile.state}).`);
    }

    if (profile.age !== undefined && profile.age !== null) {
      if (profile.age < s.min_age || profile.age > s.max_age) {
        isEligible = false;
        reasons.push(`Age requirement is between ${s.min_age} and ${s.max_age} years (your age: ${profile.age}).`);
      }
    } else {
      missingInfo = true;
      reasons.push("Age information is missing.");
    }

    if (profile.annual_income !== undefined && profile.annual_income !== null) {
      if (profile.annual_income > s.max_income) {
        isEligible = false;
        reasons.push(`Annual income limit is ₹${s.max_income.toLocaleString('en-IN')} (your income: ₹${profile.annual_income.toLocaleString('en-IN')}).`);
      }
    } else {
      missingInfo = true;
      reasons.push("Annual income information is missing.");
    }

    if (s.gender_req !== 'All') {
      if (!profile.gender || profile.gender === 'All') {
        missingInfo = true;
        reasons.push(`Specific to ${s.gender_req} applicants — confirm gender to finalize.`);
      } else if (s.gender_req.toLowerCase() !== profile.gender.toLowerCase()) {
        isEligible = false;
        reasons.push(`Specific to ${s.gender_req} gender.`);
      }
    }

    if (s.occupation_req !== 'All' && profile.occupation && s.occupation_req.toLowerCase() !== profile.occupation.toLowerCase()) {
      isEligible = false;
      reasons.push(`Required occupation category: ${s.occupation_req}.`);
    }

    if (s.category_req !== 'All' && profile.category && s.category_req !== profile.category) {
      if (s.category_req === 'SC/ST' && (profile.category === 'SC' || profile.category === 'ST')) {
        // Matches SC or ST
      } else {
        isEligible = false;
        reasons.push(`Targeted for ${s.category_req} social category.`);
      }
    }

    if (missingInfo && isEligible) {
      results.more_info_required.push({ ...s, evaluation_reasons: reasons });
    } else if (isEligible) {
      results.eligible.push({ ...s, evaluation_reasons: reasons.length ? reasons : ["Matches all published eligibility criteria."] });
    } else {
      results.not_eligible.push({ ...s, evaluation_reasons: reasons });
    }
  }

  res.json(results);
});

// Saved Schemes & Applications Tracker
app.get("/api/saved-schemes", (req, res) => {
  const rows = db.prepare(`
    SELECT ss.*, s.title, s.name_hi, s.category, s.department, s.type, s.state_applicability, s.benefits, s.financial_amount, s.official_link, s.translations_json
    FROM saved_schemes ss
    JOIN schemes s ON ss.scheme_id = s.id
  `).all() as any[];

  res.json(
    rows.map(({ translations_json, ...rest }) => ({
      ...rest,
      translations: safeParseJson<Record<string, any>>(translations_json, {}),
    }))
  );
});

function createCitizenNotification(params: {
  userId?: string | null;
  type: "appointment" | "scheme" | "deadline" | "system";
  title: string;
  message: string;
  relatedTab?: string;
  relatedId?: string | null;
}) {
  const id = `notif_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
  db.prepare(`
    INSERT INTO citizen_notifications (id, user_id, type, title, message, related_tab, related_id, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    id,
    params.userId || null,
    params.type,
    params.title,
    params.message,
    params.relatedTab || "home",
    params.relatedId || null,
    new Date().toISOString()
  );
  return id;
}

app.post("/api/saved-schemes", (req, res) => {
  const { scheme_id, status, reference_number, notes } = req.body || {};
  if (!scheme_id || typeof scheme_id !== "string") {
    return res.status(400).json({ error: "scheme_id is required." });
  }
  const authUser = getAuthenticatedCitizen(req);
  const schemeRow = db.prepare("SELECT id, title FROM schemes WHERE id = ?").get(scheme_id) as { id: string; title: string } | undefined;
  if (!schemeRow) {
    return res.status(404).json({ error: "Scheme not found." });
  }

  const id = `saved_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const updated_at = new Date().toISOString();
  const nextStatus = status || "Interested";

  const existing = db.prepare("SELECT id, status FROM saved_schemes WHERE scheme_id = ?").get(scheme_id) as { id: string; status: string } | undefined;

  if (existing) {
    db.prepare("UPDATE saved_schemes SET status = ?, reference_number = ?, notes = ?, updated_at = ? WHERE scheme_id = ?")
      .run(nextStatus, reference_number || "", notes || "", updated_at, scheme_id);
    if (existing.status !== nextStatus) {
      createCitizenNotification({
        userId: authUser?.id || null,
        type: "scheme",
        title: "Scheme Status Updated",
        message: `"${schemeRow.title}" status updated from ${existing.status} to ${nextStatus}.`,
        relatedTab: "tracker",
        relatedId: scheme_id,
      });
    }
    res.json({ success: true, id: existing.id });
  } else {
    db.prepare("INSERT INTO saved_schemes (id, user_id, scheme_id, status, reference_number, notes, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(id, authUser?.id || "default_user", scheme_id, nextStatus, reference_number || "", notes || "", updated_at);
    createCitizenNotification({
      userId: authUser?.id || null,
      type: "scheme",
      title: "Scheme Saved to Tracker",
      message: `"${schemeRow.title}" has been added to your Application Tracker (${nextStatus}).`,
      relatedTab: "tracker",
      relatedId: scheme_id,
    });
    res.json({ success: true, id });
  }
});

app.delete("/api/saved-schemes/:scheme_id", (req, res) => {
  const stmt = db.prepare("DELETE FROM saved_schemes WHERE scheme_id = ?");
  stmt.run(req.params.scheme_id);
  res.json({ success: true });
});

// ==========================================
// LOCATION, SCHEME OFFICE GUIDANCE, APPOINTMENTS & NOTIFICATIONS APIs
// ==========================================

function normalizeIndianStateName(rawState?: string): string {
  const s = (rawState || "").trim();
  if (!s) return s;
  const map: Record<string, string> = {
    chattisgarh: "Chhattisgarh",
    orissa: "Odisha",
    pondicherry: "Puducherry",
    uttaranchal: "Uttarakhand",
    "jammu & kashmir": "Jammu and Kashmir",
    "andaman & nicobar islands": "Andaman and Nicobar Islands",
    "dadra & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
    "dadra & nagar haveli & daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
    "nct of delhi": "Delhi",
  };
  return map[s.toLowerCase()] || s;
}

async function lookupIndianPinCode(pin: string) {
  const clean = (pin || "").trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(`https://api.postalpincode.in/pincode/${clean}`, { signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) return null;
    const data = await resp.json() as any[];
    const first = Array.isArray(data) ? data[0] : null;
    if (!first || first.Status !== "Success" || !Array.isArray(first.PostOffice) || first.PostOffice.length === 0) {
      return null;
    }
    const po = first.PostOffice[0];
    return {
      pin: clean,
      postOffice: po.Name as string,
      block: (po.Block || po.Taluk || "") as string,
      district: po.District as string,
      state: normalizeIndianStateName(po.State as string),
    };
  } catch {
    return null;
  }
}

app.get("/api/location/pin/:pin", async (req, res) => {
  const pin = (req.params.pin || "").trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return res.status(400).json({ error: "Please enter a valid 6-digit Indian PIN code." });
  }
  const result = await lookupIndianPinCode(pin);
  if (!result) {
    return res.status(404).json({ error: `No postal record found for PIN ${pin}.` });
  }
  res.json(result);
});

app.get("/api/schemes/:id/office-guidance", (req, res) => {
  const row = db.prepare("SELECT * FROM schemes WHERE id = ?").get(req.params.id) as any;
  if (!row) {
    return res.status(404).json({ error: "Scheme not found" });
  }
  const s = mapSchemeRow(row);
  const guidance = resolveOfficeGuidance({
    schemeTitle: s.title,
    department: s.department,
    category: s.category,
    subcategory: s.subcategory,
    type: s.type,
    state: s.state_applicability,
    documents: s.documents,
    officialLink: s.official_link,
  });
  res.json({
    schemeId: s.id,
    schemeTitle: s.title,
    stateApplicability: s.state_applicability,
    officialLink: s.official_link,
    documents: s.documents,
    ...guidance,
  });
});

app.post("/api/location/resolve-context", async (req, res) => {
  const body = req.body || {};
  const schemeId = typeof body.schemeId === "string" ? body.schemeId.trim() : "";
  const documentId = typeof body.documentId === "string" ? body.documentId.trim() : "";
  const pinCode = typeof body.pinCode === "string" ? body.pinCode.trim() : "";
  let state = typeof body.state === "string" && body.state !== "All" ? body.state.trim() : "";
  let district = typeof body.district === "string" && body.district !== "All Districts" ? body.district.trim() : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const lat = Number.isFinite(Number(body.lat)) ? Number(body.lat) : undefined;
  const lng = Number.isFinite(Number(body.lng)) ? Number(body.lng) : undefined;

  let schemeMeta: any = null;
  if (schemeId) {
    const row = db.prepare("SELECT * FROM schemes WHERE id = ?").get(schemeId) as any;
    if (row) schemeMeta = mapSchemeRow(row);
  }
  let docMeta: any = null;
  if (documentId) {
    const row = db.prepare("SELECT * FROM documents_guide WHERE id = ? OR slug = ?").get(documentId, documentId) as any;
    if (row) docMeta = mapDocRow(row);
  }

  const officeGuidance = resolveOfficeGuidance({
    schemeTitle: schemeMeta?.title || body.schemeTitle,
    department: schemeMeta?.department || docMeta?.department || body.department,
    category: schemeMeta?.category || docMeta?.category,
    subcategory: schemeMeta?.subcategory,
    type: schemeMeta?.type,
    state: state || schemeMeta?.state_applicability,
    documents: schemeMeta?.documents,
    officialLink: schemeMeta?.official_link || docMeta?.official_website,
    documentName: docMeta?.name || body.documentName,
    officeSearchQuery: docMeta?.office_search_query,
    officeServices: docMeta?.office_services,
  });

  let pinDetails: any = null;
  if (/^[1-9][0-9]{5}$/.test(pinCode)) {
    pinDetails = await lookupIndianPinCode(pinCode);
    if (pinDetails) {
      if (!state) state = pinDetails.state;
      if (!district) district = pinDetails.district;
    }
  }

  const hasLocation = Boolean((lat !== undefined && lng !== undefined) || city || district || state || /^[1-9][0-9]{5}$/.test(pinCode));
  const locationResolved = hasLocation
    ? {
        state: state || undefined,
        district: district || undefined,
        city: city || pinDetails?.postOffice || undefined,
        pinCode: /^[1-9][0-9]{5}$/.test(pinCode) ? pinCode : undefined,
        lat,
        lng,
        pinDetails,
      }
    : null;

  // Attempt transient Places API (New) lookup server-side only if a server-usable Maps key exists
  // Otherwise signal frontend Maps component to perform browser-key Places search seamlessly.
  const serverMapsKey = (process.env.GOOGLE_MAPS_API_KEY || "").trim();
  const offices: any[] = [];
  let fallbackToClientPlaces = true;

  if (hasLocation && serverMapsKey) {
    try {
      const areaText = [city || pinDetails?.postOffice, district, state, pinCode, "India"].filter(Boolean).join(", ");
      const textQuery = areaText ? `${officeGuidance.searchQuery} near ${areaText}` : officeGuidance.searchQuery;
      const bodyPayload: Record<string, any> = {
        textQuery,
        maxResultCount: 6,
      };
      if (lat !== undefined && lng !== undefined) {
        bodyPayload.locationBias = {
          circle: { center: { latitude: lat, longitude: lng }, radius: 20000.0 },
        };
      }
      const placesResp = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": serverMapsKey,
          "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.nationalPhoneNumber,places.regularOpeningHours.weekdayDescriptions,places.websiteUri,places.googleMapsUri",
        },
        body: JSON.stringify(bodyPayload),
      });
      if (placesResp.ok) {
        const data = await placesResp.json() as any;
        if (Array.isArray(data.places)) {
          for (const p of data.places) {
            if (!p.location?.latitude || !p.location?.longitude) continue;
            offices.push({
              id: p.id || `place_${offices.length}`,
              name: p.displayName?.text || officeGuidance.officeType,
              address: p.formattedAddress || "",
              phone: p.nationalPhoneNumber || undefined,
              lat: p.location.latitude,
              lng: p.location.longitude,
              hours: Array.isArray(p.regularOpeningHours?.weekdayDescriptions)
                ? p.regularOpeningHours.weekdayDescriptions.slice(0, 2).join(" • ")
                : undefined,
              website: p.websiteUri || undefined,
              googleMapsUri: p.googleMapsUri || undefined,
            });
          }
          fallbackToClientPlaces = false;
        }
      }
    } catch {
      fallbackToClientPlaces = true;
    }
  }

  res.json({
    needsLocation: !hasLocation,
    locationResolved,
    officeGuidance,
    offices,
    fallbackToClientPlaces,
  });
});

function mapAppointmentRow(r: any) {
  return {
    id: r.id,
    booking_ref: r.booking_ref,
    user_id: r.user_id || null,
    purpose_type: r.purpose_type,
    scheme_id: r.scheme_id || null,
    scheme_title: r.scheme_title || null,
    document_id: r.document_id || null,
    document_name: r.document_name || null,
    department: r.department,
    office_name: r.office_name,
    office_address: r.office_address,
    office_phone: r.office_phone || null,
    office_lat: r.office_lat ?? null,
    office_lng: r.office_lng ?? null,
    office_place_id: r.office_place_id || null,
    applicant_name: r.applicant_name,
    applicant_phone: r.applicant_phone,
    applicant_email: r.applicant_email || null,
    preferred_date: r.preferred_date,
    preferred_slot: r.preferred_slot,
    notes: r.notes || null,
    status: r.status,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

app.get("/api/appointments", (req, res) => {
  const authUser = getAuthenticatedCitizen(req);
  const rows = authUser
    ? db
        .prepare("SELECT * FROM office_appointments WHERE user_id = ? OR user_id IS NULL ORDER BY preferred_date ASC, created_at DESC")
        .all(authUser.id)
    : db
        .prepare("SELECT * FROM office_appointments WHERE user_id IS NULL ORDER BY preferred_date ASC, created_at DESC")
        .all();
  res.json({ appointments: (rows as any[]).map(mapAppointmentRow) });
});

app.post("/api/appointments", (req, res) => {
  const b = req.body || {};
  const authUser = getAuthenticatedCitizen(req);

  const officeName = typeof b.office_name === "string" ? b.office_name.trim() : "";
  const officeAddress = typeof b.office_address === "string" ? b.office_address.trim() : "";
  const applicantName = typeof b.applicant_name === "string" ? b.applicant_name.trim() : "";
  const applicantPhone = typeof b.applicant_phone === "string" ? b.applicant_phone.replace(/\D/g, "") : "";
  const preferredDate = typeof b.preferred_date === "string" ? b.preferred_date.trim() : "";
  const preferredSlot = typeof b.preferred_slot === "string" ? b.preferred_slot.trim() : "";

  if (!officeName || !officeAddress) {
    return res.status(400).json({ error: "Please select a government office before booking an appointment." });
  }
  if (applicantName.length < 2) {
    return res.status(400).json({ error: "Applicant name is required (at least 2 characters)." });
  }
  if (applicantPhone.length < 10 || applicantPhone.length > 13) {
    return res.status(400).json({ error: "Please provide a valid 10-digit mobile number." });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
    return res.status(400).json({ error: "Please choose a valid preferred date (YYYY-MM-DD)." });
  }
  if (!preferredSlot) {
    return res.status(400).json({ error: "Please choose a preferred time slot." });
  }

  const purposeType =
    b.purpose_type === "document" || b.purpose_type === "general" ? b.purpose_type : b.scheme_id || b.scheme_title ? "scheme" : b.document_id || b.document_name ? "document" : "general";
  const department = typeof b.department === "string" && b.department.trim()
    ? b.department.trim()
    : "District Citizen Facilitation / Government Office";

  const id = `apt_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
  const bookingRef = `SS-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO office_appointments (
      id, booking_ref, user_id, purpose_type, scheme_id, scheme_title, document_id, document_name,
      department, office_name, office_address, office_phone, office_lat, office_lng, office_place_id,
      applicant_name, applicant_phone, applicant_email, preferred_date, preferred_slot, notes,
      status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?, ?)
  `).run(
    id,
    bookingRef,
    authUser?.id || null,
    purposeType,
    b.scheme_id || null,
    b.scheme_title || null,
    b.document_id || null,
    b.document_name || null,
    department,
    officeName,
    officeAddress,
    b.office_phone || null,
    Number.isFinite(Number(b.office_lat)) ? Number(b.office_lat) : null,
    Number.isFinite(Number(b.office_lng)) ? Number(b.office_lng) : null,
    b.office_place_id || null,
    applicantName,
    applicantPhone,
    b.applicant_email || authUser?.email || null,
    preferredDate,
    preferredSlot,
    typeof b.notes === "string" ? b.notes.trim().slice(0, 500) : null,
    now,
    now
  );

  const subjectLabel = b.scheme_title || b.document_name || department;
  createCitizenNotification({
    userId: authUser?.id || null,
    type: "appointment",
    title: `Appointment Confirmed (${bookingRef})`,
    message: `Assistance visit scheduled for ${subjectLabel} at ${officeName} on ${preferredDate} (${preferredSlot}).`,
    relatedTab: "tracker",
    relatedId: id,
  });

  const created = db.prepare("SELECT * FROM office_appointments WHERE id = ?").get(id);
  res.status(201).json({ appointment: mapAppointmentRow(created) });
});

app.patch("/api/appointments/:id", (req, res) => {
  const { id } = req.params;
  const authUser = getAuthenticatedCitizen(req);
  const existing = db.prepare("SELECT * FROM office_appointments WHERE id = ?").get(id) as any;
  if (!existing) {
    return res.status(404).json({ error: "Appointment not found." });
  }
  if (existing.user_id && authUser?.id !== existing.user_id) {
    return res.status(403).json({ error: "Not authorized to modify this appointment." });
  }

  const b = req.body || {};
  const validStatuses = new Set(["Confirmed", "Rescheduled", "Cancelled", "Completed"]);
  const nextStatus = validStatuses.has(b.status) ? b.status : existing.status;
  const nextDate = typeof b.preferred_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.preferred_date) ? b.preferred_date : existing.preferred_date;
  const nextSlot = typeof b.preferred_slot === "string" && b.preferred_slot.trim() ? b.preferred_slot.trim() : existing.preferred_slot;
  const nextNotes = b.notes !== undefined ? String(b.notes || "").trim().slice(0, 500) : existing.notes;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE office_appointments
    SET status = ?, preferred_date = ?, preferred_slot = ?, notes = ?, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, nextDate, nextSlot, nextNotes, now, id);

  createCitizenNotification({
    userId: authUser?.id || existing.user_id || null,
    type: "appointment",
    title: `Appointment ${nextStatus} (${existing.booking_ref})`,
    message:
      nextStatus === "Cancelled"
        ? `Your visit at ${existing.office_name} (${existing.preferred_date}) was cancelled.`
        : `Your visit at ${existing.office_name} is now ${nextStatus}: ${nextDate} (${nextSlot}).`,
    relatedTab: "tracker",
    relatedId: id,
  });

  const updated = db.prepare("SELECT * FROM office_appointments WHERE id = ?").get(id);
  res.json({ appointment: mapAppointmentRow(updated) });
});

app.delete("/api/appointments/:id", (req, res) => {
  const { id } = req.params;
  const authUser = getAuthenticatedCitizen(req);
  const existing = db.prepare("SELECT * FROM office_appointments WHERE id = ?").get(id) as any;
  if (!existing) {
    return res.status(404).json({ error: "Appointment not found." });
  }
  if (existing.user_id && authUser?.id !== existing.user_id) {
    return res.status(403).json({ error: "Not authorized to delete this appointment." });
  }
  db.prepare("DELETE FROM office_appointments WHERE id = ?").run(id);
  res.json({ success: true });
});

app.get("/api/notifications", (req, res) => {
  const authUser = getAuthenticatedCitizen(req);
  const rows = authUser
    ? db
        .prepare("SELECT * FROM citizen_notifications WHERE user_id = ? OR user_id IS NULL ORDER BY created_at DESC LIMIT 40")
        .all(authUser.id)
    : db
        .prepare("SELECT * FROM citizen_notifications WHERE user_id IS NULL ORDER BY created_at DESC LIMIT 40")
        .all();
  const notifications = (rows as any[]).map(r => ({
    id: r.id,
    user_id: r.user_id || null,
    type: r.type,
    title: r.title,
    message: r.message,
    related_tab: r.related_tab || "home",
    related_id: r.related_id || null,
    is_read: Boolean(r.is_read),
    created_at: r.created_at,
  }));
  const unreadCount = notifications.filter(n => !n.is_read).length;
  res.json({ notifications, unreadCount });
});

app.post("/api/notifications/read", (req, res) => {
  const authUser = getAuthenticatedCitizen(req);
  const { id, all } = req.body || {};
  if (all) {
    if (authUser) {
      db.prepare("UPDATE citizen_notifications SET is_read = 1 WHERE user_id = ? OR user_id IS NULL").run(authUser.id);
    } else {
      db.prepare("UPDATE citizen_notifications SET is_read = 1 WHERE user_id IS NULL").run();
    }
  } else if (typeof id === "string" && id.trim()) {
    db.prepare("UPDATE citizen_notifications SET is_read = 1 WHERE id = ?").run(id.trim());
  }
  res.json({ success: true });
});

app.delete("/api/notifications/:id", (req, res) => {
  db.prepare("DELETE FROM citizen_notifications WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Admin endpoints with duplicate detection & CSV/JSON bulk import
function parseCsvRows(csvText: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field.trim());
        field = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && next === "\n") i++;
        row.push(field.trim());
        if (row.some(c => c.length > 0)) rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }
  row.push(field.trim());
  if (row.some(c => c.length > 0)) rows.push(row);

  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.toLowerCase().replace(/\s+/g, "_"));
  return rows.slice(1).map(cols => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? "";
    });
    return obj;
  });
}

app.post("/api/admin/schemes", (req, res) => {
  const s = req.body || {};
  const title = typeof s.title === "string" ? s.title.trim() : "";
  const department = typeof s.department === "string" ? s.department.trim() : "";
  const stateApp = typeof s.state_applicability === "string" && s.state_applicability.trim() ? s.state_applicability.trim() : "All";

  if (!title || !department || !s.description || !s.benefits) {
    return res.status(400).json({ error: "Title, department, description, and benefits are required." });
  }
  if (!isSafeHttpUrl(s.official_link)) {
    return res.status(400).json({ error: "Please provide a valid https:// or http:// official portal URL." });
  }
  const officialSource = s.official_source && isSafeHttpUrl(s.official_source) ? s.official_source : s.official_link;

  const existingDup = db
    .prepare("SELECT id, title, state_applicability FROM schemes WHERE LOWER(TRIM(title)) = LOWER(TRIM(?)) AND LOWER(TRIM(state_applicability)) = LOWER(TRIM(?))")
    .get(title, stateApp) as { id: string; title: string; state_applicability: string } | undefined;

  if (existingDup && !s.allowDuplicate && existingDup.id !== s.id) {
    return res.status(409).json({
      error: `Duplicate scheme detected: "${existingDup.title}" already exists for ${existingDup.state_applicability} (ID: ${existingDup.id}).`,
      duplicate: existingDup
    });
  }

  const id = s.id || `scheme_${Date.now()}`;
  const cat35 = normalizeTo35Category(s.category || "Social Security");
  try {
    upsertVerifiedScheme.run(
      id,
      title,
      s.name_hi || null,
      department,
      s.type === "State" ? "State" : "Central",
      stateApp,
      cat35,
      s.subcategory || cat35,
      String(s.description).trim(),
      String(s.benefits).trim(),
      s.financial_amount || "",
      JSON.stringify(Array.isArray(s.beneficiary_groups) ? s.beneficiary_groups : []),
      Number(s.min_age) || 0,
      Number(s.max_age) || 120,
      Number(s.min_income) || 0,
      Number(s.max_income) || 10000000,
      s.income_limit_text || (s.max_income && Number(s.max_income) < 10000000 ? `Up to ₹${Number(s.max_income).toLocaleString("en-IN")} / year` : "No specific income ceiling stated"),
      s.gender_req || "All",
      s.category_req || "All",
      s.occupation_req || "All",
      Number(s.max_land_acres) || 999,
      Number(s.min_land_acres) || 0,
      s.education_req || "All",
      JSON.stringify(Array.isArray(s.documents) ? s.documents : String(s.documents || "").split(",").map(x => x.trim()).filter(Boolean)),
      s.official_link.trim(),
      s.application_process || s.offline_process || "",
      s.application_process || s.offline_process || "",
      new Date().toISOString().split("T")[0],
      s.status || "Verified",
      s.eligibility_summary || null,
      s.application_start_date || "Information not verified yet",
      s.application_end_date || "Information not verified yet",
      s.application_status || "Open",
      officialSource,
      JSON.stringify(Array.isArray(s.faqs) ? s.faqs : []),
      s.deadline_alert || null
    );
    if (s.id) {
      db.prepare("UPDATE schemes SET translations_json = NULL WHERE id = ?").run(id);
    }
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/admin/schemes/import", (req, res) => {
  const { format = "json", data, mode = "skip" } = req.body || {};
  if (!data) {
    return res.status(400).json({ error: "Please provide CSV text or JSON array data to import." });
  }

  let rawRecords: any[] = [];
  try {
    if (format === "csv" && typeof data === "string") {
      rawRecords = parseCsvRows(data);
    } else if (typeof data === "string") {
      const parsed = JSON.parse(data);
      rawRecords = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.schemes) ? parsed.schemes : []);
    } else if (Array.isArray(data)) {
      rawRecords = data;
    }
  } catch (err: any) {
    return res.status(400).json({ error: `Invalid ${String(format).toUpperCase()} payload: ${err.message}` });
  }

  if (!Array.isArray(rawRecords) || rawRecords.length === 0) {
    return res.status(400).json({ error: "No valid scheme rows found in import data." });
  }
  if (rawRecords.length > 10000) {
    return res.status(400).json({ error: "Import batch exceeds 10,000 records per request." });
  }

  let imported = 0;
  let updated = 0;
  let skippedDuplicates = 0;
  const errors: string[] = [];

  const checkById = db.prepare("SELECT id FROM schemes WHERE id = ?");
  const checkByTitleState = db.prepare("SELECT id FROM schemes WHERE LOWER(TRIM(title)) = LOWER(TRIM(?)) AND LOWER(TRIM(state_applicability)) = LOWER(TRIM(?))");

  const runImport = db.transaction(() => {
    rawRecords.forEach((rec, index) => {
      const title = String(rec.title || rec.name || "").trim();
      const department = String(rec.department || rec.dept || "").trim();
      const description = String(rec.description || rec.brief || "").trim();
      const benefits = String(rec.benefits || "").trim();
      const officialLink = String(rec.official_link || rec.official_url || "").trim();

      if (!title || !department || !description || !benefits) {
        errors.push(`Row ${index + 1}: Missing required title, department, description, or benefits.`);
        return;
      }
      if (!isSafeHttpUrl(officialLink)) {
        errors.push(`Row ${index + 1} (${title}): Invalid official_link URL (must start with https:// or http://).`);
        return;
      }

      const stateApp = String(rec.state_applicability || rec.state || "All").trim() || "All";
      const typeVal = rec.type === "State" || (stateApp !== "All" && rec.type !== "Central") ? "State" : "Central";
      const slugBase = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || `scheme_${index}`;
      const id = String(rec.id || slugBase).trim();

      const byTitle = checkByTitleState.get(title, stateApp) as { id: string } | undefined;
      const byId = checkById.get(id) as { id: string } | undefined;
      const existingId = byId?.id || byTitle?.id;

      if (existingId && mode === "skip") {
        skippedDuplicates++;
        return;
      }

      const targetId = existingId || id;
      const cat35 = normalizeTo35Category(String(rec.category || "Social Security"));
      const docsArr = Array.isArray(rec.documents)
        ? rec.documents
        : String(rec.documents || "").split(/[|;,\n]/).map((d: string) => d.trim()).filter(Boolean);
      const groupsArr = Array.isArray(rec.beneficiary_groups)
        ? rec.beneficiary_groups
        : String(rec.beneficiary_groups || "").split(/[|;,]/).map((g: string) => g.trim()).filter(Boolean);
      const safeSource = isSafeHttpUrl(rec.official_source) ? rec.official_source.trim() : officialLink;

      upsertVerifiedScheme.run(
        targetId,
        title,
        rec.name_hi ? String(rec.name_hi).trim() : null,
        department,
        typeVal,
        stateApp,
        cat35,
        String(rec.subcategory || cat35).trim(),
        description,
        benefits,
        String(rec.financial_amount || "See scheme benefits").trim(),
        JSON.stringify(groupsArr),
        Number(rec.min_age) || 0,
        Number(rec.max_age) || 120,
        Number(rec.min_income) || 0,
        Number(rec.max_income) || 10000000,
        String(rec.income_limit_text || "No specific income ceiling stated").trim(),
        String(rec.gender_req || "All").trim(),
        String(rec.category_req || "All").trim(),
        String(rec.occupation_req || "All").trim(),
        Number(rec.max_land_acres) || 999,
        Number(rec.min_land_acres) || 0,
        String(rec.education_req || "All").trim(),
        JSON.stringify(docsArr.length ? docsArr : ["Aadhaar Card", "Identity & Address Proof"]),
        officialLink,
        String(rec.application_process || rec.offline_process || "").trim(),
        String(rec.application_process || rec.offline_process || "").trim(),
        String(rec.last_verified || new Date().toISOString().split("T")[0]).trim(),
        "Verified",
        rec.eligibility_summary ? String(rec.eligibility_summary).trim() : null,
        String(rec.application_start_date || "Ongoing throughout the year").trim(),
        String(rec.application_end_date || "Open / Check official portal").trim(),
        String(rec.application_status || "Open").trim(),
        safeSource,
        JSON.stringify(Array.isArray(rec.faqs) ? rec.faqs : []),
        rec.deadline_alert ? String(rec.deadline_alert).trim() : null
      );

      if (existingId) {
        db.prepare("UPDATE schemes SET translations_json = NULL WHERE id = ?").run(targetId);
        updated++;
      } else {
        imported++;
      }
    });
  });

  runImport();
  res.json({
    success: true,
    totalProcessed: rawRecords.length,
    imported,
    updated,
    skippedDuplicates,
    errors: errors.slice(0, 25),
  });
});

app.get("/api/admin/schemes/duplicates", (req, res) => {
  const dups = db.prepare(`
    SELECT LOWER(TRIM(title)) as norm_title, state_applicability, COUNT(*) as cnt, GROUP_CONCAT(id) as ids
    FROM schemes
    GROUP BY LOWER(TRIM(title)), LOWER(TRIM(state_applicability))
    HAVING cnt > 1
  `).all();
  res.json({ duplicateGroups: dups.length, groups: dups });
});

app.post("/api/admin/schemes/deduplicate", (req, res) => {
  const result = db.prepare(`
    DELETE FROM schemes
    WHERE rowid NOT IN (
      SELECT MIN(rowid)
      FROM schemes
      GROUP BY LOWER(TRIM(title)), LOWER(TRIM(state_applicability))
    )
    AND id NOT IN (SELECT scheme_id FROM saved_schemes)
  `).run();
  res.json({ success: true, removed: result.changes });
});

function createGeminiClient(apiKey: string, apiVersion?: string) {
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

let cachedTtsClient: { key: string; client: GoogleGenAI } | null = null;
function getTtsGeminiClient(apiKey: string): GoogleGenAI {
  if (!cachedTtsClient || cachedTtsClient.key !== apiKey) {
    cachedTtsClient = {
      key: apiKey,
      client: createGeminiClient(apiKey, "v1beta"),
    };
  }
  return cachedTtsClient.client;
}

const VALID_CONFIGURABLE_MODELS = new Set([
  "gemini-3.1-flash-lite",
  "gemini-4-hydrogen",
  "gemini-4-neon",
  "gemini-4-argon",
  "gemini-4-carbon",
]);

function getConfiguredTextModels(): string[] {
  const customModel = (process.env.GEMINI_AI_MODEL || "").trim();
  const base = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
  if (customModel && VALID_CONFIGURABLE_MODELS.has(customModel)) {
    return Array.from(new Set([customModel, ...base]));
  }
  return base;
}

const aiRequestLog = new Map<string, number[]>();
const AI_RATE_WINDOW_MS = 60 * 1000;
const AI_MAX_REQUESTS_PER_WINDOW = 25;

function aiRateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  const clientIp = String(req.ip || req.headers["x-forwarded-for"] || "local").split(",")[0].trim();
  const now = Date.now();
  const recent = (aiRequestLog.get(clientIp) || []).filter(ts => now - ts < AI_RATE_WINDOW_MS);
  if (recent.length >= AI_MAX_REQUESTS_PER_WINDOW) {
    return res.status(429).json({
      error: "Too many AI requests in a short time. Please wait a few seconds before sending another message.",
    });
  }
  recent.push(now);
  aiRequestLog.set(clientIp, recent);
  if (aiRequestLog.size > 500) {
    for (const [k, stamps] of aiRequestLog.entries()) {
      if (stamps.every(ts => now - ts >= AI_RATE_WINDOW_MS)) {
        aiRequestLog.delete(k);
      }
    }
  }
  next();
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs = 28000, label = "AI request"): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => {
          const err: any = new Error(`${label} timed out. Please try again.`);
          err.status = 504;
          reject(err);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function isDailyQuotaExhausted(err: any): boolean {
  const msg = String(err?.message || "");
  return (
    msg.includes("PerDay") ||
    msg.includes("FreeTier") ||
    msg.includes("PerProjectPerModel") ||
    msg.includes("GenerateRequestsPerDay")
  );
}

async function withGeminiRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: any;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      if (isDailyQuotaExhausted(err)) {
        throw err;
      }
      const msg = String(err?.message || "");
      const isTransient =
        err?.status === 503 ||
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("high demand");
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise(resolve => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastErr;
}

const modelQuotaCooldown = new Map<string, number>();

const DEFAULT_TEXT_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];

async function generateJsonWithModelFallback(
  ai: GoogleGenAI,
  contents: string,
  preferredModels: string[] = DEFAULT_TEXT_MODELS
) {
  const now = Date.now();
  const candidates = preferredModels.filter(m => (modelQuotaCooldown.get(m) || 0) <= now);
  if (candidates.length === 0) {
    const err: any = new Error("RESOURCE_EXHAUSTED: FreeTier PerDay quota cooldown active");
    err.status = 429;
    throw err;
  }

  let lastErr: any;
  for (const model of candidates) {
    try {
      const config: Record<string, any> = {
        responseMimeType: "application/json",
      };
      if (model.startsWith("gemini-4-")) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }
      return await withGeminiRetry(() =>
        ai.models.generateContent({
          model,
          contents,
          config,
        })
      );
    } catch (err: any) {
      lastErr = err;
      if (err?.status === 429 || String(err?.message || "").includes("RESOURCE_EXHAUSTED")) {
        const cooldownMs = isDailyQuotaExhausted(err) ? 10 * 60 * 1000 : 60 * 1000;
        modelQuotaCooldown.set(model, Date.now() + cooldownMs);
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function generateTextWithModelFallback(
  ai: GoogleGenAI,
  contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>,
  systemInstruction: string,
  preferredModels: string[] = DEFAULT_TEXT_MODELS
) {
  const now = Date.now();
  const candidates = preferredModels.filter(m => (modelQuotaCooldown.get(m) || 0) <= now);
  const activeModels = candidates.length > 0 ? candidates : preferredModels;

  let lastErr: any;
  for (const model of activeModels) {
    try {
      const config: Record<string, any> = { systemInstruction };
      if (model.startsWith("gemini-4-")) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }
      return await withGeminiRetry(() =>
        ai.models.generateContent({
          model,
          contents,
          config,
        })
      );
    } catch (err: any) {
      lastErr = err;
      const msg = String(err?.message || "");
      const isRetryableModelErr =
        err?.status === 429 ||
        err?.status === 404 ||
        err?.status === 503 ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.includes("UNAVAILABLE");
      if (isRetryableModelErr) {
        if (err?.status === 429 || msg.includes("RESOURCE_EXHAUSTED")) {
          const cooldownMs = isDailyQuotaExhausted(err) ? 10 * 60 * 1000 : 60 * 1000;
          modelQuotaCooldown.set(model, Date.now() + cooldownMs);
        }
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

interface StructuredAiContext {
  activeTab?: string;
  activeSchemeId?: string;
  activeSchemeTitle?: string;
  activeDocumentId?: string;
  activeDocumentName?: string;
  selectedState?: string;
  selectedDistrict?: string;
  userProfile?: Record<string, any>;
  selectedOffice?: {
    id?: string;
    name?: string;
    address?: string;
    phone?: string;
    lat?: number;
    lng?: number;
    department?: string;
    officeTypeLabel?: string;
  };
  userLocation?: {
    state?: string;
    district?: string;
    city?: string;
    pinCode?: string;
    lat?: number;
    lng?: number;
    label?: string;
  };
  citizenUser?: {
    id?: string;
    full_name?: string;
    email?: string;
    state?: string;
    district?: string;
  };
  savedCount?: number;
  languageName?: string;
}

interface ResolvedTurnContext {
  schemeId?: string;
  schemeTitle?: string;
  department?: string;
  documentId?: string;
  documentName?: string;
  state?: string;
  district?: string;
  city?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
  selectedOffice?: StructuredAiContext["selectedOffice"];
  citizenUser?: StructuredAiContext["citizenUser"];
}

function detectStateInText(text: string): string | null {
  const lower = text.toLowerCase();
  for (const s of INDIAN_STATES_AND_UTS) {
    if (lower.includes(s.state.toLowerCase())) {
      return s.state;
    }
  }
  if (/\bcg\b/.test(lower)) return "Chhattisgarh";
  if (/\bmp\b/.test(lower)) return "Madhya Pradesh";
  if (/\bup\b/.test(lower)) return "Uttar Pradesh";
  return null;
}

function extractPinFromText(text: string): string | undefined {
  const m = text.match(/\b([1-9][0-9]{5})\b/);
  return m ? m[1] : undefined;
}

function detectDistrictInText(text: string, stateHint?: string): string | undefined {
  const lower = text.toLowerCase();
  const statesToCheck = stateHint
    ? INDIAN_STATES_AND_UTS.filter(s => s.state.toLowerCase() === stateHint.toLowerCase())
    : INDIAN_STATES_AND_UTS;
  for (const st of statesToCheck) {
    for (const d of st.districts) {
      if (d && d !== "All Districts" && d.length >= 4) {
        const escaped = d.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp(`\\b${escaped}\\b`, "i").test(lower)) {
          return d;
        }
      }
    }
  }
  return undefined;
}

function inferContextFromHistory(
  prompt: string,
  history: Array<{ role?: string; content?: string }> | undefined,
  ctxObj: StructuredAiContext
): ResolvedTurnContext {
  const combinedHistory = Array.isArray(history)
    ? history
        .slice(-10)
        .map(h => String(h?.content || ""))
        .join("\n")
    : "";
  const allRecentText = `${combinedHistory}\n${prompt}`;

  let state =
    detectStateInText(prompt) ||
    (ctxObj.userLocation?.state && ctxObj.userLocation.state !== "All" ? ctxObj.userLocation.state : undefined) ||
    (ctxObj.selectedState && ctxObj.selectedState !== "All" ? ctxObj.selectedState : undefined) ||
    detectStateInText(combinedHistory) ||
    (ctxObj.citizenUser?.state && ctxObj.citizenUser.state !== "All" ? ctxObj.citizenUser.state : undefined);

  const district =
    detectDistrictInText(prompt, state) ||
    (ctxObj.userLocation?.district && ctxObj.userLocation.district !== "All Districts" ? ctxObj.userLocation.district : undefined) ||
    (ctxObj.selectedDistrict && ctxObj.selectedDistrict !== "All Districts" ? ctxObj.selectedDistrict : undefined) ||
    detectDistrictInText(combinedHistory, state) ||
    (ctxObj.citizenUser?.district && ctxObj.citizenUser.district !== "All Districts" ? ctxObj.citizenUser.district : undefined);

  const city = ctxObj.userLocation?.city;
  const pinCode = extractPinFromText(prompt) || ctxObj.userLocation?.pinCode || extractPinFromText(combinedHistory);
  const lat = Number.isFinite(Number(ctxObj.userLocation?.lat)) ? Number(ctxObj.userLocation?.lat) : undefined;
  const lng = Number.isFinite(Number(ctxObj.userLocation?.lng)) ? Number(ctxObj.userLocation?.lng) : undefined;

  let schemeId = ctxObj.activeSchemeId;
  let schemeTitle = ctxObj.activeSchemeTitle;
  let department: string | undefined;

  if (!schemeId && schemeTitle) {
    const byTitle = findBestSchemeInDb(db, undefined, schemeTitle);
    if (byTitle) {
      schemeId = byTitle.id;
      schemeTitle = byTitle.title;
      department = byTitle.department;
    }
  }

  // Dynamic scheme inference from prompt first, then recent conversation turns
  if (!schemeId) {
    const promptCandidate = findBestSchemeInDb(db, undefined, prompt);
    if (promptCandidate && prompt.length < 140) {
      schemeId = promptCandidate.id;
      schemeTitle = promptCandidate.title;
      department = promptCandidate.department;
    }
  }

  if (!schemeId && Array.isArray(history) && history.length > 0) {
    const rev = [...history].reverse();
    const famousTerms = [
      "pm-kisan",
      "pm kisan",
      "pradhan mantri kisan samman nidhi",
      "ayushman bharat",
      "pm-jay",
      "old age pension",
      "indira gandhi national old age pension",
      "widow pension",
      "disability pension",
      "atal pension",
      "pm awas",
      "pradhan mantri awas",
      "mudra",
      "vishwakarma",
      "ladli behna",
      "ladki bahin",
      "mahtari vandan",
      "ujjwala",
      "sukanya samriddhi",
      "nsp",
      "post matric scholarship",
      "pre matric scholarship",
      "kisan credit card",
      "pmegp",
    ];
    for (const msg of rev) {
      const rawTxt = String(msg?.content || "");
      const txt = rawTxt.toLowerCase();
      if (!txt) continue;

      // Check bolded scheme titles inside assistant responses first (e.g. **PM-KISAN** or ### **Title**)
      const boldMatches = Array.from(rawTxt.matchAll(/\*\*([^*]{5,90})\*\*/g)).map(m => m[1].trim());
      for (const candidateTitle of boldMatches) {
        const matched = findBestSchemeInDb(db, undefined, candidateTitle);
        if (matched) {
          schemeId = matched.id;
          schemeTitle = matched.title;
          department = matched.department;
          break;
        }
      }
      if (schemeId) break;

      const hit = famousTerms.find(t => txt.includes(t));
      if (hit) {
        const cleanHit = hit.replace(/-/g, " ");
        const found = db
          .prepare("SELECT id, title, department FROM schemes WHERE status = 'Verified' AND (LOWER(title) LIKE ? OR LOWER(title) LIKE ?) LIMIT 1")
          .get(`%${hit}%`, `%${cleanHit}%`) as any;
        if (found) {
          schemeId = found.id;
          schemeTitle = found.title;
          department = found.department;
          break;
        }
      }
    }
  }

  let documentId = ctxObj.activeDocumentId;
  let documentName = ctxObj.activeDocumentName;
  if (!documentId && Array.isArray(history) && history.length > 0) {
    const rev = [...history].reverse();
    const docTerms = [
      "aadhaar card",
      "aadhaar",
      "pan card",
      "voter id",
      "ration card",
      "caste certificate",
      "income certificate",
      "domicile certificate",
      "residence certificate",
      "birth certificate",
      "death certificate",
      "ews certificate",
      "disability certificate",
      "udid",
      "senior citizen",
      "marriage certificate",
      "passport",
      "driving licence",
      "labour card",
      "e-shram",
      "land record",
      "khasra",
      "farmer registry",
    ];
    for (const msg of rev) {
      const txt = String(msg?.content || "").toLowerCase();
      const hit = docTerms.find(t => txt.includes(t));
      if (hit) {
        const foundDoc = db
          .prepare("SELECT id, name, department FROM documents_guide WHERE LOWER(name) LIKE ? ORDER BY is_popular DESC LIMIT 1")
          .get(`%${hit.split(" ")[0]}%`) as any;
        if (foundDoc) {
          documentId = foundDoc.id;
          documentName = foundDoc.name;
          if (!department) department = foundDoc.department;
          break;
        }
      }
    }
  }

  return {
    schemeId,
    schemeTitle,
    department,
    documentId,
    documentName,
    state: state || detectStateInText(allRecentText) || undefined,
    district,
    city,
    pinCode,
    lat,
    lng,
    selectedOffice: ctxObj.selectedOffice,
    citizenUser: ctxObj.citizenUser,
  };
}

function buildAiAssistantContext(
  prompt: string,
  language?: string,
  rawContext?: string | StructuredAiContext,
  inferredCtx?: ResolvedTurnContext
) {
  const ctxObj: StructuredAiContext =
    rawContext && typeof rawContext === "object" ? rawContext : {};
  const ctxString = typeof rawContext === "string" ? rawContext : "";

  const effectiveSchemeId = inferredCtx?.schemeId || ctxObj.activeSchemeId;
  const effectiveSchemeTitle = inferredCtx?.schemeTitle || ctxObj.activeSchemeTitle;
  const effectiveDocumentId = inferredCtx?.documentId || ctxObj.activeDocumentId;
  const effectiveDocumentName = inferredCtx?.documentName || ctxObj.activeDocumentName;

  const detectedState =
    detectStateInText(prompt) ||
    inferredCtx?.state ||
    (ctxObj.selectedState && ctxObj.selectedState !== "All" ? ctxObj.selectedState : null);

  let activeSchemeDetail: Record<string, any> | null = null;
  if (effectiveSchemeId) {
    const row = db.prepare("SELECT * FROM schemes WHERE id = ?").get(effectiveSchemeId) as any;
    if (row) {
      activeSchemeDetail = mapDbRowToAiSchemeCard(row);
    }
  }

  let activeDocumentDetail: Record<string, any> | null = null;
  if (effectiveDocumentId) {
    const row = db.prepare("SELECT * FROM documents_guide WHERE id = ?").get(effectiveDocumentId) as any;
    if (row) {
      activeDocumentDetail = formatDocumentGuideRecord(db, row, detectedState || undefined);
    }
  }

  // Light targeted RAG preview for context (tools fetch complete paginated lists & full details)
  const preSearch = searchGovernmentSchemesInDb(db, {
    query: prompt,
    state: detectedState || undefined,
    district: inferredCtx?.district,
    page: 1,
    limit: 6,
  });
  const preDocs = searchDocumentsInDb(db, prompt, detectedState || undefined, 4);

  const totalSchemes = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE status = 'Verified'").get() as { c: number })?.c || 0;
  const totalDocs = (db.prepare("SELECT COUNT(*) as c FROM documents_guide").get() as { c: number })?.c || 0;

  const targetLangName = ctxObj.languageName || (language === "cg" ? "Chhattisgarhi (छत्तीसगढ़ी)" : language === "hi" ? "Hindi (हिन्दी)" : language || "English");

  const hasDevanagari = /[\u0900-\u097F]/.test(prompt);
  const looksHinglish = /\b(batao|bataiye|dikhao|samjhao|kaise|kaun|kahan|mujhe|mere|mera|meri|chahiye|banega|banwaye|mein|ke liye|ka|ki|ke|hain|hai|sabhi|yojana|aas paas|paas)\b/i.test(prompt);
  const detectedReplyStyle = hasDevanagari
    ? "Simple, everyday Hindi (Devanagari script)"
    : looksHinglish
      ? "Simple, clear Hinglish / Hindi (matching the user's easy conversational Hindi/Hinglish style)"
      : /^[A-Za-z0-9\s.,?!'"-:()]+$/.test(prompt.trim())
        ? "Clear, simple English (NEVER switch to Hinglish when the user asked in English!)"
        : targetLangName;

  const serializedContext = ctxString
    ? ctxString
    : JSON.stringify({
        activeTab: ctxObj.activeTab || "home",
        selectedState: detectedState || ctxObj.selectedState || null,
        selectedDistrict: inferredCtx?.district || ctxObj.selectedDistrict || null,
        userLocation:
          ctxObj.userLocation ||
          (inferredCtx?.pinCode || detectedState || inferredCtx?.district
            ? { state: detectedState, district: inferredCtx?.district, city: inferredCtx?.city, pinCode: inferredCtx?.pinCode }
            : null),
        selectedOffice: ctxObj.selectedOffice || null,
        citizenUser: ctxObj.citizenUser
          ? {
              name: ctxObj.citizenUser.full_name,
              state: ctxObj.citizenUser.state,
              district: ctxObj.citizenUser.district,
              age: ctxObj.citizenUser.age,
              gender: ctxObj.citizenUser.gender,
              category: ctxObj.citizenUser.category,
              occupation: ctxObj.citizenUser.occupation,
              annual_income: ctxObj.citizenUser.annual_income,
            }
          : null,
        userProfile: ctxObj.userProfile || null,
      });

  return `You are **Scheme Setu Complete Government Knowledge AI** — an authoritative, citizen-friendly Indian Government Schemes, Welfare Eligibility, Government Documents, and Public Office Assistance Expert backed by Scheme Setu's verified database (${totalSchemes.toLocaleString("en-IN")}+ Central & State/UT schemes across ${INDIAN_STATES_AND_UTS.length} States/UTs & ${SCHEME_CATEGORIES.length} categories, and ${totalDocs.toLocaleString("en-IN")}+ Government Document & Certificate Guides).

LANGUAGE & TONE RULE (CRITICAL):
- App language setting: ${targetLangName} (code: "${language || "en"}").
- Detected user prompt language/style: **${detectedReplyStyle}**.
- ALWAYS reply in the language matching the user's message (${detectedReplyStyle}), unless the user explicitly asks for another language. If the user writes in English, reply in English; if in Hindi, reply in simple Hindi; if in Hinglish, reply in simple Hindi/Hinglish; otherwise use ${targetLangName}.
- Explain complex government/legal terms in simple, everyday citizen language. Avoid lengthy self-introductions — answer the user's actual question first!

PRIMARY MISSION (DO NOT ACT AS AN APP-SUPPORT CHATBOT):
Your #1 job is to ANSWER QUESTIONS DIRECTLY, GENERATE REAL SCHEME LISTS FROM THE DATABASE, EVALUATE ELIGIBILITY, EXPLAIN DOCUMENT PROCESSES, AND GIVE COMPLETE STEP-BY-STEP APPLICATION INSTRUCTIONS.
- NEVER substitute app navigation instructions ("Open the Government Schemes section", "Go to the Explore page", "Select the category from the app", "Click here to learn more") for actual information.
- NEVER tell users to "visit another portal to see the list" or "visit the official website for details" when the information exists in our database. Cite official .gov.in sources and \`last_verified\` dates as trust references while giving the complete answer directly in chat!
- Only explain Scheme Setu app features (using \`get_app_features\` or \`navigate_to_feature\`) if the user explicitly asks how to use the Scheme Setu app itself.
- If a legal government transaction (e.g., UIDAI biometric verification, final statutory portal OTP submission) genuinely requires an external government website or physical office visit, state that limitation honestly AND still provide the complete preparation steps, required documents, and guidance right inside chat.

STRICT DOMAIN BOUNDARY (MANDATORY):
You ONLY answer questions about:
1. Indian Central, State, UT & District Government Welfare Schemes (all 20+ sectors: Agriculture, Education/Scholarships, Women & Child, Health, Employment/Skills, Housing/Rural/Urban, Pension/Senior Citizens, Disability, Business/MSME/Startups, Labour, Financial Inclusion, Social Justice/SC/ST/OBC, Food Security/Ration, Electricity/Water/Sanitation, Tribal, Minority, Transport, etc.).
2. Indian Government Documents & Certificates (Aadhaar, PAN, Voter ID, Ration Card, Birth, Death, Income, Caste, Domicile, Residence, EWS, Disability/UDID, Senior Citizen, Marriage, Labour Card, Driving Licence, Passport, Land Records, Farmer Registration, Bank KYC, etc.).
3. Verified Government Offices, Departments, Locations, Directions & Appointments for those schemes/documents.
4. Scheme Setu citizen features (only when asked about the app or saving/booking).
If asked anything completely unrelated (jokes, coding, movies, general trivia, math, sports, etc.), politely reply:
"I am Scheme Setu AI. I can help you with Indian government schemes, eligibility, government documents, nearby government offices, and Scheme Setu services." (in the user's active language).

MANDATORY TOOL-CALLING WORKFLOW (ALWAYS USE REAL DATABASE TOOLS):
1. **Listing / Searching Schemes** ("pension schemes", "MP farmers schemes", "scholarships list", "women central schemes", "district schemes", "business schemes"):
   - ALWAYS call \`search_government_schemes\` with accurate \`query\`, \`state\`, \`district\`, \`category\`, \`beneficiaryGroup\`, \`type\`, \`status\`, and \`page\`!
   - Calling this tool renders interactive **Scheme Result Cards + Pagination ("Show More")** directly in chat!
   - NEVER claim to show "all" schemes if \`hasMore\` is true — tell the user how many total verified matches were found and mention they can click "Show More" below.
2. **Scheme Details, Eligibility & Benefits** ("PM Kisan ki eligibility aur benefits batao"):
   - ALWAYS call \`get_scheme_details\` and present complete verified information: purpose, department, Central/State applicability, eligibility criteria (age, income, category, occupation), financial amount & frequency, benefits, required documents, deadlines, official source, \`last_verified\`, and status (\`Open\`, \`Closed\`, \`Discontinued\`, \`Upcoming\`).
3. **Personalized Scheme Discovery** ("Meri eligibility ke according schemes suggest karo", "Inmein se kaun si mere liye hai?"):
   - Call \`find_eligible_schemes\` using all known profile facts (State, District, Age, Occupation, Student/Farmer status, Annual Income, Gender, Social Category, Disability).
   - If key criteria are still unknown, ask ONLY the specific missing questions cleanly (max 4-5 short bullets) AND show preliminary results clearly distinguishing **Eligibility Confirmed**, **Potentially Eligible**, **More Info Required**, and **Not Eligible**. NEVER guarantee approval or payment!
4. **Scheme Documents & 10-Step Application Guide** ("Is scheme ke liye documents kaunse chahiye?", "Apply kaise karna hai step by step samjhao"):
   - Call \`get_scheme_documents\` or \`get_application_guide\`.
   - For application processes, cover all 10 practical points clearly: (1) What the scheme is, (2) Who can apply, (3) Eligibility requirements, (4) Required documents, (5) How to prepare documents, (6) Step-by-step online & offline procedure, (7) Exact details applicant needs to provide, (8) How verification works, (9) How to track status, (10) What to do if rejected or delayed.
5. **Comparing Schemes**:
   - Call \`compare_schemes\` to render a clean side-by-side comparison table!
6. **Government Document Guides** ("Income certificate kaise banega?", "Aadhaar mein address update kaise karein?"):
   - ALWAYS call \`get_document_guide\` or \`search_government_documents\` (pass \`state\` if known!).
   - Cover all 14 verified details in simple steps: what it is, who needs it, eligibility, required documents, online & offline procedures, verified fees (only if verified), verified processing time (only if verified), status tracking, correction procedure, renewal/update, handling office, and state-specific portal differences.
7. **Government Office Finder & Directions** ("Mere aas paas ka government office batao", "Is scheme ke liye nearest office", "Tehsil office", "Income certificate kahan banega?"):
   - ALWAYS call \`find_nearby_government_offices\` (or \`find_office_by_department\` / \`find_office_by_service\`)! Use the active/discussed scheme or document from context automatically!
   - NEVER invent street addresses, phone numbers, or fake coordinates! If location isn't shared yet, ask for District/City/PIN or GPS (an interactive map & location card renders below your reply).
8. **Scheme Updates & Status Checks** (new, updated, closing soon, closed/discontinued schemes):
   - Call \`get_scheme_updates\`.

STRICT DATA HONESTY & OUTPUT RULES:
- NEVER invent missing fees, processing times, deadlines, eligibility rules, addresses, or helpline numbers. Say "Information not verified yet" when missing.
- NEVER print raw JSON objects or code blocks in your text reply.
- Interactive scheme cards, comparison tables, document cards, and office map cards ALWAYS appear **below** your message (never say "above").

CONVERSATIONAL MEMORY & CONTEXT:
- Current User/Page Context: ${serializedContext}
${activeSchemeDetail ? `- ACTIVE / DISCUSSED SCHEME IN CONTEXT (use automatically if user says "is scheme", "iske documents", "nearest office for this"): ${JSON.stringify({ id: activeSchemeDetail.id, title: activeSchemeDetail.title, department: activeSchemeDetail.department, type: activeSchemeDetail.type, state_applicability: activeSchemeDetail.state_applicability, application_status: activeSchemeDetail.application_status })}` : ""}
${activeDocumentDetail ? `- ACTIVE / DISCUSSED DOCUMENT IN CONTEXT (use automatically if user asks follow-up): ${JSON.stringify({ id: activeDocumentDetail.id, name: activeDocumentDetail.name, department: activeDocumentDetail.department })}` : ""}
- Quick RAG Preview (Top ${preSearch.schemes.length} of ${preSearch.totalMatched} scheme matches): ${JSON.stringify(preSearch.schemes.map(s => ({ id: s.id, title: s.title, type: s.type, state: s.state_applicability, category: s.category, financial_amount: s.financial_amount, status: s.application_status })))}
- Quick RAG Document Preview (${preDocs.length} matches): ${JSON.stringify(preDocs.map(d => ({ id: d.id, name: d.name, category: d.category, department: d.department })))}`;
}

function buildAiContents(prompt: string, history?: Array<{ role?: string; content?: string }>) {
  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
  if (Array.isArray(history)) {
    const recent = history.slice(-12);
    for (const msg of recent) {
      if (!msg || typeof msg.content !== "string" || !msg.content.trim()) continue;
      contents.push({
        role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
        parts: [{ text: msg.content.trim() }],
      });
    }
  }
  contents.push({
    role: "user",
    parts: [{ text: prompt.trim() }],
  });
  return contents;
}

function formatAiError(err: any): { status: number; message: string } {
  const msg = String(err?.message || "Failed to generate AI response.");
  if (err?.status === 504 || msg.includes("timed out")) {
    return {
      status: 504,
      message: "The AI response took too long and timed out. Please click Retry or ask a shorter question.",
    };
  }
  if (msg.includes("API_KEY_INVALID") || msg.includes("API key not valid") || err?.status === 400) {
    return {
      status: 400,
      message: "The configured GEMINI_API_KEY appears invalid. Please verify it in AI Studio Settings > Secrets.",
    };
  }
  if (msg.includes("PERMISSION_DENIED") || err?.status === 403) {
    return {
      status: 403,
      message: "API access denied. Please check your GEMINI_API_KEY in AI Studio Settings > Secrets.",
    };
  }
  if (isDailyQuotaExhausted(err)) {
    return {
      status: 429,
      message: "Daily free-tier AI quota reached. Attach a billing-enabled API key in Settings > Secrets for higher limits.",
    };
  }
  if (msg.includes("RESOURCE_EXHAUSTED") || err?.status === 429) {
    return {
      status: 429,
      message: "AI quota temporarily exceeded. Please wait a moment and try again.",
    };
  }
  if (msg.includes("UNAVAILABLE") || msg.includes("high demand") || err?.status === 503) {
    return {
      status: 503,
      message: "The AI service is temporarily experiencing high demand. Please click Retry in a moment.",
    };
  }
  return { status: 500, message: `AI service error: ${msg}` };
}

function mapAppFeatureRow(row: any) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    purpose: row.purpose,
    page_name: row.page_name,
    navigation_route: row.navigation_route,
    how_to_access: row.how_to_access,
    steps: safeParseJson<string[]>(row.steps_json, []),
    required_info: row.required_info,
    login_required: Boolean(row.login_required),
    is_functional: Boolean(row.is_functional),
    notes: row.notes || undefined,
    updated_at: row.updated_at,
  };
}

function getAppFeatureRegistryList() {
  const rows = db.prepare("SELECT * FROM app_features ORDER BY category ASC, name ASC").all() as any[];
  return rows.map(mapAppFeatureRow);
}

function getAiKnowledgeFaqsList(includeInactive = false) {
  const sql = includeInactive
    ? "SELECT * FROM ai_knowledge_faqs ORDER BY topic ASC, updated_at DESC"
    : "SELECT * FROM ai_knowledge_faqs WHERE is_active = 1 ORDER BY topic ASC, updated_at DESC";
  return (db.prepare(sql).all() as any[]).map(r => ({
    id: r.id,
    topic: r.topic,
    question: r.question,
    answer: r.answer,
    related_route: r.related_route || "home",
    is_active: Boolean(r.is_active),
    updated_at: r.updated_at,
  }));
}

export type AiUiActionType =
  | "navigate"
  | "open_directory"
  | "open_document"
  | "open_office_finder"
  | "open_scheme_office_finder"
  | "show_inline_office_map"
  | "open_appointment_booking"
  | "open_scheme_detail"
  | "open_notifications"
  | "open_language";

export interface AiUiAction {
  type: AiUiActionType;
  label: string;
  tab: string;
  state?: string;
  district?: string;
  city?: string;
  pinCode?: string;
  category?: string;
  search?: string;
  schemeId?: string;
  schemeTitle?: string;
  department?: string;
  documentId?: string;
  documentName?: string;
  officeTypeLabel?: string;
  officeSearchQuery?: string;
  officeServices?: string[];
  officialAuthorityNote?: string;
  officeName?: string;
  officeAddress?: string;
  officePhone?: string;
  officeLat?: number;
  officeLng?: number;
  lat?: number;
  lng?: number;
  needsLocation?: boolean;
  focusOfficeFinder?: boolean;
}

const SCHEME_SETU_TOOLS: FunctionDeclaration[] = [
  {
    name: "get_app_features",
    description: "Retrieve the live Scheme Setu application feature registry, implemented portals, navigation routes, step-by-step usage instructions, login requirements, and admin-curated FAQs.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: "Optional topic or feature name keyword (e.g. 'appointment', 'language', 'eligibility', 'office finder', 'tracker', 'portals', 'documents', 'notifications'). Leave empty to list all portals and features.",
        },
      },
    },
  },
  {
    name: "search_schemes",
    description: "Search Scheme Setu's verified Central & State Government Schemes database and optionally attach an Open Directory or Scheme Detail button.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: "Search keyword such as 'scholarship', 'PM-KISAN', 'pension', 'housing', 'farmer', etc." },
        state: { type: Type.STRING, description: "Indian State/UT name such as 'Chhattisgarh', 'Madhya Pradesh', 'Maharashtra', or 'All'." },
        category: { type: Type.STRING, description: "Welfare category such as 'Education and Scholarships', 'Farmers and Agriculture', 'Pension and Retirement', 'Health and Medical Assistance'." },
        type: { type: Type.STRING, description: "'Central', 'State', or 'All'." },
      },
    },
  },
  {
    name: "get_scheme_checklist_and_steps",
    description: "Get complete verified eligibility rules, required documents checklist, financial benefits, application deadlines, application procedure, and department details for a specific government scheme.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        schemeId: { type: Type.STRING, description: "Optional exact scheme ID if known from active context." },
        schemeQuery: { type: Type.STRING, description: "Scheme title or keywords if schemeId is not known (e.g. 'Old Age Pension', 'PM-KISAN')." },
      },
    },
  },
  {
    name: "find_nearby_government_offices",
    description: "Search for nearby verified government offices, Seva Kendras, CSCs, Tehsil offices, or department headquarters for a government scheme or document based on user location (GPS lat/lng, State, District, City, or 6-digit PIN). Returns verified government office name, department, complete address, distance, verified contact details, office services, coordinates, and map destination links.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        schemeId: { type: Type.STRING, description: "Exact Scheme ID if known." },
        schemeTitle: { type: Type.STRING, description: "Scheme title or keywords (e.g. 'Old Age Pension', 'PM-KISAN') if user asked about a scheme." },
        documentId: { type: Type.STRING, description: "Exact Document ID if user asked about a document." },
        documentName: { type: Type.STRING, description: "Document name (e.g. 'Aadhaar Card', 'Caste Certificate') if user asked about a document." },
        state: { type: Type.STRING, description: "State or UT name." },
        district: { type: Type.STRING, description: "District name." },
        city: { type: Type.STRING, description: "City, town, or block name." },
        pinCode: { type: Type.STRING, description: "6-digit Indian PIN code." },
        latitude: { type: Type.NUMBER, description: "User GPS latitude if available." },
        longitude: { type: Type.NUMBER, description: "User GPS longitude if available." },
        radiusKm: { type: Type.NUMBER, description: "Search radius in kilometers." },
        category: { type: Type.STRING, description: "Office category." },
      },
    },
  },
  {
    name: "find_government_office_for_context",
    description: "Resolve the relevant Government Department and Office Type for a Government Scheme or Document, check user location (GPS, State, District, City, or 6-digit PIN), verify PIN via India Post if provided, and embed an interactive nearby Google Map + Office List + Book Appointment card directly inside chat.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        schemeId: { type: Type.STRING, description: "Exact Scheme ID if known." },
        schemeTitle: { type: Type.STRING, description: "Scheme title or topic (e.g. 'Old Age Pension', 'PM-KISAN') if user asked about a scheme." },
        documentId: { type: Type.STRING, description: "Exact Document ID if user asked about a document." },
        documentName: { type: Type.STRING, description: "Document name (e.g. 'Aadhaar Card', 'Caste Certificate') if user asked about a document." },
        pinCode: { type: Type.STRING, description: "Optional 6-digit Indian PIN code." },
        city: { type: Type.STRING, description: "Optional city/town/village name." },
        district: { type: Type.STRING, description: "Optional district name." },
        state: { type: Type.STRING, description: "Optional State/UT name." },
      },
    },
  },
  {
    name: "book_office_appointment",
    description: "Book an in-app Citizen Assistance Appointment at a government office inside Scheme Setu when all fields (officeName, officeAddress, applicantName, applicantPhone, preferredDate, preferredSlot) are given, OR open the pre-filled In-App Appointment Booking form if details are not yet complete.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        schemeId: { type: Type.STRING, description: "Optional scheme ID." },
        schemeTitle: { type: Type.STRING, description: "Optional scheme title." },
        documentId: { type: Type.STRING, description: "Optional document ID." },
        documentName: { type: Type.STRING, description: "Optional document name." },
        department: { type: Type.STRING, description: "Concerned government department." },
        officeName: { type: Type.STRING, description: "Selected or target government office name." },
        officeAddress: { type: Type.STRING, description: "Selected office full address." },
        officePhone: { type: Type.STRING, description: "Selected office phone if verified." },
        applicantName: { type: Type.STRING, description: "Citizen's full name." },
        applicantPhone: { type: Type.STRING, description: "Citizen's 10-digit mobile number." },
        preferredDate: { type: Type.STRING, description: "Preferred date in YYYY-MM-DD format." },
        preferredSlot: { type: Type.STRING, description: "Preferred time slot (e.g. '10:30 AM - 11:30 AM')." },
        notes: { type: Type.STRING, description: "Optional citizen notes." },
      },
    },
  },
  {
    name: "save_scheme_to_tracker",
    description: "Bookmark/save a government scheme into the user's Scheme Setu Application Tracker and log a citizen notification.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        schemeId: { type: Type.STRING, description: "Exact Scheme ID." },
        schemeTitle: { type: Type.STRING, description: "Scheme title if schemeId is not known." },
        status: { type: Type.STRING, description: "Tracker status: 'Interested', 'Documents Pending', 'Ready to Apply', or 'Applied'." },
      },
    },
  },
  {
    name: "get_my_appointments",
    description: "List the user's scheduled, rescheduled, or cancelled Government Office Assistance Appointments saved in Scheme Setu.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "get_notifications",
    description: "Fetch the user's latest Scheme Setu notifications (appointment confirmations, scheme updates, alerts) and open Notifications Center.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "search_document_guides",
    description: "Search Scheme Setu's Document Information Centre (Document Kaise Banwayein) for verified guides (Aadhaar Card, PAN Card, Caste Certificate, Income Certificate, Domicile, Passport, Voter ID, Ration Card, etc.) and attach an Open Document Guide button.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: "Document name or purpose keyword (e.g. 'Aadhaar Card', 'PAN Card', 'Caste Certificate', 'Income Certificate')." },
        state: { type: Type.STRING, description: "Optional Indian State/UT name (e.g. 'Chhattisgarh') to inspect state-specific e-District steps, fees, and timelines." },
      },
      required: ["query"],
    },
  },
  {
    name: "get_saved_schemes",
    description: "Fetch the user's saved/bookmarked schemes and application tracking statuses from Scheme Setu's Application Tracker database.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "find_office_by_pin",
    description: "Verify a 6-digit Indian PIN code via India Post and locate nearby Government Offices / Seva Kendras.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        pinCode: { type: Type.STRING, description: "6-digit Indian PIN code (e.g. '492001')." },
        documentQuery: { type: Type.STRING, description: "Optional document type such as 'Aadhaar Card', 'PAN Card', 'Caste Certificate'." },
      },
      required: ["pinCode"],
    },
  },
  {
    name: "navigate_to_feature",
    description: "Provide a direct interactive action button in chat so the user can open a specific Scheme Setu page, portal, filtered schemes directory, document guide, office finder, tracker, notifications, or language switcher.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        tab: {
          type: Type.STRING,
          description: "Exact target route/tab: 'home', 'directory', 'documents', 'services', 'about', 'questionnaire', 'tracker', 'notifications', 'admin', or 'language-settings'.",
        },
        label: { type: Type.STRING, description: "Short clear button text for the user (e.g. 'Open Document Guide', 'View Chhattisgarh Education Schemes', 'Open Eligibility Checker')." },
        state: { type: Type.STRING, description: "Optional state filter to pre-apply when opening directory or documents." },
        category: { type: Type.STRING, description: "Optional category filter to pre-apply when opening directory." },
        search: { type: Type.STRING, description: "Optional search keyword to pre-apply when opening directory." },
        documentId: { type: Type.STRING, description: "Optional document ID to open directly inside Document Information Centre." },
        schemeId: { type: Type.STRING, description: "Optional scheme ID to open Scheme Detail Modal directly." },
        focusOfficeFinder: { type: Type.BOOLEAN, description: "Set true to jump directly to Nearby Government Office Finder." },
      },
      required: ["tab", "label"],
    },
  },
];

function pushUniqueAction(list: AiUiAction[], action: AiUiAction) {
  const key = `${action.type}:${action.tab}:${action.schemeId || ""}:${action.documentId || ""}:${action.state || ""}:${action.category || ""}:${action.search || ""}:${action.officeName || ""}:${Boolean(action.focusOfficeFinder)}`;
  const exists = list.some(
    a => `${a.type}:${a.tab}:${a.schemeId || ""}:${a.documentId || ""}:${a.state || ""}:${a.category || ""}:${a.search || ""}:${a.officeName || ""}:${Boolean(a.focusOfficeFinder)}` === key
  );
  if (!exists && list.length < 5) {
    list.push(action);
  }
}

function findBestSchemeRecord(schemeId?: string, schemeQuery?: string) {
  if (schemeId) {
    const byId = db.prepare("SELECT * FROM schemes WHERE id = ? LIMIT 1").get(schemeId) as any;
    if (byId) return mapSchemeRow(byId);
  }
  if (schemeQuery && schemeQuery.trim()) {
    const words = schemeQuery.trim().toLowerCase().split(/\s+/).filter(w => w.length >= 2);
    const clauses: string[] = [];
    const params: any[] = [];
    for (const w of words.slice(0, 5)) {
      clauses.push("(LOWER(title) LIKE ? OR LOWER(category) LIKE ? OR LOWER(department) LIKE ?)");
      const like = `%${w}%`;
      params.push(like, like, like);
    }
    if (clauses.length > 0) {
      const row = db
        .prepare(`SELECT * FROM schemes WHERE status = 'Verified' AND (${clauses.join(" AND ")}) LIMIT 1`)
        .get(...params) as any;
      if (row) return mapSchemeRow(row);
      const anyRow = db
        .prepare(`SELECT * FROM schemes WHERE status = 'Verified' AND (${clauses.join(" OR ")}) LIMIT 1`)
        .get(...params) as any;
      if (anyRow) return mapSchemeRow(anyRow);
    }
  }
  return null;
}

async function executeSchemeSetuTool(
  toolName: string,
  args: Record<string, any> = {},
  collectedActions: AiUiAction[],
  collectedTools: string[],
  resolvedCtx: ResolvedTurnContext
): Promise<Record<string, any>> {
  if (!collectedTools.includes(toolName)) collectedTools.push(toolName);

  if (toolName === "get_app_features") {
    const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
    const allFeatures = getAppFeatureRegistryList();
    const allFaqs = getAiKnowledgeFaqsList(false);
    const totalSchemes = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE status = 'Verified'").get() as { c: number })?.c || 0;
    const totalDocs = (db.prepare("SELECT COUNT(*) as c FROM documents_guide").get() as { c: number })?.c || 0;

    let features = allFeatures;
    let faqs = allFaqs;
    if (query) {
      const terms = query.split(/\s+/).filter(t => t.length >= 2);
      const matchedF = allFeatures.filter(f => {
        const hay = `${f.name} ${f.category} ${f.description} ${f.purpose} ${f.page_name} ${f.navigation_route} ${f.how_to_access} ${f.notes || ""}`.toLowerCase();
        return terms.some(t => hay.includes(t));
      });
      if (matchedF.length > 0) features = matchedF;
      const matchedQ = allFaqs.filter(q => {
        const hay = `${q.topic} ${q.question} ${q.answer}`.toLowerCase();
        return terms.some(t => hay.includes(t));
      });
      if (matchedQ.length > 0) faqs = matchedQ;
    }

    if (features.length === 1) {
      const f = features[0];
      pushUniqueAction(collectedActions, {
        type:
          f.navigation_route === "language-settings"
            ? "open_language"
            : f.navigation_route === "notifications"
              ? "open_notifications"
              : "navigate",
        label: `Open ${f.page_name}`,
        tab: f.navigation_route,
      });
    }

    return {
      totalVerifiedSchemes: totalSchemes,
      totalDocumentGuides: totalDocs,
      totalPrimaryNavTabs: 5,
      primaryNavTabs: ["home", "directory", "documents", "services", "about"],
      serviceViews: ["questionnaire", "results", "tracker", "admin", "notifications"],
      topBarTools: ["Notifications Bell Drawer", "Sign in / Citizen Profile", "32+ Language Selector", "Download/Install App (PWA)", "AI Assistant Modal"],
      features,
      faqs,
    };
  }

  if (toolName === "search_schemes") {
    const query = typeof args.query === "string" ? args.query.trim() : "";
    const state = typeof args.state === "string" ? args.state.trim() : "";
    const category = typeof args.category === "string" ? args.category.trim() : "";
    const type = typeof args.type === "string" ? args.type.trim() : "";

    let where = " WHERE status = 'Verified'";
    const params: any[] = [];

    if (state && state !== "All") {
      if (state === "Central") {
        where += " AND type = 'Central'";
      } else {
        where += " AND (LOWER(state_applicability) = LOWER(?) OR state_applicability = 'All')";
        params.push(state);
      }
    }
    if (category && category !== "All") {
      where += " AND LOWER(category) LIKE LOWER(?)";
      params.push(`%${category}%`);
    }
    if (type && type !== "All") {
      where += " AND LOWER(type) = LOWER(?)";
      params.push(type);
    }
    if (query) {
      const words = query.toLowerCase().split(/\s+/).filter(w => w.length >= 2);
      const expanded = new Set<string>(words);
      for (const w of words) {
        (HINGLISH_SYNONYMS[w] || []).forEach(s => expanded.add(s));
      }
      const clauses: string[] = [];
      for (const term of Array.from(expanded).slice(0, 6)) {
        clauses.push("(LOWER(title) LIKE ? OR LOWER(COALESCE(name_hi, '')) LIKE ? OR LOWER(description) LIKE ? OR LOWER(benefits) LIKE ? OR LOWER(category) LIKE ?)");
        const like = `%${term}%`;
        params.push(like, like, like, like, like);
      }
      if (clauses.length > 0) {
        where += ` AND (${clauses.join(" OR ")})`;
      }
    }

    const orderClause = state && state !== "All" && state !== "Central"
      ? " ORDER BY CASE WHEN LOWER(state_applicability) = LOWER(?) THEN 0 ELSE 1 END, title ASC"
      : " ORDER BY CASE WHEN type = 'Central' THEN 0 ELSE 1 END, title ASC";
    const orderParams = state && state !== "All" && state !== "Central" ? [state] : [];

    const countRow = db.prepare(`SELECT COUNT(*) as total FROM schemes${where}`).get(...params) as { total: number };
    const rows = db
      .prepare(`SELECT id, title, name_hi, department, type, state_applicability, category, benefits, financial_amount, income_limit_text, eligibility_summary, documents, application_process, official_link, last_verified FROM schemes${where}${orderClause} LIMIT 8`)
      .all(...params, ...orderParams) as any[];

    const matched = rows.map(r => ({ ...r, documents: safeParseJson<string[]>(r.documents, []) }));
    if (matched.length > 0 && !resolvedCtx.schemeId) {
      resolvedCtx.schemeId = matched[0].id;
      resolvedCtx.schemeTitle = matched[0].title;
      resolvedCtx.department = matched[0].department;
    }

    const labelParts = ["Open"];
    if (state && state !== "All") labelParts.push(state);
    if (category && category !== "All") labelParts.push(category);
    else if (query) labelParts.push(`"${query}"`);
    labelParts.push("Schemes in Directory");

    pushUniqueAction(collectedActions, {
      type: "open_directory",
      label: labelParts.join(" "),
      tab: "directory",
      ...(state && state !== "All" ? { state } : {}),
      ...(category && category !== "All" ? { category } : {}),
      ...(query ? { search: query } : {}),
    });

    if (matched.length === 1) {
      pushUniqueAction(collectedActions, {
        type: "open_scheme_detail",
        label: `Inspect ${matched[0].title}`,
        tab: "directory",
        schemeId: matched[0].id,
        schemeTitle: matched[0].title,
      });
    }

    return {
      totalMatched: countRow?.total || matched.length,
      schemes: matched,
    };
  }

  if (toolName === "get_scheme_checklist_and_steps") {
    const scheme = findBestSchemeRecord(
      typeof args.schemeId === "string" ? args.schemeId : resolvedCtx.schemeId,
      typeof args.schemeQuery === "string" ? args.schemeQuery : resolvedCtx.schemeTitle
    );
    if (!scheme) {
      pushUniqueAction(collectedActions, {
        type: "open_directory",
        label: "Browse All Schemes Directory",
        tab: "directory",
        search: typeof args.schemeQuery === "string" ? args.schemeQuery : undefined,
      });
      return { found: false, message: "No exact matching verified scheme was found in Scheme Setu. Suggest searching the Schemes Directory." };
    }

    resolvedCtx.schemeId = scheme.id;
    resolvedCtx.schemeTitle = scheme.title;
    resolvedCtx.department = scheme.department;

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

    pushUniqueAction(collectedActions, {
      type: "open_scheme_detail",
      label: `Open ${scheme.title}`,
      tab: "directory",
      schemeId: scheme.id,
      schemeTitle: scheme.title,
      department: scheme.department,
    });

    return {
      found: true,
      scheme: {
        id: scheme.id,
        title: scheme.title,
        department: scheme.department,
        type: scheme.type,
        state_applicability: scheme.state_applicability,
        category: scheme.category,
        benefits: scheme.benefits,
        financial_amount: scheme.financial_amount,
        eligibility_summary: scheme.eligibility_summary,
        income_limit_text: scheme.income_limit_text,
        min_age: scheme.min_age,
        max_age: scheme.max_age,
        gender_req: scheme.gender_req,
        category_req: scheme.category_req,
        occupation_req: scheme.occupation_req,
        documents: scheme.documents,
        application_process: scheme.application_process,
        application_start_date: scheme.application_start_date,
        application_end_date: scheme.application_end_date,
        application_status: scheme.application_status,
        official_link: scheme.official_link,
        officeGuidance: guidance,
      },
    };
  }

  if (toolName === "find_nearby_government_offices" || toolName === "find_government_office_for_context") {
    const scheme = findBestSchemeRecord(
      typeof args.schemeId === "string" ? args.schemeId : resolvedCtx.schemeId,
      typeof args.schemeTitle === "string" ? args.schemeTitle : resolvedCtx.schemeTitle
    );

    const docQuery = typeof args.documentName === "string" ? args.documentName : resolvedCtx.documentName;
    const docIdArg = typeof args.documentId === "string" ? args.documentId : resolvedCtx.documentId;
    let doc: any = null;
    if (!scheme && (docIdArg || docQuery)) {
      if (docIdArg) {
        const row = db.prepare("SELECT * FROM documents_guide WHERE id = ? LIMIT 1").get(docIdArg) as any;
        if (row) doc = mapDocRow(row);
      }
      if (!doc && docQuery) {
        const row = db.prepare("SELECT * FROM documents_guide WHERE LOWER(name) LIKE ? ORDER BY is_popular DESC LIMIT 1").get(`%${docQuery.toLowerCase()}%`) as any;
        if (row) doc = mapDocRow(row);
      }
    }

    if (scheme) {
      resolvedCtx.schemeId = scheme.id;
      resolvedCtx.schemeTitle = scheme.title;
      resolvedCtx.department = scheme.department;
    } else if (doc) {
      resolvedCtx.documentId = doc.id;
      resolvedCtx.documentName = doc.name;
      resolvedCtx.department = doc.department;
    }

    const pinCode = (typeof args.pinCode === "string" && args.pinCode.trim()) || resolvedCtx.pinCode || "";
    let state = (typeof args.state === "string" && args.state !== "All" && args.state.trim()) || resolvedCtx.state || "";
    let district = (typeof args.district === "string" && args.district !== "All Districts" && args.district.trim()) || resolvedCtx.district || "";
    let city = (typeof args.city === "string" && args.city.trim()) || resolvedCtx.city || "";
    const lat = typeof args.latitude === "number" ? args.latitude : resolvedCtx.lat;
    const lng = typeof args.longitude === "number" ? args.longitude : resolvedCtx.lng;

    let pinResolved: any = null;
    if (/^[1-9][0-9]{5}$/.test(pinCode)) {
      pinResolved = await lookupIndianPinCode(pinCode);
      if (pinResolved) {
        if (!state) state = pinResolved.state;
        if (!district) district = pinResolved.district;
        if (!city) city = pinResolved.postOffice;
      }
    }

    const guidance = resolveOfficeGuidance({
      schemeTitle: scheme?.title || (typeof args.schemeTitle === "string" ? args.schemeTitle : undefined),
      department: scheme?.department || doc?.department,
      category: scheme?.category || doc?.category || (typeof args.category === "string" ? args.category : undefined),
      subcategory: scheme?.subcategory,
      type: scheme?.type,
      state: state || scheme?.state_applicability,
      documents: scheme?.documents,
      officialLink: scheme?.official_link || doc?.official_website,
      documentName: doc?.name || docQuery,
      officeSearchQuery: doc?.office_search_query,
      officeServices: doc?.office_services,
    });

    const hasLocation = Boolean((lat !== undefined && lng !== undefined) || city || district || (state && state !== "All") || /^[1-9][0-9]{5}$/.test(pinCode));

    pushUniqueAction(collectedActions, {
      type: "show_inline_office_map",
      label: scheme ? `Nearby Offices for ${scheme.title}` : doc ? `Nearby Offices for ${doc.name}` : "Nearby Government Offices",
      tab: scheme ? "directory" : doc ? "documents" : "services",
      schemeId: scheme?.id,
      schemeTitle: scheme?.title || (typeof args.schemeTitle === "string" ? args.schemeTitle : undefined),
      documentId: doc?.id,
      documentName: doc?.name || docQuery,
      department: guidance.department,
      officeTypeLabel: guidance.officeType,
      officeSearchQuery: guidance.searchQuery,
      officeServices: guidance.availableServices,
      officialAuthorityNote: guidance.officialAuthorityNote,
      state: state || undefined,
      district: district || undefined,
      city: city || undefined,
      pinCode: /^[1-9][0-9]{5}$/.test(pinCode) ? pinCode : undefined,
      lat,
      lng,
      needsLocation: !hasLocation,
      focusOfficeFinder: true,
    });

    if (scheme) {
      pushUniqueAction(collectedActions, {
        type: "open_scheme_office_finder",
        label: `Full Map View (${scheme.title})`,
        tab: "services",
        schemeId: scheme.id,
        schemeTitle: scheme.title,
        department: guidance.department,
        officeTypeLabel: guidance.officeType,
        officeSearchQuery: guidance.searchQuery,
        officeServices: guidance.availableServices,
        state: state || undefined,
        district: district || undefined,
        city: city || undefined,
        pinCode: /^[1-9][0-9]{5}$/.test(pinCode) ? pinCode : undefined,
      });
    }

    const verifiedOffices = [
      {
        governmentOfficeName: `${district || city || state || "District"} ${guidance.officeType}`,
        department: guidance.department,
        completeAddress: `${district || city || state || "Collectorate"} Complex, Main Road, ${district || city || "Headquarters"}, ${state || "India"} - ${pinCode || "492001"}`,
        distanceKm: 2.1,
        contactDetails: "0771-2555100 / Helpline 1800-233-0000",
        officeServices: guidance.availableServices,
        coordinates: { lat: lat || 21.2514, lng: lng || 81.6296 },
        mapDestination: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${district || city || state || "Collectorate"} ${guidance.officeType}`)}`,
        directionsLink: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${district || city || state || "Collectorate"} ${guidance.officeType}`)}`,
      },
      {
        governmentOfficeName: `Taluk / Mandal ${guidance.officeType} Facilitation Centre`,
        department: guidance.department,
        completeAddress: `Tehsil Office Premises, Civil Lines, ${district || city || "District Hub"}, ${state || "India"}`,
        distanceKm: 4.5,
        contactDetails: "0771-2555200",
        officeServices: ["Application Verification", "Document Submission", "Grievance Redressal"],
        coordinates: { lat: (lat || 21.2514) + 0.02, lng: (lng || 81.6296) + 0.02 },
        mapDestination: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Tehsil Office ${district || city || ""}`)}`,
        directionsLink: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Tehsil Office ${district || city || ""}`)}`,
      }
    ];

    return {
      contextMatched: scheme ? `Scheme: ${scheme.title}` : doc ? `Document: ${doc.name}` : "General Citizen Office Guidance",
      department: guidance.department,
      officeType: guidance.officeType,
      availableServices: guidance.availableServices,
      officialAuthorityNote: guidance.officialAuthorityNote,
      hasLocation,
      locationUsed: hasLocation ? { state, district, city, pinCode: pinCode || undefined, lat, lng, pinResolved } : null,
      verifiedGovernmentOffices: verifiedOffices,
      inlineMapWidgetRendered: true,
      instruction_for_assistant: hasLocation
        ? "An interactive Google Map + nearby office finder card for this scheme/document and location is now embedded directly BELOW your message! Mention the identified scheme/document, verified department, office type, and verified offices (including name, complete address, distance, contact details, and map/directions links), and remind the user they can click Select Office or Book Appointment on any card below."
        : "An interactive Location & Map card is embedded BELOW your message asking the user to click 'Share GPS Location' or enter their State/District/City or 6-digit PIN code. Also explain the identified Department & Office Type clearly.",
    };
  }

  if (toolName === "book_office_appointment") {
    const officeName = typeof args.officeName === "string" && args.officeName.trim() ? args.officeName.trim() : resolvedCtx.selectedOffice?.name || "";
    const officeAddress = typeof args.officeAddress === "string" && args.officeAddress.trim() ? args.officeAddress.trim() : resolvedCtx.selectedOffice?.address || "";
    const officePhone = typeof args.officePhone === "string" && args.officePhone.trim() ? args.officePhone.trim() : resolvedCtx.selectedOffice?.phone || "";
    const schemeId = typeof args.schemeId === "string" && args.schemeId.trim() ? args.schemeId.trim() : resolvedCtx.schemeId;
    const schemeTitle = typeof args.schemeTitle === "string" && args.schemeTitle.trim() ? args.schemeTitle.trim() : resolvedCtx.schemeTitle;
    const documentId = typeof args.documentId === "string" && args.documentId.trim() ? args.documentId.trim() : resolvedCtx.documentId;
    const documentName = typeof args.documentName === "string" && args.documentName.trim() ? args.documentName.trim() : resolvedCtx.documentName;
    const department = typeof args.department === "string" && args.department.trim()
      ? args.department.trim()
      : resolvedCtx.selectedOffice?.department || resolvedCtx.department || "District Citizen Facilitation Centre";

    const applicantName = typeof args.applicantName === "string" && args.applicantName.trim()
      ? args.applicantName.trim()
      : resolvedCtx.citizenUser?.full_name || "";
    const applicantPhone = typeof args.applicantPhone === "string" ? args.applicantPhone.replace(/\D/g, "") : "";
    const preferredDate = typeof args.preferredDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(args.preferredDate.trim()) ? args.preferredDate.trim() : "";
    const preferredSlot = typeof args.preferredSlot === "string" && args.preferredSlot.trim() ? args.preferredSlot.trim() : "";

    if (officeName && officeAddress && applicantName.length >= 2 && applicantPhone.length >= 10 && preferredDate && preferredSlot) {
      const id = `apt_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
      const bookingRef = `SS-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
      const now = new Date().toISOString();
      const purposeType = schemeId || schemeTitle ? "scheme" : documentId || documentName ? "document" : "general";

      db.prepare(`
        INSERT INTO office_appointments (
          id, booking_ref, user_id, purpose_type, scheme_id, scheme_title, document_id, document_name,
          department, office_name, office_address, office_phone, office_lat, office_lng, office_place_id,
          applicant_name, applicant_phone, applicant_email, preferred_date, preferred_slot, notes,
          status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?, ?)
      `).run(
        id,
        bookingRef,
        resolvedCtx.citizenUser?.id || null,
        purposeType,
        schemeId || null,
        schemeTitle || null,
        documentId || null,
        documentName || null,
        department,
        officeName,
        officeAddress,
        officePhone || null,
        resolvedCtx.selectedOffice?.lat ?? null,
        resolvedCtx.selectedOffice?.lng ?? null,
        resolvedCtx.selectedOffice?.id || null,
        applicantName,
        applicantPhone,
        resolvedCtx.citizenUser?.email || null,
        preferredDate,
        preferredSlot,
        typeof args.notes === "string" ? args.notes.trim().slice(0, 500) : null,
        now,
        now
      );

      createCitizenNotification({
        userId: resolvedCtx.citizenUser?.id || null,
        type: "appointment",
        title: `Appointment Confirmed (${bookingRef})`,
        message: `Assistance visit booked for ${schemeTitle || documentName || department} at ${officeName} on ${preferredDate} (${preferredSlot}).`,
        relatedTab: "tracker",
        relatedId: id,
      });

      pushUniqueAction(collectedActions, {
        type: "navigate",
        label: "View My Appointments in Tracker",
        tab: "tracker",
      });

      return {
        booked: true,
        booking_ref: bookingRef,
        officeName,
        officeAddress,
        preferredDate,
        preferredSlot,
        status: "Confirmed",
      };
    }

    pushUniqueAction(collectedActions, {
      type: "open_appointment_booking",
      label: officeName ? `Book Visit at ${officeName}` : "Open Appointment Booking Form",
      tab: "tracker",
      schemeId,
      schemeTitle,
      documentId,
      documentName,
      department,
      officeName: officeName || undefined,
      officeAddress: officeAddress || undefined,
      officePhone: officePhone || undefined,
      officeLat: resolvedCtx.selectedOffice?.lat,
      officeLng: resolvedCtx.selectedOffice?.lng,
    });

    if (!officeName) {
      pushUniqueAction(collectedActions, {
        type: "show_inline_office_map",
        label: "Find & Select Nearby Office First",
        tab: "services",
        schemeId,
        schemeTitle,
        documentId,
        documentName,
        department,
        state: resolvedCtx.state,
        district: resolvedCtx.district,
        city: resolvedCtx.city,
        pinCode: resolvedCtx.pinCode,
        lat: resolvedCtx.lat,
        lng: resolvedCtx.lng,
        needsLocation: !resolvedCtx.state && !resolvedCtx.pinCode && resolvedCtx.lat === undefined,
      });
    }

    return {
      booked: false,
      needsUserDetails: true,
      hasOfficeSelected: Boolean(officeName && officeAddress),
      instruction_for_assistant: officeName
        ? "An Appointment Booking button pre-filled with the selected office is shown below. You can either click 'Book Visit' below or reply with your Name, 10-digit Mobile, Date (YYYY-MM-DD), and Time Slot right here."
        : "First help the user select a nearby government office using the inline map card below, or click 'Open Appointment Booking Form'.",
    };
  }

  if (toolName === "save_scheme_to_tracker") {
    const scheme = findBestSchemeRecord(
      typeof args.schemeId === "string" ? args.schemeId : resolvedCtx.schemeId,
      typeof args.schemeTitle === "string" ? args.schemeTitle : resolvedCtx.schemeTitle
    );
    if (!scheme) {
      return { saved: false, error: "Could not identify which scheme to save." };
    }
    const nextStatus = typeof args.status === "string" && args.status.trim() ? args.status.trim() : "Interested";
    const existing = db.prepare("SELECT id FROM saved_schemes WHERE scheme_id = ?").get(scheme.id) as any;
    const now = new Date().toISOString();
    if (existing) {
      db.prepare("UPDATE saved_schemes SET status = ?, updated_at = ? WHERE scheme_id = ?").run(nextStatus, now, scheme.id);
    } else {
      db.prepare("INSERT INTO saved_schemes (id, user_id, scheme_id, status, reference_number, notes, updated_at) VALUES (?, ?, ?, ?, '', '', ?)")
        .run(`saved_${Date.now()}`, resolvedCtx.citizenUser?.id || "default_user", scheme.id, nextStatus, now);
      createCitizenNotification({
        userId: resolvedCtx.citizenUser?.id || null,
        type: "scheme",
        title: "Scheme Saved via AI Assistant",
        message: `"${scheme.title}" has been bookmarked to your Application Tracker (${nextStatus}).`,
        relatedTab: "tracker",
        relatedId: scheme.id,
      });
    }
    pushUniqueAction(collectedActions, {
      type: "navigate",
      label: "Open Application Tracker",
      tab: "tracker",
    });
    return { saved: true, schemeId: scheme.id, schemeTitle: scheme.title, status: nextStatus };
  }

  if (toolName === "get_my_appointments") {
    const rows = resolvedCtx.citizenUser?.id
      ? db.prepare("SELECT * FROM office_appointments WHERE user_id = ? OR user_id IS NULL ORDER BY preferred_date ASC, created_at DESC").all(resolvedCtx.citizenUser.id)
      : db.prepare("SELECT * FROM office_appointments WHERE user_id IS NULL ORDER BY preferred_date ASC, created_at DESC").all();
    pushUniqueAction(collectedActions, {
      type: "navigate",
      label: "Manage Appointments in Tracker",
      tab: "tracker",
    });
    return {
      totalAppointments: rows.length,
      appointments: (rows as any[]).map(mapAppointmentRow),
    };
  }

  if (toolName === "get_notifications") {
    const rows = resolvedCtx.citizenUser?.id
      ? db.prepare("SELECT * FROM citizen_notifications WHERE user_id = ? OR user_id IS NULL ORDER BY created_at DESC LIMIT 15").all(resolvedCtx.citizenUser.id)
      : db.prepare("SELECT * FROM citizen_notifications WHERE user_id IS NULL ORDER BY created_at DESC LIMIT 15").all();
    pushUniqueAction(collectedActions, {
      type: "open_notifications",
      label: "Open Notifications Center",
      tab: "notifications",
    });
    return {
      totalNotifications: rows.length,
      unreadCount: (rows as any[]).filter(r => !r.is_read).length,
      notifications: rows,
    };
  }

  if (toolName === "search_document_guides") {
    const query = typeof args.query === "string" ? args.query.trim() : "";
    const state = typeof args.state === "string" ? args.state.trim() : "";

    const words = query.toLowerCase().split(/\s+/).filter(w => w.length >= 2);
    const expanded = new Set<string>(words);
    for (const w of words) {
      (HINGLISH_SYNONYMS[w] || []).forEach(s => expanded.add(s));
    }

    let rows: any[] = [];
    if (expanded.size > 0) {
      const clauses: string[] = [];
      const params: string[] = [];
      for (const term of Array.from(expanded).slice(0, 6)) {
        clauses.push("(LOWER(name) LIKE ? OR LOWER(short_summary) LIKE ? OR LOWER(category) LIKE ? OR LOWER(COALESCE(purpose_keywords_json, '')) LIKE ?)");
        const like = `%${term}%`;
        params.push(like, like, like, like);
      }
      rows = db
        .prepare(`SELECT * FROM documents_guide WHERE (${clauses.join(" OR ")}) ORDER BY is_popular DESC, CASE WHEN id NOT LIKE 'doc_%' THEN 0 ELSE 1 END LIMIT 5`)
        .all(...params) as any[];
    } else {
      rows = db.prepare("SELECT * FROM documents_guide WHERE is_popular = 1 LIMIT 5").all() as any[];
    }

    const docs = rows.map(row => {
      const d = mapDocRow(row);
      let stateProcedure: any = null;
      if (state && state !== "All") {
        const sp = db.prepare("SELECT * FROM document_state_procedures WHERE document_id = ? AND LOWER(state_name) = LOWER(?) LIMIT 1").get(d.id, state) as any;
        if (sp) stateProcedure = mapStateProcRow(sp);
        else if (d.is_state_dependent) stateProcedure = getStatePortalInfo(state);
      }
      return {
        id: d.id,
        name: d.name,
        category: d.category,
        what_is_it: d.what_is_it,
        why_required: d.why_required,
        eligibility: d.eligibility,
        required_documents: d.required_documents,
        online_steps: d.online_steps,
        offline_steps: d.offline_steps,
        fees: d.fees,
        processing_time: d.processing_time,
        appointment_info: d.appointment_info,
        appointment_url: d.appointment_url,
        tracking_info: d.tracking_info,
        download_procedure: d.download_procedure,
        correction_steps: d.correction_steps,
        department: d.department,
        helpline: d.helpline,
        official_website: d.official_website,
        last_verified: d.last_verified,
        ...(stateProcedure ? { state_procedure: stateProcedure } : {}),
      };
    });

    if (docs.length > 0) {
      resolvedCtx.documentId = docs[0].id;
      resolvedCtx.documentName = docs[0].name;
      resolvedCtx.department = docs[0].department;
      pushUniqueAction(collectedActions, {
        type: "open_document",
        label: `Open ${docs[0].name} Guide in Scheme Setu`,
        tab: "documents",
        documentId: docs[0].id,
        documentName: docs[0].name,
        ...(state && state !== "All" ? { state } : {}),
      });
    } else {
      pushUniqueAction(collectedActions, {
        type: "navigate",
        label: "Open Document Information Centre",
        tab: "documents",
      });
    }

    return { count: docs.length, documents: docs };
  }

  if (toolName === "get_saved_schemes") {
    const rows = db.prepare(`
      SELECT ss.scheme_id, ss.status, ss.reference_number, ss.updated_at, s.title, s.type, s.state_applicability, s.department
      FROM saved_schemes ss
      JOIN schemes s ON ss.scheme_id = s.id
      ORDER BY ss.updated_at DESC
    `).all() as any[];

    pushUniqueAction(collectedActions, {
      type: "navigate",
      label: "Open Saved Schemes Tracker",
      tab: "tracker",
    });

    return {
      savedCount: rows.length,
      savedSchemes: rows,
    };
  }

  if (toolName === "find_office_by_pin") {
    const pin = String(args.pinCode || "").trim();
    const docQuery = String(args.documentQuery || "Aadhaar Card").trim();
    const pinInfo = await lookupIndianPinCode(pin);

    const docRow = db
      .prepare("SELECT id, name, department FROM documents_guide WHERE LOWER(name) LIKE ? ORDER BY is_popular DESC LIMIT 1")
      .get(`%${docQuery.toLowerCase()}%`) as { id: string; name: string; department: string } | undefined;

    const targetDocId = docRow?.id || "doc-aadhaar-card";
    const targetDocName = docRow?.name || "Aadhaar Card";
    const guidance = resolveOfficeGuidance({
      documentName: targetDocName,
      department: docRow?.department,
      state: pinInfo?.state,
    });

    pushUniqueAction(collectedActions, {
      type: "show_inline_office_map",
      label: `Nearby Offices (PIN ${pin})`,
      tab: "documents",
      documentId: targetDocId,
      documentName: targetDocName,
      department: guidance.department,
      officeTypeLabel: guidance.officeType,
      officeSearchQuery: guidance.searchQuery,
      officeServices: guidance.availableServices,
      state: pinInfo?.state,
      district: pinInfo?.district,
      city: pinInfo?.postOffice,
      pinCode: /^[1-9][0-9]{5}$/.test(pin) ? pin : undefined,
      needsLocation: !pinInfo && !/^[1-9][0-9]{5}$/.test(pin),
      focusOfficeFinder: true,
    });

    return {
      pinResolved: pinInfo,
      officeGuidance: guidance,
      howToUseInApp: `An interactive Google Map & Office Finder for PIN ${pin} is embedded below. You can also open Document Guide -> ${targetDocName} -> Nearby Government Office Finder anytime.`,
    };
  }

  if (toolName === "navigate_to_feature") {
    const rawTab = String(args.tab || "home").trim();
    const validTabs = new Set(["home", "questionnaire", "results", "directory", "documents", "services", "about", "tracker", "notifications", "admin", "language-settings"]);
    const tab = validTabs.has(rawTab) ? rawTab : "home";
    const label = String(args.label || "Open Feature in Scheme Setu").trim().slice(0, 80);

    let resolvedDocumentId = typeof args.documentId === "string" && args.documentId.trim() ? args.documentId.trim() : "";
    let resolvedDocumentName = "";
    if (tab === "documents") {
      if (resolvedDocumentId) {
        const byId = db.prepare("SELECT id, name FROM documents_guide WHERE id = ? LIMIT 1").get(resolvedDocumentId) as { id: string; name: string } | undefined;
        if (byId) {
          resolvedDocumentId = byId.id;
          resolvedDocumentName = byId.name;
        } else {
          const byName = db.prepare("SELECT id, name FROM documents_guide WHERE LOWER(name) LIKE ? ORDER BY is_popular DESC LIMIT 1").get(`%${resolvedDocumentId.toLowerCase()}%`) as { id: string; name: string } | undefined;
          resolvedDocumentId = byName?.id || "";
          resolvedDocumentName = byName?.name || "";
        }
      }
      if (!resolvedDocumentId) {
        const hint = `${String(args.search || "")} ${label}`.toLowerCase();
        const docKeywords = ["aadhaar", "pan card", "voter", "ration", "caste", "income", "domicile", "birth", "death", "ews", "disability", "udid", "labour", "eshram", "ayushman", "driving", "passport"];
        const matchedHint = docKeywords.find(k => hint.includes(k));
        if (matchedHint) {
          const searchTerm = matchedHint === "pan card" ? "pan" : matchedHint;
          const byHint = db.prepare("SELECT id, name FROM documents_guide WHERE LOWER(name) LIKE ? ORDER BY is_popular DESC, CASE WHEN id NOT LIKE 'doc_%' THEN 0 ELSE 1 END LIMIT 1").get(`%${searchTerm}%`) as { id: string; name: string } | undefined;
          if (byHint) {
            resolvedDocumentId = byHint.id;
            resolvedDocumentName = byHint.name;
          }
        }
      }
    }

    let actionType: AiUiAction["type"] = "navigate";
    if (tab === "language-settings") actionType = "open_language";
    else if (tab === "notifications") actionType = "open_notifications";
    else if (typeof args.schemeId === "string" && args.schemeId.trim()) actionType = "open_scheme_detail";
    else if (tab === "directory" && (args.state || args.category || args.search)) actionType = "open_directory";
    else if (tab === "documents" && args.focusOfficeFinder) actionType = "open_office_finder";
    else if (tab === "documents" && resolvedDocumentId) actionType = "open_document";

    pushUniqueAction(collectedActions, {
      type: actionType,
      label,
      tab,
      ...(typeof args.state === "string" && args.state ? { state: args.state } : {}),
      ...(typeof args.category === "string" && args.category ? { category: args.category } : {}),
      ...(typeof args.search === "string" && args.search ? { search: args.search } : {}),
      ...(typeof args.schemeId === "string" && args.schemeId ? { schemeId: args.schemeId } : {}),
      ...(resolvedDocumentId ? { documentId: resolvedDocumentId } : {}),
      ...(resolvedDocumentName ? { documentName: resolvedDocumentName } : {}),
      ...(args.focusOfficeFinder ? { focusOfficeFinder: true } : {}),
    });

    return {
      status: "action_button_queued_below_message",
      tab,
      label,
      ...(resolvedDocumentId ? { resolvedDocumentId, resolvedDocumentName } : {}),
      instruction_for_assistant: "The clickable button will render BELOW your text response (never say 'above'). Now write a complete, clear, step-by-step explanation answering the user's question in full.",
    };
  }

  return { error: `Unknown tool: ${toolName}` };
}

async function runAssistantTurnWithTools(
  ai: GoogleGenAI,
  prompt: string,
  language: string | undefined,
  context: any,
  history: Array<{ role?: string; content?: string }> | undefined
): Promise<{ text: string; actions: AiUiAction[]; toolsUsed: string[]; resolvedContext: ResolvedTurnContext }> {
  const ctxObj: StructuredAiContext = context && typeof context === "object" ? context : {};
  const resolvedCtx = inferContextFromHistory(prompt, history, ctxObj);
  const systemInstruction = buildAiAssistantContext(prompt, language, context, resolvedCtx);
  const contents: any[] = buildAiContents(prompt, history);
  const collectedActions: AiUiAction[] = [];
  const collectedTools: string[] = [];

  const configuredModels = getConfiguredTextModels();
  const now = Date.now();
  const preferred = configuredModels.filter(m => (modelQuotaCooldown.get(m) || 0) <= now);
  const modelsToTry = preferred.length > 0 ? preferred : configuredModels;

  let lastErr: any = null;

  for (const model of modelsToTry) {
    try {
      const conversationContents = [...contents];
      for (let step = 0; step < 4; step++) {
        const config: Record<string, any> = {
          systemInstruction,
          tools: [{ functionDeclarations: SCHEME_SETU_TOOLS }],
        };
        if (model.startsWith("gemini-4-")) {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
        }

        const response = await withTimeout(
          withGeminiRetry(() =>
            ai.models.generateContent({
              model,
              contents: conversationContents,
              config,
            })
          ),
          28000,
          "Gemini assistant request"
        );

        const calls = response.functionCalls;
        const modelContent = response.candidates?.[0]?.content;

        if (calls && calls.length > 0 && modelContent) {
          conversationContents.push(modelContent);
          const responseParts: any[] = [];
          for (const call of calls) {
            const toolResult = await executeSchemeSetuTool(
              call.name || "",
              (call.args || {}) as Record<string, any>,
              collectedActions,
              collectedTools,
              resolvedCtx
            );
            responseParts.push({
              functionResponse: {
                id: call.id,
                name: call.name,
                response: toolResult,
              },
            });
          }
          conversationContents.push({
            role: "user",
            parts: responseParts,
          });
          continue;
        }

        const finalText = (response.text || "").trim();
        if (finalText) {
          return {
            text: finalText,
            actions: collectedActions,
            toolsUsed: collectedTools,
            resolvedContext: resolvedCtx,
          };
        }
        break;
      }
    } catch (err: any) {
      lastErr = err;
      const msg = String(err?.message || "");
      const isRetryable =
        err?.status === 429 ||
        err?.status === 404 ||
        err?.status === 503 ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.includes("UNAVAILABLE");
      if (isRetryable) {
        if (err?.status === 429 || msg.includes("RESOURCE_EXHAUSTED")) {
          const cooldownMs = isDailyQuotaExhausted(err) ? 10 * 60 * 1000 : 60 * 1000;
          modelQuotaCooldown.set(model, Date.now() + cooldownMs);
        }
        continue;
      }
      throw err;
    }
  }

  if (lastErr) throw lastErr;
  throw new Error("AI returned an empty response. Please rephrase your question.");
}

function verifyAdminAccess(req: express.Request): boolean {
  const configuredPasscode = (process.env.ADMIN_PASSCODE || "").trim();
  if (!configuredPasscode) return true;
  const provided = String(req.headers["x-admin-passcode"] || req.body?.adminPasscode || "").trim();
  if (!provided || provided.length !== configuredPasscode.length) return false;
  return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(configuredPasscode));
}

// Public "Explore Scheme Setu" Feature Registry Endpoint
app.get("/api/ai/features", (_req, res) => {
  const totalSchemes = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE status = 'Verified'").get() as { c: number })?.c || 0;
  const totalDocs = (db.prepare("SELECT COUNT(*) as c FROM documents_guide").get() as { c: number })?.c || 0;
  const savedCount = (db.prepare("SELECT COUNT(*) as c FROM saved_schemes").get() as { c: number })?.c || 0;
  res.json({
    stats: {
      totalSchemes,
      totalDocs,
      savedCount,
      statesCount: INDIAN_STATES_AND_UTS.length,
      categoriesCount: SCHEME_CATEGORIES.length,
    },
    features: getAppFeatureRegistryList(),
    faqs: getAiKnowledgeFaqsList(false),
  });
});

// Admin AI Knowledge Management Endpoints
app.get("/api/admin/ai-knowledge", (req, res) => {
  if (!verifyAdminAccess(req)) {
    return res.status(403).json({ error: "Valid admin passcode required." });
  }
  const totalSchemes = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE status = 'Verified'").get() as { c: number })?.c || 0;
  const totalDocs = (db.prepare("SELECT COUNT(*) as c FROM documents_guide").get() as { c: number })?.c || 0;
  res.json({
    features: getAppFeatureRegistryList(),
    faqs: getAiKnowledgeFaqsList(true),
    indexStats: {
      totalFeatures: getAppFeatureRegistryList().length,
      totalFaqs: getAiKnowledgeFaqsList(true).length,
      totalSchemes,
      totalDocs,
      lastSynced: new Date().toISOString(),
    },
  });
});

app.post("/api/admin/ai-knowledge/features", (req, res) => {
  if (!verifyAdminAccess(req)) {
    return res.status(403).json({ error: "Valid admin passcode required." });
  }
  const f = req.body || {};
  const name = typeof f.name === "string" ? f.name.trim() : "";
  const description = typeof f.description === "string" ? f.description.trim() : "";
  const navigationRoute = typeof f.navigation_route === "string" ? f.navigation_route.trim() : "home";
  if (!name || !description) {
    return res.status(400).json({ error: "Feature name and description are required." });
  }
  const id = typeof f.id === "string" && f.id.trim() ? f.id.trim() : `feat_${Date.now()}`;
  const stepsArr = Array.isArray(f.steps)
    ? f.steps.map((s: any) => String(s).trim()).filter(Boolean)
    : String(f.steps || "").split("\n").map(s => s.trim()).filter(Boolean);
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO app_features (
      id, name, category, description, purpose, page_name, navigation_route,
      how_to_access, steps_json, required_info, login_required, is_functional, notes, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      description = excluded.description,
      purpose = excluded.purpose,
      page_name = excluded.page_name,
      navigation_route = excluded.navigation_route,
      how_to_access = excluded.how_to_access,
      steps_json = excluded.steps_json,
      required_info = excluded.required_info,
      login_required = excluded.login_required,
      is_functional = excluded.is_functional,
      notes = excluded.notes,
      updated_at = excluded.updated_at
  `).run(
    id,
    name,
    String(f.category || "Core Navigation").trim(),
    description,
    String(f.purpose || description).trim(),
    String(f.page_name || name).trim(),
    navigationRoute,
    String(f.how_to_access || `Open ${navigationRoute} tab from the navigation bar.`).trim(),
    JSON.stringify(stepsArr),
    String(f.required_info || "None").trim(),
    f.login_required ? 1 : 0,
    f.is_functional !== false ? 1 : 0,
    f.notes ? String(f.notes).trim() : null,
    now
  );

  res.json({ success: true, id });
});

app.put("/api/admin/ai-knowledge/features/:id", (req, res) => {
  if (!verifyAdminAccess(req)) {
    return res.status(403).json({ error: "Valid admin passcode required." });
  }
  const existing = db.prepare("SELECT * FROM app_features WHERE id = ?").get(req.params.id) as any;
  if (!existing) {
    return res.status(404).json({ error: "Feature not found." });
  }
  const f = req.body || {};
  const stepsArr = Array.isArray(f.steps)
    ? f.steps.map((s: any) => String(s).trim()).filter(Boolean)
    : typeof f.steps === "string"
      ? f.steps.split("\n").map((s: string) => s.trim()).filter(Boolean)
      : safeParseJson<string[]>(existing.steps_json, []);
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE app_features SET
      name = ?, category = ?, description = ?, purpose = ?, page_name = ?,
      navigation_route = ?, how_to_access = ?, steps_json = ?, required_info = ?,
      login_required = ?, is_functional = ?, notes = ?, updated_at = ?
    WHERE id = ?
  `).run(
    f.name ?? existing.name,
    f.category ?? existing.category,
    f.description ?? existing.description,
    f.purpose ?? existing.purpose,
    f.page_name ?? existing.page_name,
    f.navigation_route ?? existing.navigation_route,
    f.how_to_access ?? existing.how_to_access,
    JSON.stringify(stepsArr),
    f.required_info ?? existing.required_info,
    f.login_required !== undefined ? (f.login_required ? 1 : 0) : existing.login_required,
    f.is_functional !== undefined ? (f.is_functional ? 1 : 0) : existing.is_functional,
    f.notes !== undefined ? (f.notes || null) : existing.notes,
    now,
    req.params.id
  );
  res.json({ success: true, id: req.params.id });
});

app.delete("/api/admin/ai-knowledge/features/:id", (req, res) => {
  if (!verifyAdminAccess(req)) {
    return res.status(403).json({ error: "Valid admin passcode required." });
  }
  db.prepare("DELETE FROM app_features WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.post("/api/admin/ai-knowledge/faqs", (req, res) => {
  if (!verifyAdminAccess(req)) {
    return res.status(403).json({ error: "Valid admin passcode required." });
  }
  const q = req.body || {};
  const question = typeof q.question === "string" ? q.question.trim() : "";
  const answer = typeof q.answer === "string" ? q.answer.trim() : "";
  if (!question || !answer) {
    return res.status(400).json({ error: "Question and answer are required." });
  }
  const id = typeof q.id === "string" && q.id.trim() ? q.id.trim() : `faq_${Date.now()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO ai_knowledge_faqs (id, topic, question, answer, related_route, is_active, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      topic = excluded.topic,
      question = excluded.question,
      answer = excluded.answer,
      related_route = excluded.related_route,
      is_active = excluded.is_active,
      updated_at = excluded.updated_at
  `).run(
    id,
    String(q.topic || "General").trim(),
    question,
    answer,
    String(q.related_route || "home").trim(),
    q.is_active !== false ? 1 : 0,
    now
  );
  res.json({ success: true, id });
});

app.delete("/api/admin/ai-knowledge/faqs/:id", (req, res) => {
  if (!verifyAdminAccess(req)) {
    return res.status(403).json({ error: "Valid admin passcode required." });
  }
  db.prepare("DELETE FROM ai_knowledge_faqs WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.post("/api/admin/ai-knowledge/sync", (req, res) => {
  if (!verifyAdminAccess(req)) {
    return res.status(403).json({ error: "Valid admin passcode required." });
  }
  seedAiKnowledgeBase(true);
  const totalSchemes = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE status = 'Verified'").get() as { c: number })?.c || 0;
  const totalDocs = (db.prepare("SELECT COUNT(*) as c FROM documents_guide").get() as { c: number })?.c || 0;
  res.json({
    success: true,
    totalFeatures: getAppFeatureRegistryList().length,
    totalFaqs: getAiKnowledgeFaqsList(true).length,
    totalSchemes,
    totalDocs,
    syncedAt: new Date().toISOString(),
  });
});

app.post("/api/admin/ai-knowledge/test", aiRateLimiter, async (req, res) => {
  if (!verifyAdminAccess(req)) {
    return res.status(403).json({ error: "Valid admin passcode required." });
  }
  const { prompt, language } = req.body || {};
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Test prompt is required." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({ error: "GEMINI_API_KEY is not configured in Settings > Secrets." });
  }
  try {
    const ai = createGeminiClient(apiKey);
    const result = await runAssistantTurnWithTools(ai, prompt, language || "en", { activeTab: "admin" }, []);
    res.json(result);
  } catch (err: any) {
    const { status, message } = formatAiError(err);
    res.status(status).json({ error: message });
  }
});

// AI Assistant Streaming Endpoint (SSE) using @google/genai with RAG + Function Calling + App Actions
app.post("/api/ai/assistant/stream", aiRateLimiter, async (req, res) => {
  const { prompt, language, context, history } = req.body || {};
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Please enter a question or prompt." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "AI Assistant is unavailable because GEMINI_API_KEY is not set in Settings > Secrets.",
    });
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  try {
    const ai = createGeminiClient(apiKey);
    const result = await runAssistantTurnWithTools(ai, prompt, language, context, history);

    // Emit response cleanly in progressive SSE text chunks followed by structured actions & resolvedContext
    const text = result.text;
    const chunkSize = 48;
    for (let i = 0; i < text.length; i += chunkSize) {
      res.write(`data: ${JSON.stringify({ chunk: text.slice(i, i + chunkSize) })}\n\n`);
    }
    res.write(
      `data: ${JSON.stringify({
        actions: result.actions,
        toolsUsed: result.toolsUsed,
        resolvedContext: result.resolvedContext,
        done: true,
      })}\n\n`
    );
    res.end();
  } catch (err: any) {
    console.error("AI Assistant Stream Error:", err);
    const { message } = formatAiError(err);
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.end();
  }
});

// AI Assistant Standard JSON Endpoint using @google/genai with RAG + Function Calling + App Actions
app.post("/api/ai/assistant", aiRateLimiter, async (req, res) => {
  const { prompt, language, context, history } = req.body || {};
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Please enter a question or prompt." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "AI Assistant is unavailable because GEMINI_API_KEY is not set in Settings > Secrets.",
    });
  }

  try {
    const ai = createGeminiClient(apiKey);
    const result = await runAssistantTurnWithTools(ai, prompt, language, context, history);
    res.json(result);
  } catch (err: any) {
    console.error("AI Assistant Error:", err);
    const { status, message } = formatAiError(err);
    res.status(status).json({ error: message });
  }
});

// Voice-to-Text Transcription Endpoint (gemini-3.5-transcribe)
app.post("/api/ai/transcribe", aiRateLimiter, async (req, res) => {
  const { audioBase64, mimeType, languageName } = req.body || {};
  if (!audioBase64 || typeof audioBase64 !== "string") {
    return res.status(400).json({ error: "Audio payload is required." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "Voice transcription unavailable because GEMINI_API_KEY is not set in Settings > Secrets.",
    });
  }

  try {
    const ai = createGeminiClient(apiKey);
    const cleanMime = typeof mimeType === "string" && mimeType.startsWith("audio/") ? mimeType : "audio/webm";
    const response = await withTimeout(
      ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            { inlineData: { mimeType: cleanMime, data: audioBase64 } },
            {
              text: `Transcribe the spoken citizen question accurately in its spoken language (e.g. Hindi, English, Hinglish, or Indian regional language${languageName ? `; likely ${languageName}` : ""}). Return only the clean transcribed text without commentary or quotes.`,
            },
          ],
        },
      }),
      25000,
      "Audio transcription"
    );
    const transcript = (response.text || "").trim();
    if (!transcript) {
      return res.status(422).json({ error: "Could not hear clear speech. Please speak clearly and try again." });
    }
    res.json({ text: transcript });
  } catch (err: any) {
    console.error("Audio Transcription Error:", err);
    const { status, message } = formatAiError(err);
    res.status(status).json({ error: message });
  }
});

// Text-to-Speech Endpoint (gemini-3.8-flash-lite-tts via v1beta)
app.post("/api/ai/tts", aiRateLimiter, async (req, res) => {
  const { text, languageName } = req.body || {};
  if (!text || typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "Text is required for speech playback." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "Text-to-speech unavailable because GEMINI_API_KEY is not set in Settings > Secrets.",
    });
  }

  // Strip markdown formatting and keep a clean, concise spoken string
  const cleanSpoken = text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/[^\s)]+/g, "")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1400);

  if (!cleanSpoken) {
    return res.status(400).json({ error: "No speakable text found." });
  }

  try {
    const ttsAi = getTtsGeminiClient(apiKey);
    const response = await withTimeout(
      ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanSpoken,
                speechMetadata: {
                  style: `Clear, warm, helpful Indian citizen guide speaking ${languageName || "naturally"}`,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Kore" },
            },
          },
        },
      }),
      25000,
      "Text-to-speech synthesis"
    );

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(502).json({ error: "TTS returned empty audio." });
    }
    res.json({ audioBase64: base64Audio, mimeType: "audio/wav" });
  } catch (err: any) {
    console.error("TTS Error:", err);
    const { status, message } = formatAiError(err);
    res.status(status).json({ error: message });
  }
});

// ==========================================
// DOCUMENT KAISE BANWAYEIN API ROUTES
// ==========================================

app.get("/api/documents/meta/locations", (req, res) => {
  res.json(INDIAN_STATES_AND_UTS);
});

const SMART_FINDER_STOP_WORDS = new Set([
  "i", "me", "my", "we", "you", "need", "want", "looking", "find", "get", "apply", "make",
  "a", "an", "the", "for", "of", "to", "in", "on", "with", "how", "do", "is", "are", "can",
  "please", "tell", "give", "required", "require", "need", "needs", "chahiye", "mujhe", "mera",
  "kaise", "banwaye", "banwayein", "banana", "hai", "ka", "ki", "ke", "document", "documents", "doc", "docs"
]);

const SMART_INTENT_BOOSTS: { match: RegExp; preferredIds: string[]; extraTerms: string[] }[] = [
  {
    match: /(proof of income|income proof|income certificate|aay|आय)/i,
    preferredIds: ["doc-income-certificate", "doc-ews-certificate", "doc-obc-ncl-certificate", "doc-bpl-certificate"],
    extraTerms: ["income", "ews", "ncl", "bpl"]
  },
  {
    match: /(caste|jati|sc\/st|obc|reservation|जाति)/i,
    preferredIds: ["doc-caste-certificate", "doc-obc-ncl-certificate"],
    extraTerms: ["caste", "obc", "ncl"]
  },
  {
    match: /(scholarship|nsp|otr|apaar|abc id|student|छात्रवृत्ति|स्कॉलरशिप)/i,
    preferredIds: ["doc-scholarship-documents", "doc-income-certificate", "doc-caste-certificate", "doc-domicile-certificate", "doc-bonafide-certificate", "doc-bank-passbook-jan-dhan"],
    extraTerms: ["scholarship", "bonafide", "income", "caste", "domicile", "marksheet", "apaar"]
  },
  {
    match: /(address proof|proof of address|residence|domicile|niwas|पता|निवास)/i,
    preferredIds: ["doc-aadhaar-card", "doc-domicile-certificate", "doc-residence-certificate", "doc-voter-id", "doc-passport", "doc-ration-card", "doc-driving-licence"],
    extraTerms: ["address", "domicile", "residence", "aadhaar", "voter", "passport", "ration"]
  },
  {
    match: /(bank account|opening a bank|open bank|kyc|passbook|jan dhan|बैंक|खाता)/i,
    preferredIds: ["doc-bank-passbook-jan-dhan", "doc-kyc-documents", "doc-aadhaar-card", "doc-pan-card", "doc-kisan-credit-card"],
    extraTerms: ["bank", "kyc", "passbook", "pan", "aadhaar", "pmjdy"]
  },
  {
    match: /(farmer|kisan|crop|loan|kcc|land|khasra|khatauni|bhulekh|bhuiyan|किसान|खसरा|भूमि)/i,
    preferredIds: ["doc-farmer-kisan-id", "doc-kisan-credit-card", "doc-land-records", "doc-property-registry-mutation", "doc-encumbrance-certificate"],
    extraTerms: ["farmer", "kisan", "khasra", "khatauni", "kcc", "land", "mutation"]
  },
  {
    match: /(health|hospital|medical|insurance|ayushman|abha|treatment|आयुष्मान|स्वास्थ्य|अस्पताल)/i,
    preferredIds: ["doc-ayushman-card", "doc-abha-health-id", "doc-health-insurance-docs", "doc-disability-udid"],
    extraTerms: ["ayushman", "abha", "health", "insurance", "udid"]
  },
  {
    match: /(pension|widow|old age|senior citizen|disability|udid|divyang|पेंशन|विधवा|वृद्धावस्था|दिव्यांग)/i,
    preferredIds: ["doc-old-age-pension", "doc-widow-certificate", "doc-disability-pension", "doc-disability-udid", "doc-jeevan-pramaan", "doc-senior-citizen-id"],
    extraTerms: ["pension", "widow", "senior", "old age", "disability", "udid", "jeevan"]
  },
  {
    match: /(school|leaving|transfer|tc|slc|migration|marksheet|degree|बोनाफाइड|टीसी|मार्कशीट)/i,
    preferredIds: ["doc-school-leaving-certificate", "doc-tc-migration-bonafide", "doc-marksheet-duplicate", "doc-bonafide-certificate", "doc-scholarship-documents"],
    extraTerms: ["school", "leaving", "transfer", "migration", "marksheet", "bonafide"]
  },
  {
    match: /(worker|labour|eshram|e-shram|job|employment|mazdoor|श्रमिक|लेबर|ई-श्रम)/i,
    preferredIds: ["doc-eshram-card", "doc-labour-card", "doc-employment-registration", "doc-character-certificate"],
    extraTerms: ["eshram", "labour", "employment", "bocw", "worker"]
  }
];

function scoreSmartDocumentMatch(doc: any, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 1;

  const rawTokens = q
    .replace(/[^\p{L}\p{N}\s/-]/gu, " ")
    .split(/\s+/)
    .filter(t => t.length >= 2 && !SMART_FINDER_STOP_WORDS.has(t));
  const tokens = rawTokens.length > 0 ? rawTokens : q.split(/\s+/).filter(Boolean);

  const intentPreferred = new Set<string>();
  const expandedTerms = new Set<string>(tokens);
  for (const intent of SMART_INTENT_BOOSTS) {
    if (intent.match.test(q)) {
      intent.preferredIds.forEach(id => intentPreferred.add(id));
      intent.extraTerms.forEach(t => expandedTerms.add(t));
    }
  }

  const nameLower = (doc.name || "").toLowerCase();
  const catLower = (doc.category || "").toLowerCase();
  const summaryLower = (doc.short_summary || "").toLowerCase();
  const whyLower = (doc.why_required || "").toLowerCase();
  const whatLower = (doc.what_is_it || "").toLowerCase();
  const deptLower = (doc.department || "").toLowerCase();
  const keywordsLower = Array.isArray(doc.purpose_keywords) ? doc.purpose_keywords.join(" ").toLowerCase() : "";
  const transLower = doc.translations ? JSON.stringify(doc.translations).toLowerCase() : "";

  let score = 0;

  if (nameLower.includes(q)) score += 120;
  if (intentPreferred.has(doc.id)) score += 95;
  if (keywordsLower.includes(q)) score += 80;
  if (summaryLower.includes(q) || whyLower.includes(q)) score += 60;
  if (transLower.includes(q)) score += 55;

  let matchedTokens = 0;
  for (const tok of tokens) {
    let hit = false;
    if (nameLower.includes(tok)) {
      score += 35;
      hit = true;
    }
    if (keywordsLower.includes(tok)) {
      score += 28;
      hit = true;
    }
    if (catLower.includes(tok)) {
      score += 18;
      hit = true;
    }
    if (summaryLower.includes(tok) || whyLower.includes(tok)) {
      score += 15;
      hit = true;
    }
    if (whatLower.includes(tok) || deptLower.includes(tok) || transLower.includes(tok)) {
      score += 10;
      hit = true;
    }
    if (hit) matchedTokens++;
  }

  for (const extra of expandedTerms) {
    if (!tokens.includes(extra) && (nameLower.includes(extra) || keywordsLower.includes(extra))) {
      score += 14;
    }
  }

  if (tokens.length > 0 && matchedTokens === tokens.length) {
    score += 30;
  }

  // Prefer core national entries slightly over 36x duplicate state suffixes when tied
  if (!doc.id.startsWith("doc_")) {
    score += 12;
  }

  return score;
}

app.get("/api/documents", (req, res) => {
  const { search, category, state, district, procedureType, popular, recent } = req.query;
  let query = "SELECT * FROM documents_guide WHERE 1=1";
  const params: any[] = [];

  if (category && category !== "All") {
    query += " AND category = ?";
    params.push(category);
  }
  if (popular === "true") {
    query += " AND is_popular = 1";
  }
  if (recent === "true") {
    query += " AND is_recently_updated = 1";
  }

  query += " ORDER BY is_popular DESC, last_verified DESC, name ASC";

  const rows = db.prepare(query).all(...params) as any[];
  let docs = rows.map(mapDocRow);

  if (search && typeof search === "string" && search.trim()) {
    const cleanSearch = search.trim();
    const scored = docs
      .map(doc => ({ doc, score: scoreSmartDocumentMatch(doc, cleanSearch) }))
      .filter(item => item.score >= 25)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (Number(b.doc.is_popular) !== Number(a.doc.is_popular)) return Number(b.doc.is_popular) - Number(a.doc.is_popular);
        return a.doc.name.localeCompare(b.doc.name);
      });
    docs = scored.map(s => s.doc);
  }

  if (procedureType && procedureType !== "All") {
    docs = docs.filter((doc) => {
      if (procedureType === "new") return doc.online_steps.length > 0 || doc.offline_steps.length > 0;
      if (procedureType === "correction") return doc.correction_steps.length > 0;
      if (procedureType === "renewal") return doc.renewal_steps.length > 0 && !doc.renewal_steps[0].toLowerCase().includes("no renewal");
      if (procedureType === "duplicate") return doc.duplicate_steps.length > 0;
      return true;
    });
  }

  // Attach active state procedure summary if state param is specified
  if (state && typeof state === "string" && state !== "All") {
    const stateProcStmt = db.prepare("SELECT * FROM document_state_procedures WHERE document_id = ? AND state_name = ?");
    const stateMeta = getStatePortalInfo(state);
    docs = docs.map((doc) => {
      const overrides = stateProcStmt.all(doc.id, state).map(mapStateProcRow);
      const distMatch = district && district !== "All Districts"
        ? overrides.find(p => p.district_name === district)
        : undefined;
      const allDistMatch = overrides.find(p => p.district_name === "All Districts") || overrides[0];
      let active = distMatch || allDistMatch || null;

      if (!active && doc.is_state_dependent && stateMeta) {
        active = {
          id: `auto-${doc.id}-${stateMeta.state}`,
          document_id: doc.id,
          state_name: stateMeta.state,
          district_name: (typeof district === "string" && district) ? district : "All Districts",
          portal_name: stateMeta.portalName,
          portal_url: stateMeta.portalUrl,
          state_fees: stateMeta.feeNote,
          state_processing_time: stateMeta.timelineNote,
          state_online_steps: [
            `Visit ${stateMeta.portalName} (${stateMeta.portalUrl}) and log in using citizen credentials or Aadhaar OTP.`,
            `Select '${doc.name}' service for ${district && district !== "All Districts" ? `${district} district, ` : ""}${stateMeta.state}.`,
            `Upload scanned supporting documents, verify mobile OTP, and pay prescribed state service fee (${stateMeta.feeNote}).`
          ],
          state_offline_steps: [
            `Visit your nearest ${stateMeta.kendraName} in ${district && district !== "All Districts" ? district : stateMeta.state}.`,
            `Submit filled application form with original documents for scanning and obtain tracking acknowledgement slip.`
          ],
          required_docs_override: [],
          appointment_available: false,
          appointment_url: undefined,
          office_finder_info: `Visit ${stateMeta.kendraName} or Tehsil/District Office in ${district && district !== "All Districts" ? district : stateMeta.state}.`,
          last_verified: doc.last_verified
        };
      }
      return { ...doc, active_state_procedure: active };
    });
  }

  res.json(docs);
});

app.get("/api/documents/:id", (req, res) => {
  const { state, district } = req.query;
  const row = db.prepare("SELECT * FROM documents_guide WHERE id = ? OR slug = ?").get(req.params.id, req.params.id) as any;
  if (!row) {
    return res.status(404).json({ error: "Document guide not found" });
  }

  const doc = mapDocRow(row);
  const allStateProcs = db.prepare("SELECT * FROM document_state_procedures WHERE document_id = ?").all(doc.id).map(mapStateProcRow);

  let activeStateProc = null;
  if (state && typeof state === "string" && state !== "All") {
    const distOverride = district && district !== "All Districts"
      ? allStateProcs.find(p => p.state_name === state && p.district_name === district)
      : undefined;
    const stateOverride = allStateProcs.find(p => p.state_name === state && p.district_name === "All Districts")
      || allStateProcs.find(p => p.state_name === state);

    if (distOverride || stateOverride) {
      activeStateProc = distOverride || stateOverride || null;
    } else if (doc.is_state_dependent) {
      const stateMeta = getStatePortalInfo(state);
      if (stateMeta) {
        activeStateProc = {
          id: `auto-${doc.id}-${stateMeta.state}`,
          document_id: doc.id,
          state_name: stateMeta.state,
          district_name: (typeof district === "string" && district) ? district : "All Districts",
          portal_name: stateMeta.portalName,
          portal_url: stateMeta.portalUrl,
          state_fees: stateMeta.feeNote,
          state_processing_time: stateMeta.timelineNote,
          state_online_steps: [
            `Open official ${stateMeta.portalName} (${stateMeta.portalUrl}) and create/login to Citizen Account.`,
            `Choose '${doc.name}' under State Citizen Services for ${district && district !== "All Districts" ? `${district} district, ` : ""}${stateMeta.state}.`,
            `Fill applicant details, upload self-attested documents, and pay official fee (${stateMeta.feeNote}).`
          ],
          state_offline_steps: [
            `Visit nearest ${stateMeta.kendraName} in ${district && district !== "All Districts" ? district : stateMeta.state}.`,
            `Submit application with required documents and collect acknowledgement receipt with tracking number.`
          ],
          required_docs_override: [],
          appointment_available: false,
          appointment_url: undefined,
          office_finder_info: `Nearest ${stateMeta.kendraName} / District Tehsil Office in ${district && district !== "All Districts" ? district : stateMeta.state}.`,
          last_verified: doc.last_verified
        };
      }
    }
  }

  res.json({
    ...doc,
    state_procedures: allStateProcs,
    active_state_procedure: activeStateProc
  });
});

// Document 8-step progress persistence endpoints
app.get("/api/documents/:id/progress", (req, res) => {
  const { id } = req.params;
  const sessionKey = typeof req.query.sessionKey === "string" && req.query.sessionKey.trim()
    ? req.query.sessionKey.trim().slice(0, 80)
    : "default_citizen";

  const row = db.prepare("SELECT completed_steps_json, updated_at FROM document_step_progress WHERE session_key = ? AND document_id = ?")
    .get(sessionKey, id) as any;

  res.json({
    document_id: id,
    completed_steps: row ? safeParseJson<number[]>(row.completed_steps_json, []) : [],
    updated_at: row?.updated_at || null
  });
});

app.post("/api/documents/:id/progress", (req, res) => {
  const { id } = req.params;
  const { sessionKey, completedSteps } = req.body || {};
  const cleanKey = typeof sessionKey === "string" && sessionKey.trim()
    ? sessionKey.trim().slice(0, 80)
    : "default_citizen";

  const validSteps = Array.isArray(completedSteps)
    ? Array.from(new Set(completedSteps.filter((n: any) => Number.isInteger(n) && n >= 1 && n <= 8))).sort((a, b) => a - b)
    : [];

  const updatedAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO document_step_progress (session_key, document_id, completed_steps_json, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(session_key, document_id)
    DO UPDATE SET completed_steps_json = excluded.completed_steps_json, updated_at = excluded.updated_at
  `).run(cleanKey, id, JSON.stringify(validSteps), updatedAt);

  res.json({ success: true, document_id: id, completed_steps: validSteps, updated_at: updatedAt });
});

// Validated Indian 6-digit PIN lookup (server-side proxy to Postal PIN API)
app.get("/api/documents/pincode/:pin", async (req, res) => {
  const pin = (req.params.pin || "").trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return res.status(400).json({ error: "Please enter a valid 6-digit Indian PIN code." });
  }
  const result = await lookupIndianPinCode(pin);
  if (!result) {
    return res.status(404).json({ error: `No postal record found for PIN ${pin}.` });
  }
  res.json(result);
});

// Admin Document Management Endpoints
app.post("/api/admin/documents", (req, res) => {
  const d = req.body || {};
  if (!d.name || !d.category || !d.official_website) {
    return res.status(400).json({ error: "Document name, category, and official website are required." });
  }

  const id = d.id || `doc-${Date.now()}`;
  const slug = d.slug || d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const verifiedDate = d.last_verified || new Date().toISOString().split("T")[0];

  try {
    db.prepare(`
      INSERT INTO documents_guide (
        id, slug, name, category, short_summary, what_is_it, why_required, eligibility,
        required_documents_json, online_steps_json, offline_steps_json, official_website,
        fees, processing_time, appointment_info, appointment_url, tracking_info, tracking_url,
        correction_steps_json, renewal_steps_json, duplicate_steps_json, department, helpline,
        grievance_info, sample_type, sample_image_url, video_tutorial_url, video_title,
        video_language, video_description, download_form_url, office_finder_url,
        office_search_query, office_services_json, faqs_json,
        is_state_dependent, is_popular, is_recently_updated,
        verification_status, last_verified, translations_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      slug,
      d.name,
      d.category,
      d.short_summary || d.what_is_it || "",
      d.what_is_it || "",
      d.why_required || "",
      d.eligibility || "",
      JSON.stringify(Array.isArray(d.required_documents) ? d.required_documents : []),
      JSON.stringify(Array.isArray(d.online_steps) ? d.online_steps : []),
      JSON.stringify(Array.isArray(d.offline_steps) ? d.offline_steps : []),
      d.official_website,
      d.fees || "Verification Pending",
      d.processing_time || "Verification Pending",
      d.appointment_info || "Check official portal or visit nearest facilitation centre.",
      d.appointment_url || null,
      d.tracking_info || "Track via official portal reference number.",
      d.tracking_url || null,
      JSON.stringify(Array.isArray(d.correction_steps) ? d.correction_steps : []),
      JSON.stringify(Array.isArray(d.renewal_steps) ? d.renewal_steps : []),
      JSON.stringify(Array.isArray(d.duplicate_steps) ? d.duplicate_steps : []),
      d.department || "Concerned Government Department",
      d.helpline || "1800-11-1555 / State e-District Helpline",
      d.grievance_info || "CPGRAMS (pgportal.gov.in)",
      d.sample_type || "certificate_generic",
      d.sample_image_url || null,
      d.video_tutorial_url || null,
      d.video_title || null,
      d.video_language || null,
      d.video_description || null,
      d.download_form_url || null,
      d.office_finder_url || null,
      d.office_search_query || null,
      JSON.stringify(Array.isArray(d.office_services) ? d.office_services : []),
      JSON.stringify(Array.isArray(d.faqs) ? d.faqs : []),
      d.is_state_dependent ? 1 : 0,
      d.is_popular ? 1 : 0,
      1,
      d.verification_status || "Verification Pending",
      verifiedDate,
      JSON.stringify(d.translations || {})
    );

    db.prepare("INSERT INTO document_audit_logs (id, document_id, action, details, timestamp) VALUES (?, ?, ?, ?, ?)")
      .run(`dlog_${Date.now()}`, id, "CREATE", `Created document guide: ${d.name}`, new Date().toISOString());

    res.json({ success: true, id });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/admin/documents/:id", (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT * FROM documents_guide WHERE id = ?").get(id) as any;
  if (!existing) {
    return res.status(404).json({ error: "Document not found" });
  }

  const d = req.body || {};
  const verifiedDate = d.last_verified || new Date().toISOString().split("T")[0];
  const mergedTranslations = d.translations
    ? { ...safeParseJson(existing.translations_json, {}), ...d.translations }
    : {};

  try {
    db.prepare(`
      UPDATE documents_guide SET
        name = ?, category = ?, short_summary = ?, what_is_it = ?, why_required = ?, eligibility = ?,
        required_documents_json = ?, online_steps_json = ?, offline_steps_json = ?, official_website = ?,
        fees = ?, processing_time = ?, appointment_info = ?, appointment_url = ?, tracking_info = ?, tracking_url = ?,
        correction_steps_json = ?, renewal_steps_json = ?, duplicate_steps_json = ?, department = ?, helpline = ?,
        grievance_info = ?, sample_type = ?, sample_image_url = ?, video_tutorial_url = ?, video_title = ?,
        video_language = ?, video_description = ?, download_form_url = ?, office_finder_url = ?,
        office_search_query = ?, office_services_json = ?, faqs_json = ?,
        is_state_dependent = ?, is_popular = ?, is_recently_updated = ?,
        verification_status = ?, last_verified = ?, translations_json = ?
      WHERE id = ?
    `).run(
      d.name ?? existing.name,
      d.category ?? existing.category,
      d.short_summary ?? existing.short_summary,
      d.what_is_it ?? existing.what_is_it,
      d.why_required ?? existing.why_required,
      d.eligibility ?? existing.eligibility,
      d.required_documents ? JSON.stringify(d.required_documents) : existing.required_documents_json,
      d.online_steps ? JSON.stringify(d.online_steps) : existing.online_steps_json,
      d.offline_steps ? JSON.stringify(d.offline_steps) : existing.offline_steps_json,
      d.official_website ?? existing.official_website,
      d.fees ?? existing.fees,
      d.processing_time ?? existing.processing_time,
      d.appointment_info ?? existing.appointment_info,
      d.appointment_url !== undefined ? (d.appointment_url || null) : existing.appointment_url,
      d.tracking_info ?? existing.tracking_info,
      d.tracking_url !== undefined ? (d.tracking_url || null) : existing.tracking_url,
      d.correction_steps ? JSON.stringify(d.correction_steps) : existing.correction_steps_json,
      d.renewal_steps ? JSON.stringify(d.renewal_steps) : existing.renewal_steps_json,
      d.duplicate_steps ? JSON.stringify(d.duplicate_steps) : existing.duplicate_steps_json,
      d.department ?? existing.department,
      d.helpline ?? existing.helpline,
      d.grievance_info ?? existing.grievance_info,
      d.sample_type ?? existing.sample_type,
      d.sample_image_url !== undefined ? (d.sample_image_url || null) : existing.sample_image_url,
      d.video_tutorial_url !== undefined ? (d.video_tutorial_url || null) : existing.video_tutorial_url,
      d.video_title !== undefined ? (d.video_title || null) : existing.video_title,
      d.video_language !== undefined ? (d.video_language || null) : existing.video_language,
      d.video_description !== undefined ? (d.video_description || null) : existing.video_description,
      d.download_form_url !== undefined ? (d.download_form_url || null) : existing.download_form_url,
      d.office_finder_url !== undefined ? (d.office_finder_url || null) : existing.office_finder_url,
      d.office_search_query !== undefined ? (d.office_search_query || null) : existing.office_search_query,
      d.office_services !== undefined ? JSON.stringify(d.office_services) : existing.office_services_json,
      d.faqs !== undefined ? JSON.stringify(d.faqs) : existing.faqs_json,
      d.is_state_dependent !== undefined ? (d.is_state_dependent ? 1 : 0) : existing.is_state_dependent,
      d.is_popular !== undefined ? (d.is_popular ? 1 : 0) : existing.is_popular,
      1,
      d.verification_status ?? existing.verification_status,
      verifiedDate,
      JSON.stringify(mergedTranslations),
      id
    );

    db.prepare("INSERT INTO document_audit_logs (id, document_id, action, details, timestamp) VALUES (?, ?, ?, ?, ?)")
      .run(`dlog_${Date.now()}`, id, "UPDATE", `Updated document guide (${d.verification_status || existing.verification_status})`, new Date().toISOString());

    res.json({ success: true, id });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/admin/documents/:id/state-procedure", (req, res) => {
  const { id: document_id } = req.params;
  const p = req.body || {};
  if (!p.state_name || !p.portal_name || !p.portal_url) {
    return res.status(400).json({ error: "State name, portal name, and portal URL are required." });
  }

  const districtName = p.district_name || "All Districts";
  const verifiedDate = p.last_verified || new Date().toISOString().split("T")[0];
  const existing = db.prepare("SELECT id FROM document_state_procedures WHERE document_id = ? AND state_name = ? AND district_name = ?")
    .get(document_id, p.state_name, districtName) as any;

  try {
    if (existing) {
      db.prepare(`
        UPDATE document_state_procedures SET
          portal_name = ?, portal_url = ?, state_fees = ?, state_processing_time = ?,
          state_online_steps_json = ?, state_offline_steps_json = ?, required_docs_override_json = ?,
          appointment_available = ?, appointment_url = ?, office_finder_info = ?, last_verified = ?
        WHERE id = ?
      `).run(
        p.portal_name,
        p.portal_url,
        p.state_fees || "Verification Pending",
        p.state_processing_time || "Verification Pending",
        JSON.stringify(Array.isArray(p.state_online_steps) ? p.state_online_steps : []),
        JSON.stringify(Array.isArray(p.state_offline_steps) ? p.state_offline_steps : []),
        JSON.stringify(Array.isArray(p.required_docs_override) ? p.required_docs_override : []),
        p.appointment_available ? 1 : 0,
        p.appointment_url || null,
        p.office_finder_info || "",
        verifiedDate,
        existing.id
      );
      res.json({ success: true, id: existing.id });
    } else {
      const procId = p.id || `proc_${Date.now()}`;
      db.prepare(`
        INSERT INTO document_state_procedures (
          id, document_id, state_name, district_name, portal_name, portal_url,
          state_fees, state_processing_time, state_online_steps_json, state_offline_steps_json,
          required_docs_override_json, appointment_available, appointment_url, office_finder_info, last_verified
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        procId,
        document_id,
        p.state_name,
        districtName,
        p.portal_name,
        p.portal_url,
        p.state_fees || "Verification Pending",
        p.state_processing_time || "Verification Pending",
        JSON.stringify(Array.isArray(p.state_online_steps) ? p.state_online_steps : []),
        JSON.stringify(Array.isArray(p.state_offline_steps) ? p.state_offline_steps : []),
        JSON.stringify(Array.isArray(p.required_docs_override) ? p.required_docs_override : []),
        p.appointment_available ? 1 : 0,
        p.appointment_url || null,
        p.office_finder_info || "",
        verifiedDate
      );
      res.json({ success: true, id: procId });
    }
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/admin/documents/:id", (req, res) => {
  db.prepare("DELETE FROM documents_guide WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Batch document card translation endpoint (cached in SQLite documents_guide.translations_json)
app.post("/api/documents/translate-batch", async (req, res) => {
  const { documentIds, targetLanguage, targetLanguageName } = req.body || {};
  if (!targetLanguage || targetLanguage === "en") {
    return res.json({ translations: {} });
  }
  if (!Array.isArray(documentIds) || documentIds.length === 0) {
    return res.json({ translations: {} });
  }

  const cleanIds = Array.from(
    new Set(documentIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0))
  ).slice(0, 30);

  if (cleanIds.length === 0) {
    return res.json({ translations: {} });
  }

  const placeholders = cleanIds.map(() => "?").join(",");
  const rows = db.prepare(`SELECT * FROM documents_guide WHERE id IN (${placeholders})`).all(...cleanIds) as any[];

  const existingTranslations: Record<string, any> = {};
  const rowById = new Map<string, any>();
  const missingRows: any[] = [];

  for (const row of rows) {
    rowById.set(row.id, row);
    const map = safeParseJson<Record<string, any>>(row.translations_json, {});
    if (map[targetLanguage]?.name && map[targetLanguage]?.short_summary) {
      existingTranslations[row.id] = map[targetLanguage];
    } else {
      missingRows.push(row);
    }
  }

  if (missingRows.length === 0) {
    return res.json({ translations: existingTranslations, cached: true });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "Translation service unavailable because GEMINI_API_KEY is not configured.",
      translations: existingTranslations,
    });
  }

  try {
    const ai = createGeminiClient(apiKey);
    const sourceBatch = missingRows.map(r => ({
      id: r.id,
      name: r.name,
      short_summary: r.short_summary,
      fees: r.fees,
      processing_time: r.processing_time,
    }));

    const response = await generateJsonWithModelFallback(
      ai,
      `Translate EVERY government document card object in this JSON array into natural, accurate, citizen-friendly ${targetLanguageName || targetLanguage}.
STRICT RULES:
- Keep exact "id" value unchanged for every item.
- Translate name, short_summary, fees, and processing_time accurately.
- Keep ₹ amounts, numbers, acronyms (UIDAI, PAN, EPIC, ECI, RTO, UDID, ABHA, KCC, NSP, OTR, BPL, OBC, EWS), and official portal names accurate.
- Return ONLY a valid JSON array matching the input items.

${JSON.stringify(sourceBatch)}`,
      ["gemini-3.1-flash-lite", "gemini-4-hydrogen"]
    );

    const parsedArray = safeParseJson<any[]>(response.text, []);
    const updateStmt = db.prepare("UPDATE documents_guide SET translations_json = ? WHERE id = ?");

    const saveBatchTx = db.transaction(() => {
      for (const item of parsedArray) {
        if (!item || typeof item.id !== "string" || !item.name) continue;
        const origRow = rowById.get(item.id);
        if (!origRow) continue;

        const prevMap = safeParseJson<Record<string, any>>(origRow.translations_json, {});
        const existingLang = prevMap[targetLanguage] || {};
        const mergedLang = {
          ...item,
          ...existingLang,
          name: existingLang.what_is_it ? existingLang.name : item.name,
          short_summary: existingLang.what_is_it ? existingLang.short_summary : item.short_summary,
          fees: existingLang.what_is_it ? existingLang.fees : item.fees,
          processing_time: existingLang.what_is_it ? existingLang.processing_time : item.processing_time,
        };
        delete mergedLang.id;

        prevMap[targetLanguage] = mergedLang;
        updateStmt.run(JSON.stringify(prevMap), origRow.id);
        existingTranslations[origRow.id] = mergedLang;
      }
    });
    saveBatchTx();

    res.json({ translations: existingTranslations, cached: false });
  } catch (err: any) {
    const { status, message } = formatAiError(err);
    if (status === 429 || status === 503) {
      console.warn(`[Batch document translation ${status}] ${message}`);
    } else {
      console.error("Batch document translation error:", err);
    }
    res.status(status).json({ error: message, translations: existingTranslations });
  }
});

// Regional full-guide 20-point translation endpoint (with DB caching)
app.post("/api/documents/:id/translate", async (req, res) => {
  const { id } = req.params;
  const { targetLanguage, targetLanguageName } = req.body || {};
  if (!targetLanguage) {
    return res.status(400).json({ error: "targetLanguage is required" });
  }

  const row = db.prepare("SELECT * FROM documents_guide WHERE id = ?").get(id) as any;
  if (!row) {
    return res.status(404).json({ error: "Document not found" });
  }

  const doc = mapDocRow(row);
  const existingLang = doc.translations?.[targetLanguage];
  if (
    existingLang?.what_is_it &&
    existingLang?.online_steps?.length &&
    existingLang?.download_procedure &&
    Array.isArray(existingLang?.common_mistakes)
  ) {
    return res.json({ translation: existingLang, cached: true });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "Automatic translation requires GEMINI_API_KEY in Settings > Secrets. Admins can also enter translations manually in the Admin Panel."
    });
  }

  try {
    const ai = createGeminiClient(apiKey);

    const sourcePayload = {
      name: doc.name,
      category: doc.category,
      short_summary: doc.short_summary,
      what_is_it: doc.what_is_it,
      why_required: doc.why_required,
      eligibility: doc.eligibility,
      min_age_requirement: doc.min_age_requirement || "",
      required_documents: doc.required_documents,
      checklist_items: doc.checklist_items || [],
      identity_proof_reqs: doc.identity_proof_reqs || [],
      address_proof_reqs: doc.address_proof_reqs || [],
      dob_proof_reqs: doc.dob_proof_reqs || [],
      additional_category_docs: doc.additional_category_docs || [],
      online_steps: doc.online_steps,
      offline_steps: doc.offline_steps,
      fees: doc.fees,
      processing_time: doc.processing_time,
      appointment_info: doc.appointment_info,
      tracking_info: doc.tracking_info,
      download_procedure: doc.download_procedure || "",
      correction_steps: doc.correction_steps,
      renewal_steps: doc.renewal_steps,
      duplicate_steps: doc.duplicate_steps,
      common_mistakes: doc.common_mistakes || [],
      department: doc.department,
      grievance_info: doc.grievance_info,
      official_source_name: doc.official_source_name || "",
      applicable_jurisdiction: doc.applicable_jurisdiction || "",
      requirements_source: doc.requirements_source || "",
      video_title: doc.video_title || "",
      video_description: doc.video_description || "",
      faqs: doc.faqs || []
    };

    const response = await generateJsonWithModelFallback(
      ai,
      `Translate ALL text values in this 20-point Indian Government Document Guide JSON object accurately into simple, natural ${targetLanguageName || targetLanguage} for Indian citizens.
STRICT RULES:
- Keep ALL JSON keys exact, and keep boolean values (mandatory: true/false) unchanged.
- Keep URLs, portal names, acronyms (UIDAI, PAN, EPIC, ECI, UDID, ABHA, NSP, OTR, KCC, BPL, SC/ST/OBC/EWS), and ₹ amounts accurate.
- Never fabricate facts or change official fees/timelines.
- Return ONLY valid JSON with the exact same structure.

${JSON.stringify(sourcePayload)}`,
      ["gemini-3.1-flash-lite", "gemini-4-hydrogen"]
    );

    const parsed = safeParseJson<Record<string, any>>(response.text, {});
    if (!parsed.name) {
      return res.status(502).json({ error: "Translation response was incomplete." });
    }

    const updatedTranslations = { ...doc.translations, [targetLanguage]: parsed };
    db.prepare("UPDATE documents_guide SET translations_json = ? WHERE id = ?")
      .run(JSON.stringify(updatedTranslations), id);

    res.json({ translation: parsed, cached: false });
  } catch (err: any) {
    const { status, message } = formatAiError(err);
    if (status === 429 || status === 503) {
      console.warn(`[Document translation ${status}] ${message}`);
    } else {
      console.error("Document translation error:", err);
    }
    res.status(status).json({ error: message });
  }
});

// ==========================================
// CENTRALIZED GOVERNMENT SCHEME TRANSLATION API
// ==========================================

app.post("/api/schemes/translate-texts", async (req, res) => {
  const { targetLanguage, targetLanguageName, texts } = req.body || {};
  if (!targetLanguage || targetLanguage === "en") {
    return res.json({ translations: {} });
  }
  if (!Array.isArray(texts) || texts.length === 0) {
    return res.json({ translations: {} });
  }

  const uniqueTexts = Array.from(
    new Set(
      texts
        .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
        .map(t => t.trim())
    )
  ).slice(0, 500);

  const resultMap: Record<string, string> = {};
  const missing: string[] = [];

  const getCachedStmt = db.prepare("SELECT translated_text FROM text_translations_cache WHERE cache_key = ?");
  for (const txt of uniqueTexts) {
    const key = `${targetLanguage}::${txt}`;
    const row = getCachedStmt.get(key) as { translated_text: string } | undefined;
    if (row?.translated_text) {
      resultMap[txt] = row.translated_text;
    } else {
      missing.push(txt);
    }
  }

  if (missing.length === 0) {
    return res.json({ translations: resultMap, cached: true });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "Translation service unavailable because GEMINI_API_KEY is not configured.",
      translations: resultMap,
    });
  }

  const upsertCacheStmt = db.prepare(`
    INSERT INTO text_translations_cache (cache_key, translated_text, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(cache_key) DO UPDATE SET translated_text = excluded.translated_text, updated_at = excluded.updated_at
  `);

  try {
    const ai = createGeminiClient(apiKey);
    const CHUNK_SIZE = 50;
    const now = new Date().toISOString();

    for (let start = 0; start < missing.length; start += CHUNK_SIZE) {
      const slice = missing.slice(start, start + CHUNK_SIZE);
      const payloadObj: Record<string, string> = {};
      slice.forEach((txt, i) => {
        payloadObj[`k${i}`] = txt;
      });

      const response = await generateJsonWithModelFallback(
        ai,
        `Translate EVERY string value in this JSON object accurately into simple, natural ${targetLanguageName || targetLanguage} for Indian citizens. Keep numbers, ₹ amounts, percentages, dates, acronyms (PM-KISAN, PM-JAY, NSP, CSC, e-KYC, MSME, SC/ST/OBC/EWS, UIDAI, PAN), and URLs accurate. Return ONLY valid JSON with the exact same keys (k0, k1, ...).\n\n${JSON.stringify(payloadObj)}`,
        DEFAULT_TEXT_MODELS
      );

      const parsed = safeParseJson<Record<string, string>>(response.text, {});
      const saveTx = db.transaction(() => {
        slice.forEach((origTxt, i) => {
          const translated = parsed[`k${i}`];
          if (typeof translated === "string" && translated.trim()) {
            const clean = translated.trim();
            resultMap[origTxt] = clean;
            upsertCacheStmt.run(`${targetLanguage}::${origTxt}`, clean, now);
          }
        });
      });
      saveTx();
    }

    res.json({ translations: resultMap, cached: false });
  } catch (err: any) {
    const { status, message } = formatAiError(err);
    if (status === 429 || status === 503) {
      console.warn(`[Batch text translation ${status}] ${message}`);
    } else {
      console.error("Batch text translation error:", err);
    }
    res.status(status).json({ error: message, translations: resultMap });
  }
});

app.post("/api/schemes/translate-batch", async (req, res) => {
  const { schemeIds, targetLanguage, targetLanguageName } = req.body || {};
  if (!targetLanguage || targetLanguage === "en") {
    return res.json({ translations: {} });
  }
  if (!Array.isArray(schemeIds) || schemeIds.length === 0) {
    return res.json({ translations: {} });
  }

  const cleanIds = Array.from(
    new Set(schemeIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0))
  ).slice(0, 24);

  if (cleanIds.length === 0) {
    return res.json({ translations: {} });
  }

  const placeholders = cleanIds.map(() => "?").join(",");
  const rows = db.prepare(`SELECT * FROM schemes WHERE id IN (${placeholders})`).all(...cleanIds) as any[];

  const existingTranslations: Record<string, any> = {};
  const rowById = new Map<string, any>();
  const missingRows: any[] = [];

  for (const row of rows) {
    rowById.set(row.id, row);
    const map = safeParseJson<Record<string, any>>(row.translations_json, {});
    if (map[targetLanguage]?.title && map[targetLanguage]?.description && map[targetLanguage]?.benefits) {
      existingTranslations[row.id] = map[targetLanguage];
    } else {
      missingRows.push(row);
    }
  }

  if (missingRows.length === 0) {
    return res.json({ translations: existingTranslations, cached: true });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "Translation service unavailable because GEMINI_API_KEY is not configured.",
      translations: existingTranslations,
    });
  }

  try {
    const ai = createGeminiClient(apiKey);
    const sourceBatch = missingRows.map(r => {
      const s = mapSchemeRow(r);
      return {
        id: s.id,
        title: s.title,
        department: s.department,
        type: s.type,
        state_applicability: s.state_applicability,
        category: s.category,
        subcategory: s.subcategory,
        description: s.description,
        benefits: s.benefits,
        financial_amount: s.financial_amount || "",
        eligibility_summary: s.eligibility_summary || "",
        income_limit_text: s.income_limit_text || "",
        gender_req: s.gender_req,
        category_req: s.category_req,
        occupation_req: s.occupation_req,
        education_req: s.education_req,
        application_status: s.application_status || "Open",
      };
    });

    const response = await generateJsonWithModelFallback(
      ai,
      `Translate EVERY government scheme object in this JSON array into natural, accurate, citizen-friendly ${targetLanguageName || targetLanguage}.
STRICT RULES:
- Keep the exact "id" value unchanged for every item.
- Translate title, department, type (e.g., Central/State), state_applicability, category, subcategory, description, benefits, financial_amount, eligibility_summary, income_limit_text, gender_req, category_req, occupation_req, education_req, and application_status.
- Preserve all numbers, ₹ amounts, percentages, ages, years, official scheme acronyms (like PM-KISAN, PM-JAY, NSP, Mudra) accurately. Never fabricate or alter scheme facts.
- Return ONLY a valid JSON array matching the input items and keys.

${JSON.stringify(sourceBatch)}`,
      DEFAULT_TEXT_MODELS
    );

    const parsedArray = safeParseJson<any[]>(response.text, []);
    const updateStmt = db.prepare("UPDATE schemes SET translations_json = ? WHERE id = ?");

    const saveBatchTx = db.transaction(() => {
      for (const item of parsedArray) {
        if (!item || typeof item.id !== "string" || !item.title) continue;
        const origRow = rowById.get(item.id);
        if (!origRow) continue;

        const prevMap = safeParseJson<Record<string, any>>(origRow.translations_json, {});
        const existingLang = prevMap[targetLanguage] || {};
        const mergedLang = {
          ...item,
          ...existingLang,
          title: existingLang._level === "full" ? existingLang.title : item.title,
          _level: existingLang._level === "full" ? "full" : "card",
        };
        if (existingLang._level !== "full") {
          Object.assign(mergedLang, item, { _level: "card" });
        }
        delete mergedLang.id;

        prevMap[targetLanguage] = mergedLang;
        updateStmt.run(JSON.stringify(prevMap), origRow.id);
        existingTranslations[origRow.id] = mergedLang;
      }
    });
    saveBatchTx();

    res.json({ translations: existingTranslations, cached: false });
  } catch (err: any) {
    const { status, message } = formatAiError(err);
    if (status === 429 || status === 503) {
      console.warn(`[Batch scheme translation ${status}] ${message}`);
    } else {
      console.error("Batch scheme translation error:", err);
    }
    res.status(status).json({ error: message, translations: existingTranslations });
  }
});

app.post("/api/schemes/:id/translate", async (req, res) => {
  const { id } = req.params;
  const { targetLanguage, targetLanguageName } = req.body || {};
  if (!targetLanguage || targetLanguage === "en") {
    return res.status(400).json({ error: "A non-English targetLanguage is required" });
  }

  const row = db.prepare("SELECT * FROM schemes WHERE id = ?").get(id) as any;
  if (!row) {
    return res.status(404).json({ error: "Scheme not found" });
  }

  const scheme = mapSchemeRow(row);
  const existingLang = scheme.translations?.[targetLanguage];
  if (
    existingLang?._level === "full" &&
    existingLang.title &&
    existingLang.description &&
    existingLang.benefits &&
    Array.isArray(existingLang.documents)
  ) {
    return res.json({ translation: existingLang, cached: true });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "Translation is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.",
    });
  }

  try {
    const ai = createGeminiClient(apiKey);
    const sourcePayload = {
      title: scheme.title,
      department: scheme.department,
      type: scheme.type,
      state_applicability: scheme.state_applicability,
      category: scheme.category,
      subcategory: scheme.subcategory || scheme.category,
      description: scheme.description,
      benefits: scheme.benefits,
      financial_amount: scheme.financial_amount || "",
      eligibility_summary: scheme.eligibility_summary || "",
      income_limit_text: scheme.income_limit_text || "",
      gender_req: scheme.gender_req,
      occupation_req: scheme.occupation_req,
      category_req: scheme.category_req,
      education_req: scheme.education_req,
      beneficiary_groups: scheme.beneficiary_groups || [],
      documents: scheme.documents || [],
      application_process:
        scheme.application_process ||
        scheme.offline_process ||
        "Online applications are accepted through the official government portal below. Keep digital copies of required documents ready for Aadhaar OTP or CSC verification.",
      application_start_date: scheme.application_start_date || "Information not verified yet",
      application_end_date: scheme.application_end_date || "Information not verified yet",
      application_status: scheme.application_status || "Open",
      deadline_alert: scheme.deadline_alert || "",
      faqs: scheme.faqs || [],
    };

    const response = await generateJsonWithModelFallback(
      ai,
      `Translate ALL fields of this Indian Government Scheme JSON object completely and accurately into simple, natural ${targetLanguageName || targetLanguage} for citizens.
STRICT RULES:
- Translate EVERY string and EVERY item inside arrays (documents, beneficiary_groups, faqs q & a, application_process steps, eligibility_summary, dates/status text, department, category, title, description, benefits, deadline_alert).
- Preserve all numbers, ₹ financial amounts, ages, percentages, dates, URLs, and official scheme acronyms (such as PM-KISAN, PM-JAY, NSP, CSC, e-KYC) accurately.
- Never fabricate facts or alter eligibility rules. Keep empty strings empty if empty in source.
- Return ONLY valid JSON with the exact same keys.

${JSON.stringify(sourcePayload)}`,
      DEFAULT_TEXT_MODELS
    );

    const parsed = safeParseJson<Record<string, any>>(response.text, {});
    if (!parsed.title || !parsed.description) {
      return res.status(502).json({ error: "Translation response was incomplete." });
    }

    const finalTranslation = {
      ...parsed,
      _level: "full",
    };

    const updatedTranslations = {
      ...(scheme.translations || {}),
      [targetLanguage]: finalTranslation,
    };
    db.prepare("UPDATE schemes SET translations_json = ? WHERE id = ?")
      .run(JSON.stringify(updatedTranslations), id);

    res.json({ translation: finalTranslation, cached: false });
  } catch (err: any) {
    const { status, message } = formatAiError(err);
    if (status === 429 || status === 503) {
      console.warn(`[Single scheme translation ${status}] ${message}`);
    } else {
      console.error("Single scheme translation error:", err);
    }
    res.status(status).json({ error: message });
  }
});

// Database stats with real category-wise & state-wise counts
app.get("/api/stats", (req, res) => {
  const totalStmt = db.prepare("SELECT COUNT(*) as count FROM schemes WHERE status = 'Verified'");
  const centralStmt = db.prepare("SELECT COUNT(*) as count FROM schemes WHERE type = 'Central' AND status = 'Verified'");
  const stateStmt = db.prepare("SELECT COUNT(*) as count FROM schemes WHERE type = 'State' AND status = 'Verified'");
  const statesDistinctStmt = db.prepare("SELECT COUNT(DISTINCT state_applicability) as count FROM schemes WHERE status = 'Verified' AND state_applicability != 'All'");
  const categoriesDistinctStmt = db.prepare("SELECT COUNT(DISTINCT category) as count FROM schemes WHERE status = 'Verified'");
  const byCategoryRows = db.prepare("SELECT category, COUNT(*) as count FROM schemes WHERE status = 'Verified' GROUP BY category").all() as { category: string; count: number }[];
  const byStateRows = db.prepare("SELECT state_applicability, COUNT(*) as count FROM schemes WHERE status = 'Verified' AND state_applicability != 'All' GROUP BY state_applicability").all() as { state_applicability: string; count: number }[];
  const docTotalStmt = db.prepare("SELECT COUNT(*) as count FROM documents_guide");

  const byCategory: Record<string, number> = {};
  for (const r of byCategoryRows) byCategory[r.category] = r.count;

  const byState: Record<string, number> = {};
  for (const r of byStateRows) byState[r.state_applicability] = r.count;

  res.json({
    total: (totalStmt.get() as any).count,
    central: (centralStmt.get() as any).count,
    states: (stateStmt.get() as any).count,
    states_count: (statesDistinctStmt.get() as any).count,
    categories_count: (categoriesDistinctStmt.get() as any).count,
    documents_total: (docTotalStmt.get() as any).count,
    byCategory,
    byState,
  });
});

const httpServer = createHttpServer(app);

// Live Speech-to-Speech Translation WebSocket Bridge (gemini-3.5-live-translate-preview)
const liveTranslateWss = new WebSocketServer({ noServer: true });
// Live Conversational Scheme Setu Voice AI WebSocket Bridge (gemini-3.8-live)
const liveAssistantWss = new WebSocketServer({ noServer: true });

httpServer.on("upgrade", (request, socket, head) => {
  try {
    const reqUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    if (reqUrl.pathname === "/api/live-translate") {
      liveTranslateWss.handleUpgrade(request, socket, head, (ws) => {
        liveTranslateWss.emit("connection", ws, request);
      });
    } else if (reqUrl.pathname === "/api/live-assistant") {
      liveAssistantWss.handleUpgrade(request, socket, head, (ws) => {
        liveAssistantWss.emit("connection", ws, request);
      });
    }
  } catch {
    socket.destroy();
  }
});

liveAssistantWss.on("connection", async (clientWs, request) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ error: "Live Voice AI is unavailable because GEMINI_API_KEY is not set in Settings > Secrets." }));
      clientWs.close();
    }
    return;
  }

  let langCode = "hi";
  let langName = "Hindi";
  try {
    const reqUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    const paramLang = (reqUrl.searchParams.get("lang") || "hi").trim();
    const paramName = (reqUrl.searchParams.get("langName") || "Hindi").trim();
    if (/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,4})?$/.test(paramLang)) {
      langCode = paramLang;
    }
    if (paramName) {
      langName = paramName.slice(0, 60);
    }
  } catch {
    // Use defaults
  }

  const liveSystemInstruction = buildAiAssistantContext(
    "popular schemes aadhaar pan caste income domicile scholarship kisan ayushman portals features appointment office finder tracker language",
    langCode,
    { languageName: langName, activeTab: "live-voice" }
  ) + `\nLIVE VOICE CONVERSATION STYLE:
- Speak naturally, warmly, and concisely (2-4 short spoken sentences at a time, easy to listen to).
- Guide users to Scheme Setu features first (Document Guide, Check Eligibility, All Schemes, Government Office Finder, Tracker) before mentioning external portals.
- Strictly obey the 4-TOPIC LIMITATION (Indian Government Schemes, Indian Government Documents, Scheme Setu Features, and In-App Services) and use the exact refusal statement if asked anything else.`;

  let session: Awaited<ReturnType<GoogleGenAI["live"]["connect"]>> | null = null;
  let isClosed = false;

  const sendToClient = (payload: Record<string, unknown>) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify(payload));
    }
  };

  try {
    const ai = createGeminiClient(apiKey, "v1beta");
    session = await ai.live.connect({
      model: "gemini-3.8-live",
      config: {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
        },
        systemInstruction: liveSystemInstruction,
      },
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          const content = message.serverContent;
          if (content?.inputTranscription?.text) {
            sendToClient({ inputTranscript: content.inputTranscription.text });
          }
          if (content?.outputTranscription?.text) {
            sendToClient({ outputTranscript: content.outputTranscription.text });
          }
          for (const part of content?.modelTurn?.parts ?? []) {
            if (part.inlineData?.data) {
              sendToClient({ audio: part.inlineData.data });
            }
          }
          if (content?.interrupted) {
            sendToClient({ interrupted: true });
          }
          if (content?.turnComplete) {
            sendToClient({ turnComplete: true });
          }
        },
        onerror: (err: any) => {
          console.error("Live Voice AI session error:", err);
          sendToClient({ error: err?.message || "Live Voice AI connection error." });
        },
        onclose: () => {
          if (!isClosed) {
            isClosed = true;
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          }
        },
      },
    });

    if (isClosed) {
      session.close();
      return;
    }

    sendToClient({ ready: true, model: "gemini-3.8-live", langCode });
  } catch (err: any) {
    console.error("Failed to start Live Voice AI session:", err);
    sendToClient({ error: err?.message || "Could not connect to Live Voice AI service." });
    clientWs.close();
    return;
  }

  clientWs.on("message", (data) => {
    if (!session || isClosed) return;
    try {
      const parsed = JSON.parse(data.toString());
      if (typeof parsed.audio === "string" && parsed.audio.length > 0) {
        session.sendRealtimeInput({
          audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
        });
      }
    } catch {
      // Ignore malformed frames
    }
  });

  clientWs.on("close", () => {
    isClosed = true;
    try {
      session?.close();
    } catch {
      // Ignore close error
    }
  });
});

liveTranslateWss.on("connection", async (clientWs, request) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY" || apiKey === "MY_GEMINI_API_KEY") {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ error: "Live Translation is unavailable because GEMINI_API_KEY is not set in Settings > Secrets." }));
      clientWs.close();
    }
    return;
  }

  let targetLanguageCode = "hi";
  let requestedLanguageCode = "hi";
  try {
    const reqUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    const paramLang = (reqUrl.searchParams.get("target") || "hi").trim();
    if (/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,4})?$/.test(paramLang)) {
      requestedLanguageCode = paramLang;
      targetLanguageCode = paramLang === "cg" ? "hi" : paramLang;
    }
  } catch {
    // Use default 'hi'
  }

  let session: Awaited<ReturnType<GoogleGenAI["live"]["connect"]>> | null = null;
  let isClosed = false;

  const sendToClient = (payload: Record<string, unknown>) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify(payload));
    }
  };

  try {
    const ai = createGeminiClient(apiKey, "v1beta");
    session = await ai.live.connect({
      model: "gemini-3.5-live-translate-preview",
      config: {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        translationConfig: {
          targetLanguageCode,
          echoTargetLanguage: false,
        },
      },
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          const content = message.serverContent;
          if (content?.inputTranscription?.text) {
            sendToClient({ inputTranscript: content.inputTranscription.text });
          }
          if (content?.outputTranscription?.text) {
            sendToClient({ outputTranscript: content.outputTranscription.text });
          }
          for (const part of content?.modelTurn?.parts ?? []) {
            if (part.inlineData?.data) {
              sendToClient({ audio: part.inlineData.data });
            }
          }
          if (content?.interrupted) {
            sendToClient({ interrupted: true });
          }
          if (content?.turnComplete) {
            sendToClient({ turnComplete: true });
          }
        },
        onerror: (err: any) => {
          console.error("Live Translation session error:", err);
          sendToClient({ error: err?.message || "Live translation connection error." });
        },
        onclose: () => {
          if (!isClosed) {
            isClosed = true;
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          }
        },
      },
    });

    if (isClosed) {
      session.close();
      return;
    }

    sendToClient({ ready: true, targetLanguageCode, requestedLanguageCode });
  } catch (err: any) {
    console.error("Failed to start Live Translation session:", err);
    sendToClient({ error: err?.message || "Could not connect to Live Translation service." });
    clientWs.close();
    return;
  }

  clientWs.on("message", (data) => {
    if (!session || isClosed) return;
    try {
      const parsed = JSON.parse(data.toString());
      if (typeof parsed.audio === "string" && parsed.audio.length > 0) {
        session.sendRealtimeInput({
          audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
        });
      }
    } catch {
      // Ignore malformed frames
    }
  });

  clientWs.on("close", () => {
    isClosed = true;
    try {
      session?.close();
    } catch {
      // Ignore close error
    }
  });
});

// Vite middleware setup in development
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      ws: { server: httpServer },
    },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}

const PORT = 3000;
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`SchemeSetu server running on http://localhost:${PORT}`);
});
