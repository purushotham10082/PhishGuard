// ─── Enums ────────────────────────────────────────────────
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type Verdict   = 'legitimate' | 'phishing';

// ─── Feature extraction result ────────────────────────────
export interface ExtractedFeatures {
  url_count: number;
  suspicious_url_count: number;
  urls: string[];
  suspicious_keywords: string[];
  keyword_count: number;
  email_length: number;
  capital_ratio: number;
  special_char_count: number;
  has_html: boolean;
  has_attachments: boolean;
  sender_domain: string | null;
  subject: string | null;
}

// ─── ML explanation indicator ─────────────────────────────
export interface PhishingIndicator {
  feature: string;
  value: string | number;
  severity: 'low' | 'medium' | 'high';
  description: string;
}

// ─── Full scan result from API ────────────────────────────
export interface ScanResult {
  id: string;
  verdict: Verdict;
  confidence: number;       // 0–1
  risk_score: number;       // 0–100
  risk_level: RiskLevel;
  features: ExtractedFeatures;
  indicators: PhishingIndicator[];
  explanation: string;
  processing_time_ms: number;
  scanned_at: string;       // ISO timestamp
  email_preview: string;    // first 300 chars
}

// ─── History item (stored locally) ───────────────────────
export interface ScanHistoryItem {
  id: string;
  verdict: Verdict;
  confidence: number;
  risk_score: number;
  risk_level: RiskLevel;
  email_preview: string;
  subject: string | null;
  scanned_at: string;
  processing_time_ms: number;
}

// ─── API request payload ──────────────────────────────────
export interface AnalyzeRequest {
  content: string;
  source: 'paste' | 'txt' | 'eml';
  filename?: string;
}

// ─── Dashboard stats ──────────────────────────────────────
export interface DashboardStats {
  total_scans: number;
  phishing_count: number;
  legitimate_count: number;
  avg_risk_score: number;
  accuracy: number;
  scans_today: number;
  scans_this_week: number;
}

// ─── Model evaluation metrics ─────────────────────────────
export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  confusion_matrix: [[number, number], [number, number]];
  feature_importance: { feature: string; importance: number }[];
  training_samples: number;
  test_samples: number;
  model_version: string;
  trained_at: string;
}

// ─── Chart data shapes ────────────────────────────────────
export interface TimeSeriesPoint {
  date: string;
  phishing: number;
  legitimate: number;
  total: number;
}

export interface FeatureBarData {
  feature: string;
  value: number;
  fill: string;
}
