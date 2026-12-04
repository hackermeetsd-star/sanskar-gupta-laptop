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

export type AiUiActionType =
  | 'navigate'
  | 'open_directory'
  | 'open_document'
  | 'open_office_finder'
  | 'open_scheme_office_finder'
  | 'show_inline_office_map'
  | 'open_appointment_booking'
  | 'open_scheme_detail'
  | 'open_notifications'
  | 'open_language';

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

export interface SelectedOffice {
  id: string;
  name: string;
  address: string;
  phone?: string;
  lat: number;
  lng: number;
  distanceKm?: number;
  hours?: string;
  website?: string;
  googleMapsUri?: string;
  department?: string;
  officeTypeLabel?: string;
  services?: string[];
  schemeId?: string;
  schemeTitle?: string;
  documentId?: string;
  documentName?: string;
  state?: string;
  district?: string;
  pinCode?: string;
}

export interface UserLocationContext {
  state?: string;
  district?: string;
  city?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
  source?: 'gps' | 'pin' | 'manual' | 'profile';
  label?: string;
}

export interface OfficeAppointment {
  id: string;
  booking_ref: string;
  user_id?: string | null;
  purpose_type: 'scheme' | 'document' | 'general';
  scheme_id?: string | null;
  scheme_title?: string | null;
  document_id?: string | null;
  document_name?: string | null;
  department: string;
  office_name: string;
  office_address: string;
  office_phone?: string | null;
  office_lat?: number | null;
  office_lng?: number | null;
  office_place_id?: string | null;
  applicant_name: string;
  applicant_phone: string;
  applicant_email?: string | null;
  preferred_date: string;
  preferred_slot: string;
  notes?: string | null;
  status: 'Confirmed' | 'Rescheduled' | 'Cancelled' | 'Completed';
  created_at: string;
  updated_at: string;
}

export interface CitizenNotification {
  id: string;
  user_id?: string | null;
  type: 'appointment' | 'scheme' | 'deadline' | 'system';
  title: string;
  message: string;
  related_tab?: string;
  related_id?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface CitizenUser {
  id: string;
  full_name: string;
  email: string;
  state: string;
  district: string;
  age: number | null;
  gender: string;
  category: string;
  occupation: string;
  annual_income: number | null;
  created_at: string;
}

export type AiEligibilityStatus =
  | 'Eligibility Confirmed'
  | 'Potentially Eligible'
  | 'More Info Required'
  | 'Not Eligible';

export interface AiSchemeCardItem {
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
  income_limit_text?: string;
  eligibility_summary?: string;
  min_age?: number;
  max_age?: number;
  gender_req?: string;
  category_req?: string;
  occupation_req?: string;
  documents: string[];
  application_process?: string;
  application_start_date?: string;
  application_end_date?: string;
  application_status?: string;
  official_link: string;
  official_source?: string;
  last_verified: string;
  relevant_office_type?: string;
  match_status?: AiEligibilityStatus;
  match_reasons?: string[];
  missing_criteria?: string[];
}

export interface AiDocumentCardItem {
  id: string;
  name: string;
  category: string;
  what_is_it: string;
  why_required: string;
  eligibility: string;
  required_documents: string[];
  online_steps: string[];
  offline_steps: string[];
  fees: string;
  processing_time: string;
  tracking_info: string;
  correction_steps: string[];
  renewal_steps: string[];
  department: string;
  helpline: string;
  official_website: string;
  last_verified: string;
  office_type?: string;
  state_procedure?: {
    state_name: string;
    portal_name: string;
    portal_url: string;
    state_fees?: string;
    state_processing_time?: string;
    office_finder_info?: string;
  } | null;
}

export type AiStructuredBlock =
  | {
      kind: 'scheme_list';
      title: string;
      subtitle?: string;
      totalMatched: number;
      page: number;
      limit: number;
      hasMore: boolean;
      searchArgs: Record<string, any>;
      schemes: AiSchemeCardItem[];
    }
  | {
      kind: 'eligibility_report';
      profileSummary: Record<string, any>;
      missingQuestions: string[];
      counts: {
        eligible: number;
        potentiallyEligible: number;
        moreInfoRequired: number;
        notEligible: number;
      };
      eligible: AiSchemeCardItem[];
      potentiallyEligible: AiSchemeCardItem[];
      moreInfoRequired: AiSchemeCardItem[];
      notEligibleSample: AiSchemeCardItem[];
    }
  | {
      kind: 'scheme_comparison';
      schemes: AiSchemeCardItem[];
    }
  | {
      kind: 'document_guide';
      document: AiDocumentCardItem;
    }
  | {
      kind: 'application_guide';
      scheme: AiSchemeCardItem;
      officeType: string;
      prepTips: string[];
      verificationInfo: string;
      statusTrackingInfo: string;
      rejectionResolutionTips: string[];
    }
  | {
      kind: 'scheme_updates';
      syncInfo: {
        totalSchemes: number;
        openCount: number;
        closedCount: number;
        upcomingCount: number;
        closingSoonCount: number;
        lastSyncedAt: string;
      };
      updates: AiSchemeCardItem[];
    };
