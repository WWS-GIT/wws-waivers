// Type definitions for Wharfside Watersports Waiver System

export interface BoatType {
  id: number;
  name: string;
  capacity: number;
  waiver_template: string;
  active: boolean;
  created_at: Date;
}

export interface Question {
  id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  active: boolean;
  created_at: Date;
  boat_type_ids?: number[];
}

export type SessionStatus = 'started' | 'video_complete' | 'quiz_passed' | 'insurance_complete' | 'waivers_complete';

export interface WaiverSession {
  id: string; // UUID
  boat_type_id: number;
  captain_first_name: string;
  captain_last_name: string;
  guest_count: number;
  original_guest_count?: number;
  guest_count_adjusted: boolean;
  guest_adjustment_reason?: string;
  video_completed: boolean;
  video_completed_at?: Date;
  quiz_score?: number;
  quiz_attempts: number;
  quiz_passed: boolean;
  quiz_completed_at?: Date;
  insurance_completed: boolean;
  insurance_completed_at?: Date;
  insurance_accepted: boolean;
  insurance_cost?: number | string;
  insurance_deductible?: number | string;
  status: SessionStatus;
  created_at: Date;
  expires_at?: Date;
  advance_token?: string;
}

export interface DamageItem {
  id: number;
  boat_type_id: number;
  item_name: string;
  price: number | string; // PostgreSQL DECIMAL returns as string
  display_order: number;
  active: boolean;
  created_at: Date;
}

export interface InsuranceOption {
  id: number;
  boat_type_id: number;
  insurance_cost: number | string; // PostgreSQL DECIMAL returns as string
  deductible: number | string; // PostgreSQL DECIMAL returns as string
  description?: string;
  created_at: Date;
  updated_at: Date;
}

export interface WaiverSignature {
  id: number;
  session_id: string;
  guest_number: number;
  full_name: string;
  signature_data: string;
  signed_at: Date;
  ip_address?: string;
}

export interface Config {
  key: string;
  value: string;
  description?: string;
  updated_at: Date;
}

// API Request/Response Types

export interface CreateSessionRequest {
  captain_first_name: string;
  captain_last_name: string;
  guest_count: number;
  boat_type_id: number;
  advance_token?: string;
}

export interface CreateSessionResponse {
  session_id: string;
  status: SessionStatus;
}

export interface QuizQuestion {
  id: number;
  question_text: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
}

export interface QuizSubmission {
  session_id: string;
  answers: Record<number, 'A' | 'B' | 'C' | 'D'>; // question_id -> answer
}

export interface QuizResult {
  score: number;
  passed: boolean;
  correct_answers: number;
  total_questions: number;
  can_retry: boolean;
}

export interface SignatureSubmission {
  session_id: string;
  guest_number: number;
  full_name: string;
  signature_data: string;
}

export interface SendAdvanceLinkRequest {
  captain_first_name: string;
  captain_last_name: string;
  guest_count: number;
  boat_type_id: number;
  email?: string;
  phone?: string;
}

export interface WaiverSearchParams {
  start_date?: string;
  end_date?: string;
  captain_name?: string;
  boat_type_id?: number;
  page?: number;
  limit?: number;
}

export interface WaiverSearchResult {
  sessions: WaiverSessionWithDetails[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface WaiverSessionWithDetails extends WaiverSession {
  boat_type_name: string;
  signatures_count: number;
}

// Admin Types

export interface AdminStats {
  today_count: number;
  week_count: number;
  month_count: number;
  total_count: number;
}

export interface QuestionFormData {
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  active: boolean;
}

export interface BoatTypeFormData {
  name: string;
  capacity: number;
  waiver_template: string;
  active: boolean;
}

export interface ConfigUpdate {
  youtube_video_url?: string;
  passing_score?: string;
  questions_per_quiz?: string;
  admin_password?: string;
}

export interface DamageItemFormData {
  item_name: string;
  price: number;
  display_order: number;
  active: boolean;
}

export interface InsuranceOptionFormData {
  insurance_cost: number;
  deductible: number;
  description?: string;
}

export interface InsuranceAcceptanceSubmission {
  session_id: string;
  accepted: boolean;
  insurance_cost: number;
  deductible: number;
}
