export interface VerificationDetail {
  domain: string | null;
  domain_exists: boolean;
  ssl_valid: boolean;
  mx_records_valid: boolean;
  is_free_email_provider: boolean;
  domain_risk_score: number;
  notes: string;
}

export interface JobScanResponse {
  job_id: number;
  title: string;
  company_name: string;
  nlp_scam_probability: number;
  domain_risk_score: number;
  overall_risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  summary: string;
  red_flags: string[];
  green_flags: string[];
  recommendation: string;
  verification: VerificationDetail;
  created_at: string;
}

export interface JobHistoryItem {
  job_id: number;
  title: string;
  company_name: string;
  location: string | null;
  overall_risk_score: number;
  risk_level: string;
  created_at: string;
}

export interface DashboardStats {
  total_scans: number;
  high_risk_frauds: number;
  verified_safe_jobs: number;
  average_risk_score: number;
  companies_tracked: number;
  registered_users: number;
}

export interface UserProfile {
  id: number;
  full_name: string;
  email: string;
  role: string;
  avatar_url?: string | null;
  headline?: string | null;
  bio?: string | null;
  created_at?: string;
}