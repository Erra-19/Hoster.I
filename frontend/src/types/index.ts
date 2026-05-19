export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  role: 'admin' | 'client';
  nim: string | null;
  is_nim_verified: boolean;
  phone: string | null;
  created_at: string;
}

export interface Plan {
  id: number;
  name: string;
  slug: string;
  description: string;
  price_monthly: number;
  original_price: number;
  final_price: number;
  discount_active: boolean;
  max_sites: number;
  max_databases: number;
  storage_gb: number;
  is_active: boolean;
}

export interface Subscription {
  id: number;
  user_id: number;
  plan_id: number;
  status: 'pending' | 'active' | 'suspended' | 'expired';
  started_at: string;
  expired_at: string;
  plan?: Plan;
}

export interface HostedSite {
  id: number;
  user_id: number;
  subdomain: string | null;
  custom_domain: string | null;
  container_name: string | null;
  nginx_port: number | null;
  db_name: string | null;
  db_user: string | null;
  db_password: string | null;
  status: 'pending' | 'building' | 'active' | 'suspended' | 'failed';
  storage_used_mb: number;
  domain: string;
  subscription?: Subscription;
  created_at: string;
}

export interface Order {
  id: number;
  user_id: number;
  plan_id: number;
  amount: number;
  discount_amount: number;
  final_amount: number;
  nim_discount_applied: boolean;
  xendit_invoice_url: string | null;
  status: 'pending' | 'waiting_confirmation' | 'confirmed' | 'paid' | 'failed' | 'expired';
  activation_code: string | null;
  paid_at: string | null;
  plan?: Plan;
  created_at: string;
}
