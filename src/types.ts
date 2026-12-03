export interface SchemeTranslationContent {
  _level?: 'card' | 'full';
  title?: string;
  department?: string;
  type?: string;
  state_applicability?: string;
  category?: string;
  subcategory?: string;
  description?: string;
  benefits?: string;
  financial_amount?: string;
  eligibility_summary?: string;
  income_limit_text?: string;
  gender_req?: string;
  occupation_req?: string;
  category_req?: string;
  education_req?: string;
  beneficiary_groups?: string[];
  documents?: string[];
  application_process?: string;
  application_start_date?: string;
  application_end_date?: string;
  application_status?: string;
  deadline_alert?: string;
  faqs?: { q: string; a: string }[];
}

export interface Scheme {
  id: string;
  title: string;
  name_hi?: string | null;
  department: string;
  type: 'Central' | 'State';
  state_applicability: string;
  category: string;
  subcategory?: string;
  description: string;
  benefits: string;
  financial_amount?: string;
  beneficiary_groups?: string[];
  income_limit_text?: string;
  min_age: number;
  max_age: number;
  min_income: number;
  max_income: number;
  gender_req: string;
  category_req: string;
  occupation_req: string;
  max_land_acres: number;
  min_land_acres: number;
  education_req: string;
  documents: string[];
  official_link: string;
  offline_process?: string;
  application_process?: string;
  last_verified: string;
  status: string;
  evaluation_reasons?: string[];
  eligibility_summary?: string;
  application_start_date?: string;
  application_end_date?: string;
  application_status?: 'Open' | 'Closed' | 'Upcoming' | 'Closing Soon';
  official_source?: string;
  faqs?: { q: string; a: string }[];
  deadline_alert?: string;
  translations?: Record<string, SchemeTranslationContent>;
}

export interface SchemeStats {
  total: number;
  central: number;
  states: number;
  states_count: number;
  categories_count: number;
  documents_total: number;
  byCategory?: Record<string, number>;
  byState?: Record<string, number>;
}

export interface PaginatedSchemesResponse {
  items: Scheme[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserProfile {
  age: number;
  state: string;
  district: string;
  residence_type: 'Rural' | 'Urban';
  gender: string;
  marital_status: string;
  annual_income: number;
  category: string;
  occupation: string;
  land_ownership_acres: number;
  education_level: string;
}

export interface EligibilityResults {
  eligible: Scheme[];
  likely_eligible: Scheme[];
  more_info_required: Scheme[];
  not_eligible: Scheme[];
}

export interface SavedScheme {
  id: string;
  scheme_id: string;
  status: 'Interested' | 'Documents Pending' | 'Ready to Apply' | 'Applied' | 'Under Review' | 'Approved' | 'Rejected';
  reference_number?: string;
  notes?: string;
  updated_at: string;
  title: string;
  name_hi?: string | null;
  category?: string;
  department: string;
  type: 'Central' | 'State';
  state_applicability: string;
  benefits: string;
  financial_amount?: string;
  official_link: string;
  translations?: Record<string, SchemeTranslationContent>;
}

export type DocumentCategory =
  | 'Identity Documents'
  | 'Certificates'
  | 'Family Documents'
  | 'Land & Property'
  | 'Education'
  | 'Employment'
  | 'Banking & Finance'
  | 'Health'
  | 'Legal'
  | 'Vehicle'
  | 'Business'
  | 'Agriculture'
  | 'Social Welfare'
  | 'Other Central & State Documents';

export interface DocumentFAQ {
  q: string;
  a: string;
}

export interface DocumentStepperStep {
  title: string;
  desc: string;
}

export interface DocumentChecklistItem {
  label: string;
  mandatory: boolean;
  alternatives?: string[];
  note?: string;
}

export interface DocumentApplicantCategoryDoc {
  applicant_category: string;
  documents: string;
}

export interface DocumentTranslationContent {
  name?: string;
  category?: string;
  short_summary?: string;
  what_is_it?: string;
  why_required?: string;
  eligibility?: string;
  min_age_requirement?: string;
  required_documents?: string[];
  checklist_items?: DocumentChecklistItem[];
  identity_proof_reqs?: string[];
  address_proof_reqs?: string[];
  dob_proof_reqs?: string[];
  additional_category_docs?: DocumentApplicantCategoryDoc[];
  online_steps?: string[];
  offline_steps?: string[];
  fees?: string;
  processing_time?: string;
  appointment_info?: string;
  tracking_info?: string;
  download_procedure?: string;
  correction_steps?: string[];
  renewal_steps?: string[];
  duplicate_steps?: string[];
  common_mistakes?: string[];
  department?: string;
  grievance_info?: string;
  official_source_name?: string;
  applicable_jurisdiction?: string;
  requirements_source?: string;
  video_title?: string;
  video_description?: string;
  faqs?: DocumentFAQ[];
  stepper_steps?: DocumentStepperStep[];
}

export interface DocumentStateProcedure {
  id: string;
  document_id: string;
  state_name: string;
  district_name: string;
  portal_name: string;
  portal_url: string;
  state_fees: string;
  state_processing_time: string;
  state_online_steps: string[];
  state_offline_steps: string[];
  required_docs_override: string[];
  appointment_available: boolean;
  appointment_url?: string;
  office_finder_info: string;
  last_verified: string;
}

export interface DocumentGuide {
  id: string;
  slug: string;
  name: string;
  category: DocumentCategory | string;
  short_summary: string;
  what_is_it: string;
  why_required: string;
  eligibility: string;
  min_age_requirement?: string;
  required_documents: string[];
  checklist_items?: DocumentChecklistItem[];
  identity_proof_reqs?: string[];
  address_proof_reqs?: string[];
  dob_proof_reqs?: string[];
  additional_category_docs?: DocumentApplicantCategoryDoc[];
  online_steps: string[];
  offline_steps: string[];
  official_website: string;
  fees: string;
  processing_time: string;
  appointment_info: string;
  appointment_url?: string;
  tracking_info: string;
  tracking_url?: string;
  download_procedure?: string;
  correction_steps: string[];
  renewal_steps: string[];
  duplicate_steps: string[];
  common_mistakes?: string[];
  department: string;
  helpline: string;
  grievance_info: string;
  official_source_name?: string;
  applicable_jurisdiction?: string;
  requirements_source?: string;
  purpose_keywords?: string[];
  sample_type: string;
  sample_image_url?: string;
  video_tutorial_url?: string;
  video_title?: string;
  video_language?: string;
  video_description?: string;
  download_form_url?: string;
  office_finder_url?: string;
  office_search_query?: string;
  office_services?: string[];
  faqs?: DocumentFAQ[];
  is_state_dependent: boolean;
  is_popular: boolean;
  is_recently_updated: boolean;
  verification_status: 'Verified' | 'Verification Pending';
  last_verified: string;
  translations: Record<string, DocumentTranslationContent>;
  state_procedures?: DocumentStateProcedure[];
  active_state_procedure?: DocumentStateProcedure | null;
}

export interface StatePortalInfo {
  state: string;
  type: 'State' | 'Union Territory';
  portalName: string;
  portalUrl: string;
  kendraName: string;
  districts: string[];
  feeNote: string;
  timelineNote: string;
}

