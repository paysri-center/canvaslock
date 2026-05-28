
export type LicenseFormatType = 'SIMPLE' | 'STANDARD' | 'PRO';
export type LicenseStatus = 'active' | 'suspended' | 'expired';
export type TransactionStatus = 'pending' | 'success' | 'failed' | 'expired';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  is_super_admin: boolean;
  quota_limit: number;
  quota_used: number;
  project_limit: number;
  created_at: string;
  updated_at: string;
  password?: string; // For mock data
}

export interface Project {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  app_link: string | null;
  webhook_url?: string | null;
  encrypted_source_code: string;
  is_active: boolean;
  max_devices: number;
  created_at: string;
  updated_at: string;
}

export interface License {
  id: string;
  project_id: string;
  license_key: string;
  client_name: string | null;
  client_email: string | null;
  format_type: LicenseFormatType;
  status: LicenseStatus;
  last_accessed: string | null;
  access_count: number;
  max_devices: number;
  expires_at: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  package_name: string;
  amount: number;
  licenses_added: number;
  status: TransactionStatus;
  payment_gateway: 'midtrans' | 'xendit' | 'manual' | null;
  payment_gateway_id: string | null;
  payment_url: string | null;
  paid_at: string | null;
  created_at: string;
  expires_at: string;
}

export interface ActivatedDevice {
  id: string;
  license_id: string;
  device_fingerprint: string;
  activated_at: string;
}

export interface LicenseAccessLog {
  id: string;
  license_id: string;
  ip_address: string | null;
  user_agent: string | null;
  device_fingerprint: string | null;
  success: boolean;
  error_message: string | null;
  accessed_at: string;
}

export interface DashboardStats {
  quotaUsed: number;
  quotaLimit: number;
  quotaAvailable: number;
  totalProjects: number;
  totalLicenses: number;
  activeLicenses: number;
}

export interface TopUpPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
  description: string;
  popular?: boolean;
}

export interface GenerateLicenseRequest {
  projectId: string;
  formatType: LicenseFormatType;
  clientName?: string;
  clientEmail?: string;
}

export interface ProjectWithLicenses extends Project {
    licenses: License[];
}

export interface ProfileWithStats extends Profile {
  projectCount: number;
  licenseCount: number;
  starter_pack_orders: number;
  growth_plan_orders: number;
  pro_tier_orders: number;
}

export interface TransactionWithUser extends Transaction {
    user_full_name: string | null;
    user_email: string;
}

// --- Super Admin Specific Types ---
export interface SuperAdminUserStats {
  totalProjects: { count: number; userCount: number; };
  licensesGenerated: { count: number; quotaPurchased: number; };
  activeLicenses: { count: number; totalGenerated: number; };
  totalQuotaPurchased: { credits: number; userCount: number; };
}

export interface PackageBillingStats {
  revenue: number;
  successCount: number;
  totalCount: number;
}

export interface SuperAdminBillingStats {
  totalRevenue: PackageBillingStats;
  starterPack: PackageBillingStats;
  growthPlan: PackageBillingStats;
  proTier: PackageBillingStats;
}

export interface PaginatedRequest {
    page: number;
    limit: number;
    searchTerm?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    totalPages: number;
    currentPage: number;
}

// --- Mailketing / Email Settings ---
export interface MailketingSettings {
  api_token: string;
  from_name: string;
  from_email: string;
}

export interface EmailTemplate {
  subject: string;
  body: string; // HTML supported
}

export interface EmailTemplatesConfig {
  welcome_email: EmailTemplate;
  reset_password: EmailTemplate;
  purchase_success: EmailTemplate;
  payment_pending: EmailTemplate;
  [key: string]: EmailTemplate; // Allow dynamic indexing
}

// --- WhatsApp Templates ---
export interface WhatsappSettings {
  api_url: string;
  api_key: string;
}

export interface WhatsappTemplate {
  message: string;
  enabled: boolean;
}

export interface WhatsappTemplatesConfig {
  welcome_message: WhatsappTemplate;
  purchase_success: WhatsappTemplate;
  [key: string]: WhatsappTemplate; // Allow dynamic indexing
}
