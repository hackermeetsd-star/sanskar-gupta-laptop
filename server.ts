import express from "express";
import { createServer as createHttpServer } from "http";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, LiveServerMessage, Modality, ThinkingLevel } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
import dotenv from "dotenv";
import { INITIAL_DOCUMENTS_SEED, INITIAL_STATE_PROCEDURES_SEED } from "./src/data/documentsSeed";
import { getExpandedDocuments } from "./src/data/documentExpander";
import { applyDocumentEnrichment } from "./src/data/documentEnrichment";
import { INDIAN_STATES_AND_UTS, getStatePortalInfo } from "./src/data/indianStatesDistricts";
import { VERIFIED_SCHEMES_SEED } from "./src/data/schemesSeed";
import { SCHEME_CATEGORIES, LEGACY_TO_35_CATEGORY_MAP } from "./src/data/schemeCategories";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("schemesetu.db");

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
  CREATE INDEX IF NOT EXISTS idx_schemes_status_type ON schemes(status, type);
  CREATE INDEX IF NOT EXISTS idx_schemes_category ON schemes(category);
  CREATE INDEX IF NOT EXISTS idx_schemes_state ON schemes(state_applicability);
  CREATE INDEX IF NOT EXISTS idx_schemes_title ON schemes(title);
`);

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

app.post("/api/saved-schemes", (req, res) => {
  const { scheme_id, status, reference_number, notes } = req.body;
  const id = `saved_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const updated_at = new Date().toISOString();

  const checkStmt = db.prepare("SELECT id FROM saved_schemes WHERE scheme_id = ?");
  const existing = checkStmt.get(scheme_id) as any;

  if (existing) {
    const updateStmt = db.prepare("UPDATE saved_schemes SET status = ?, reference_number = ?, notes = ?, updated_at = ? WHERE scheme_id = ?");
    updateStmt.run(status || 'Interested', reference_number || '', notes || '', updated_at, scheme_id);
    res.json({ success: true, id: existing.id });
  } else {
    const insertStmt = db.prepare("INSERT INTO saved_schemes (id, scheme_id, status, reference_number, notes, updated_at) VALUES (?, ?, ?, ?, ?, ?)");
    insertStmt.run(id, scheme_id, status || 'Interested', reference_number || '', notes || '', updated_at);
    res.json({ success: true, id });
  }
});

app.delete("/api/saved-schemes/:scheme_id", (req, res) => {
  const stmt = db.prepare("DELETE FROM saved_schemes WHERE scheme_id = ?");
  stmt.run(req.params.scheme_id);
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

const DEFAULT_TEXT_MODELS = ["gemini-3.1-flash-lite", "gemini-4-hydrogen"];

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
  savedCount?: number;
  languageName?: string;
}

function buildAiAssistantContext(
  prompt: string,
  language?: string,
  rawContext?: string | StructuredAiContext
) {
  const ctxObj: StructuredAiContext =
    rawContext && typeof rawContext === "object" ? rawContext : {};
  const ctxString = typeof rawContext === "string" ? rawContext : "";

  const stopWords = new Set([
    "what", "which", "where", "when", "how", "who", "whom", "whose", "why",
    "are", "is", "was", "were", "the", "for", "and", "with", "from", "that",
    "this", "about", "into", "can", "could", "would", "should", "will",
    "have", "has", "had", "you", "your", "please", "tell", "give", "show",
    "need", "want", "apply", "scheme", "schemes", "yojana", "document",
    "documents", "card", "certificate", "india", "indian", "government",
    "kaise", "kya", "kaun", "kahan", "kab", "ke", "ki", "ko", "mein", "hai", "hain"
  ]);

  const keywordSource = [
    prompt,
    ctxObj.activeSchemeTitle || "",
    ctxObj.activeDocumentName || "",
    ctxObj.selectedState && ctxObj.selectedState !== "All" ? ctxObj.selectedState : "",
  ]
    .filter(Boolean)
    .join(" ");

  const keywords = Array.from(
    new Set(
      keywordSource
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, " ")
        .split(/\s+/)
        .map(w => w.trim())
        .filter(w => w.length >= 3 && !stopWords.has(w))
    )
  ).slice(0, 8);

  let activeSchemeDetail: Record<string, any> | null = null;
  if (ctxObj.activeSchemeId) {
    const row = db.prepare("SELECT * FROM schemes WHERE id = ?").get(ctxObj.activeSchemeId) as any;
    if (row) {
      const s = mapSchemeRow(row);
      activeSchemeDetail = {
        id: s.id,
        title: s.title,
        name_hi: s.name_hi,
        department: s.department,
        type: s.type,
        state_applicability: s.state_applicability,
        category: s.category,
        benefits: s.benefits,
        financial_amount: s.financial_amount,
        income_limit_text: s.income_limit_text,
        eligibility_summary: s.eligibility_summary,
        min_age: s.min_age,
        max_age: s.max_age,
        gender_req: s.gender_req,
        category_req: s.category_req,
        occupation_req: s.occupation_req,
        documents: s.documents,
        application_process: s.application_process,
        application_start_date: s.application_start_date,
        application_end_date: s.application_end_date,
        application_status: s.application_status,
        official_link: s.official_link,
        faqs: (s.faqs || []).slice(0, 6),
      };
    }
  }

  let activeDocumentDetail: Record<string, any> | null = null;
  if (ctxObj.activeDocumentId) {
    const row = db.prepare("SELECT * FROM documents_guide WHERE id = ?").get(ctxObj.activeDocumentId) as any;
    if (row) {
      const d = mapDocRow(row);
      let stateProc: any = null;
      if (ctxObj.selectedState && ctxObj.selectedState !== "All") {
        const procRow = db
          .prepare(
            "SELECT * FROM document_state_procedures WHERE document_id = ? AND state_name = ? ORDER BY CASE WHEN district_name = ? THEN 0 ELSE 1 END LIMIT 1"
          )
          .get(d.id, ctxObj.selectedState, ctxObj.selectedDistrict || "All Districts") as any;
        if (procRow) stateProc = mapStateProcRow(procRow);
      }
      activeDocumentDetail = {
        id: d.id,
        name: d.name,
        category: d.category,
        short_summary: d.short_summary,
        what_is_it: d.what_is_it,
        why_required: d.why_required,
        eligibility: d.eligibility,
        min_age_requirement: d.min_age_requirement,
        required_documents: d.required_documents,
        online_steps: d.online_steps,
        offline_steps: d.offline_steps,
        official_website: d.official_website,
        fees: d.fees,
        processing_time: d.processing_time,
        appointment_info: d.appointment_info,
        appointment_url: d.appointment_url,
        tracking_info: d.tracking_info,
        tracking_url: d.tracking_url,
        download_procedure: d.download_procedure,
        correction_steps: d.correction_steps,
        renewal_steps: d.renewal_steps,
        duplicate_steps: d.duplicate_steps,
        common_mistakes: d.common_mistakes,
        department: d.department,
        helpline: d.helpline,
        grievance_info: d.grievance_info,
        faqs: (d.faqs || []).slice(0, 6),
        ...(stateProc ? { active_state_procedure: stateProc } : {}),
      };
    }
  }

  let matchedSchemes: any[] = [];
  let matchedDocs: any[] = [];

  if (keywords.length > 0) {
    const schemeClauses = keywords.map(
      () => "(LOWER(title) LIKE ? OR LOWER(COALESCE(name_hi, '')) LIKE ? OR LOWER(category) LIKE ? OR LOWER(state_applicability) LIKE ? OR LOWER(description) LIKE ? OR LOWER(benefits) LIKE ?)"
    );
    const schemeParams: string[] = [];
    for (const kw of keywords) {
      const term = `%${kw}%`;
      schemeParams.push(term, term, term, term, term, term);
    }
    matchedSchemes = db
      .prepare(
        `SELECT id, title, name_hi, department, type, state_applicability, category, benefits, financial_amount, income_limit_text, documents, official_link FROM schemes WHERE status = 'Verified' AND (${schemeClauses.join(" OR ")}) LIMIT 20`
      )
      .all(...schemeParams);

    const docClauses = keywords.map(
      () => "(LOWER(name) LIKE ? OR LOWER(category) LIKE ? OR LOWER(short_summary) LIKE ? OR LOWER(department) LIKE ?)"
    );
    const docParams: string[] = [];
    for (const kw of keywords) {
      const term = `%${kw}%`;
      docParams.push(term, term, term, term);
    }
    matchedDocs = db
      .prepare(
        `SELECT id, name, category, official_website, fees, processing_time, department, short_summary FROM documents_guide WHERE ${docClauses.join(" OR ")} LIMIT 18`
      )
      .all(...docParams);
  }

  if (matchedSchemes.length < 10) {
    const existingTitles = new Set(matchedSchemes.map((s: any) => s.title));
    const fallbackSchemes = db
      .prepare(
        "SELECT id, title, name_hi, department, type, state_applicability, category, benefits, financial_amount, income_limit_text, documents, official_link FROM schemes WHERE status = 'Verified' AND type = 'Central' LIMIT 15"
      )
      .all() as any[];
    for (const s of fallbackSchemes) {
      if (!existingTitles.has(s.title)) {
        matchedSchemes.push(s);
        existingTitles.add(s.title);
      }
      if (matchedSchemes.length >= 20) break;
    }
  }

  if (matchedDocs.length < 10) {
    const existingNames = new Set(matchedDocs.map((d: any) => d.name));
    const fallbackDocs = db
      .prepare(
        "SELECT id, name, category, official_website, fees, processing_time, department, short_summary FROM documents_guide WHERE is_popular = 1 LIMIT 15"
      )
      .all() as any[];
    for (const d of fallbackDocs) {
      if (!existingNames.has(d.name)) {
        matchedDocs.push(d);
        existingNames.add(d.name);
      }
      if (matchedDocs.length >= 18) break;
    }
  }

  const totalSchemes = (db.prepare("SELECT COUNT(*) as c FROM schemes WHERE status = 'Verified'").get() as { c: number })?.c || 0;
  const totalDocs = (db.prepare("SELECT COUNT(*) as c FROM documents_guide").get() as { c: number })?.c || 0;

  const targetLangName = ctxObj.languageName || (language === "cg" ? "Chhattisgarhi (छत्तीसगढ़ी)" : language === "hi" ? "Hindi (हिन्दी)" : language || "English");
  const langHint = language
    ? `CRITICAL LANGUAGE RULE: The user's currently selected application language is ${targetLangName} (code: "${language}"). Respond strictly and completely in ${targetLangName}, even if earlier messages in the conversation were in another language (unless the user explicitly asks to translate into a different language). Keep official portal URLs and government acronyms (PM-KISAN, UIDAI, PAN, EPIC, ECI, UDID, ABHA, CSC) recognizable.`
    : "Respond politely in Hindi or English matching the user's question.";

  const serializedContext = ctxString
    ? ctxString
    : JSON.stringify({
        activeTab: ctxObj.activeTab || "home",
        selectedState: ctxObj.selectedState || null,
        selectedDistrict: ctxObj.selectedDistrict || null,
        savedSchemesCount: ctxObj.savedCount ?? 0,
        userProfile: ctxObj.userProfile || null,
      });

  return `You are SchemeSetu & Jan Samasya AI Assistant — an authoritative digital guide for Indian Government Welfare Schemes (${totalSchemes.toLocaleString("en-IN")}+ verified schemes) AND Official Indian Documents & Certificates (${totalDocs.toLocaleString("en-IN")}+ guides in "Document Kaise Banwayein").
${langHint}
Rules:
- Only cite verified scheme facts, official portals, and official document procedures from the verified knowledge below or well-established official Government of India portals (myscheme.gov.in, uidai.gov.in, incometax.gov.in, voters.eci.gov.in, passportindia.gov.in, parivahan.gov.in, scholarships.gov.in, pmjay.gov.in, state e-District portals).
- Never invent fake fees, portals, or appointment systems. If something depends on state/district rules, explicitly mention that the user can select their State & District in Document Kaise Banwayein or Scheme Directory.
- Keep responses concise, structured, and easy for Indian citizens to follow with clear headings, bullet points, required documents, eligibility checks, application steps, and official links.
Current UI context: ${serializedContext}
${activeSchemeDetail ? `\nACTIVE SCHEME CURRENTLY OPEN BY USER (prioritize this for contextual questions):\n${JSON.stringify(activeSchemeDetail)}` : ""}
${activeDocumentDetail ? `\nACTIVE DOCUMENT CURRENTLY OPEN BY USER (prioritize this for contextual questions):\n${JSON.stringify(activeDocumentDetail)}` : ""}

Relevant Verified Government Schemes (${matchedSchemes.length} matched):
${JSON.stringify(matchedSchemes)}

Relevant Verified Document & Certificate Guides (${matchedDocs.length} matched):
${JSON.stringify(matchedDocs)}`;
}

function buildAiContents(prompt: string, history?: Array<{ role?: string; content?: string }>) {
  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
  if (Array.isArray(history)) {
    const recent = history.slice(-10);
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

// AI Assistant Streaming Endpoint (SSE) using @google/genai with automatic model fallback
app.post("/api/ai/assistant/stream", async (req, res) => {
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
    const systemInstruction = buildAiAssistantContext(prompt, language, context);
    const contents = buildAiContents(prompt, history);

    const now = Date.now();
    const preferred = DEFAULT_TEXT_MODELS.filter(m => (modelQuotaCooldown.get(m) || 0) <= now);
    const modelsToTry = preferred.length > 0 ? preferred : DEFAULT_TEXT_MODELS;

    let emitted = false;
    let lastErr: any = null;

    for (const model of modelsToTry) {
      if (emitted) break;
      try {
        const config: Record<string, any> = { systemInstruction };
        if (model.startsWith("gemini-4-")) {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
        }
        const stream = await withGeminiRetry(() =>
          ai.models.generateContentStream({
            model,
            contents,
            config,
          })
        );

        for await (const chunk of stream) {
          const textChunk = chunk.text;
          if (textChunk) {
            emitted = true;
            res.write(`data: ${JSON.stringify({ chunk: textChunk })}\n\n`);
          }
        }
        if (emitted) break;
      } catch (err: any) {
        lastErr = err;
        const msg = String(err?.message || "");
        if (!emitted && (err?.status === 429 || err?.status === 404 || err?.status === 503 || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("UNAVAILABLE"))) {
          if (err?.status === 429 || msg.includes("RESOURCE_EXHAUSTED")) {
            const cooldownMs = isDailyQuotaExhausted(err) ? 10 * 60 * 1000 : 60 * 1000;
            modelQuotaCooldown.set(model, Date.now() + cooldownMs);
          }
          continue;
        }
        throw err;
      }
    }

    if (!emitted) {
      if (lastErr) {
        const { message } = formatAiError(lastErr);
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      } else {
        res.write(`data: ${JSON.stringify({ error: "AI returned an empty response. Please rephrase your question." })}\n\n`);
      }
    } else {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    }
    res.end();
  } catch (err: any) {
    console.error("AI Assistant Stream Error:", err);
    const { message } = formatAiError(err);
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.end();
  }
});

// AI Assistant Standard JSON Endpoint using @google/genai with automatic model fallback
app.post("/api/ai/assistant", async (req, res) => {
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
    const systemInstruction = buildAiAssistantContext(prompt, language, context);
    const contents = buildAiContents(prompt, history);

    const response = await generateTextWithModelFallback(
      ai,
      contents,
      systemInstruction,
      DEFAULT_TEXT_MODELS
    );

    const replyText = response.text;
    if (!replyText) {
      return res.status(502).json({ error: "AI returned an empty response. Please rephrase your question." });
    }

    res.json({ text: replyText });
  } catch (err: any) {
    console.error("AI Assistant Error:", err);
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
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) {
      return res.status(502).json({ error: "PIN code lookup service is temporarily unavailable." });
    }
    const data = await resp.json() as any[];
    const first = Array.isArray(data) ? data[0] : null;
    if (!first || first.Status !== "Success" || !Array.isArray(first.PostOffice) || first.PostOffice.length === 0) {
      return res.status(404).json({ error: `No postal record found for PIN ${pin}.` });
    }
    const po = first.PostOffice[0];
    res.json({
      pin,
      postOffice: po.Name,
      block: po.Block || po.Taluk || "",
      district: po.District,
      state: po.State
    });
  } catch {
    res.status(502).json({ error: "Unable to verify PIN code right now. Searching by entered PIN directly." });
  }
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

httpServer.on("upgrade", (request, socket, head) => {
  try {
    const reqUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
    if (reqUrl.pathname === "/api/live-translate") {
      liveTranslateWss.handleUpgrade(request, socket, head, (ws) => {
        liveTranslateWss.emit("connection", ws, request);
      });
    }
  } catch {
    socket.destroy();
  }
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
