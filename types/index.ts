export type RequestStatus = 'pending' | 'accepted' | 'rejected';
export type ContractStatus = 'active' | 'expired' | 'terminated';
export type DeliverableStatus = 'pending' | 'in_progress' | 'completed';
export type PaymentStatus = 'pending' | 'paid';
export type DeliverableType = 'social_media' | 'logo_placement' | 'event';
export type UserRole = 'admin' | 'club' | 'sponsor';

export interface Club {
  id: string;
  name: string;
  sport: string;
  logo_url?: string;
  created_at: string;
}

export interface Sponsor {
  id: string;
  name: string;
  industry: string;
  logo_url?: string;
  contact_email: string;
  created_at: string;
}

export interface SponsorshipRequest {
  id: string;
  club_id: string;
  sponsor_id: string;
  status: RequestStatus;
  message?: string;
  created_at: string;
  club?: Club;
  sponsor?: Sponsor;
}

export interface Contract {
  id: string;
  sponsor_id: string;
  club_id: string;
  amount: number;
  start_date: string;
  end_date: string;
  status: ContractStatus;
  created_at: string;
  sponsor?: Sponsor;
  club?: Club;
}

export interface Deliverable {
  id: string;
  contract_id: string;
  type: DeliverableType;
  title: string;
  description?: string;
  status: DeliverableStatus;
  due_date: string;
  completed_at?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  contract_id: string;
  sponsor_id: string;
  amount: number;
  status: PaymentStatus;
  due_date: string;
  paid_at?: string;
  created_at: string;
  sponsor?: Sponsor;
  contract?: Contract;
}

export interface DashboardStats {
  activeContracts: number;
  totalSponsors: number;
  totalRevenue: number;
  deliverableCompletionRate: number;
}
