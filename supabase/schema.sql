-- =====================================================
-- SPONSORSHIP MANAGEMENT PLATFORM - DATABASE SCHEMA
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- USERS & AUTHENTICATION
-- =====================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  role USER_ROLE NOT NULL DEFAULT 'club',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TYPE USER_ROLE AS ENUM ('admin', 'club', 'sponsor');

-- =====================================================
-- CLUBS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.clubs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  sport TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  website TEXT,
  social_links JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- SPONSORS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.sponsors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  website TEXT,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  social_links JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- SPONSORSHIP REQUESTS
-- =====================================================

CREATE TYPE REQUEST_STATUS AS ENUM ('pending', 'accepted', 'rejected');

CREATE TABLE IF NOT EXISTS public.sponsorship_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  club_id UUID REFERENCES public.clubs(id) ON DELETE CASCADE NOT NULL,
  sponsor_id UUID REFERENCES public.sponsors(id) ON DELETE CASCADE NOT NULL,
  status REQUEST_STATUS NOT NULL DEFAULT 'pending',
  message TEXT,
  proposed_amount DECIMAL(12, 2),
  response_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(club_id, sponsor_id)
);

-- =====================================================
-- CONTRACTS
-- =====================================================

CREATE TYPE CONTRACT_STATUS AS ENUM ('active', 'expired', 'terminated');

CREATE TABLE IF NOT EXISTS public.contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sponsor_id UUID REFERENCES public.sponsors(id) ON DELETE CASCADE NOT NULL,
  club_id UUID REFERENCES public.clubs(id) ON DELETE CASCADE NOT NULL,
  request_id UUID REFERENCES public.sponsorship_requests(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status CONTRACT_STATUS NOT NULL DEFAULT 'active',
  terms TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- DELIVERABLES
-- =====================================================

CREATE TYPE DELIVERABLE_STATUS AS ENUM ('pending', 'in_progress', 'completed');
CREATE TYPE DELIVERABLE_TYPE AS ENUM ('social_media', 'logo_placement', 'event', 'other');

CREATE TABLE IF NOT EXISTS public.deliverables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE NOT NULL,
  type DELIVERABLE_TYPE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status DELIVERABLE_STATUS NOT NULL DEFAULT 'pending',
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  due_date DATE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PAYMENTS
-- =====================================================

CREATE TYPE PAYMENT_STATUS AS ENUM ('pending', 'paid', 'overdue', 'cancelled');

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE NOT NULL,
  sponsor_id UUID REFERENCES public.sponsors(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status PAYMENT_STATUS NOT NULL DEFAULT 'pending',
  due_date DATE NOT NULL,
  paid_at TIMESTAMP WITH TIME ZONE,
  payment_method TEXT,
  transaction_id TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- NOTIFICATIONS
-- =====================================================

CREATE TYPE NOTIFICATION_TYPE AS ENUM ('request', 'contract', 'deliverable', 'payment', 'system');

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type NOTIFICATION_TYPE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_clubs_user_id ON public.clubs(user_id);
CREATE INDEX IF NOT EXISTS idx_sponsors_user_id ON public.sponsors(user_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_club_id ON public.sponsorship_requests(club_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_sponsor_id ON public.sponsorship_requests(sponsor_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_status ON public.sponsorship_requests(status);
CREATE INDEX IF NOT EXISTS idx_contracts_sponsor_id ON public.contracts(sponsor_id);
CREATE INDEX IF NOT EXISTS idx_contracts_club_id ON public.contracts(club_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON public.contracts(status);
CREATE INDEX IF NOT EXISTS idx_deliverables_contract_id ON public.deliverables(contract_id);
CREATE INDEX IF NOT EXISTS idx_deliverables_status ON public.deliverables(status);
CREATE INDEX IF NOT EXISTS idx_payments_contract_id ON public.payments(contract_id);
CREATE INDEX IF NOT EXISTS idx_payments_sponsor_id ON public.payments(sponsor_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_clubs_updated_at BEFORE UPDATE ON public.clubs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sponsors_updated_at BEFORE UPDATE ON public.sponsors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sponsorship_requests_updated_at BEFORE UPDATE ON public.sponsorship_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON public.contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deliverables_updated_at BEFORE UPDATE ON public.deliverables
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate deliverable completion rate
CREATE OR REPLACE FUNCTION get_deliverable_completion_rate(contract_uuid UUID)
RETURNS DECIMAL(5, 2) AS $$
DECLARE
  total_count INTEGER;
  completed_count INTEGER;
  rate DECIMAL(5, 2);
BEGIN
  SELECT COUNT(*), COUNT(*) FILTER (WHERE status = 'completed')
  INTO total_count, completed_count
  FROM deliverables
  WHERE contract_id = contract_uuid;

  IF total_count = 0 THEN
    RETURN 0;
  END IF;

  rate := (completed_count::DECIMAL / total_count::DECIMAL) * 100;
  RETURN ROUND(rate, 2);
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsorship_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Clubs policies
CREATE POLICY "Clubs are viewable by everyone" ON public.clubs
  FOR SELECT USING (true);

CREATE POLICY "Admins can insert clubs" ON public.clubs
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update clubs" ON public.clubs
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Sponsors policies
CREATE POLICY "Sponsors are viewable by everyone" ON public.sponsors
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage sponsors" ON public.sponsors
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Sponsorship requests policies
CREATE POLICY "Requests are viewable by participants" ON public.sponsorship_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.clubs WHERE id = club_id AND user_id = auth.uid()
      UNION
      SELECT 1 FROM public.sponsors WHERE id = sponsor_id AND user_id = auth.uid()
    )
    OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Clubs can create requests" ON public.sponsorship_requests
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.clubs WHERE id = club_id AND user_id = auth.uid())
  );

CREATE POLICY "Sponsors and admins can update requests" ON public.sponsorship_requests
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.sponsors WHERE id = sponsor_id AND user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Contracts policies
CREATE POLICY "Contracts are viewable by participants" ON public.contracts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    OR EXISTS (SELECT 1 FROM public.clubs WHERE id = club_id AND user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.sponsors WHERE id = sponsor_id AND user_id = auth.uid())
  );

-- Deliverables policies
CREATE POLICY "Deliverables are viewable by contract participants" ON public.deliverables
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    OR EXISTS (
      SELECT 1 FROM public.contracts c
      JOIN public.clubs cl ON c.club_id = cl.id
      WHERE c.id = contract_id AND cl.user_id = auth.uid()
    )
  );

CREATE POLICY "Clubs can update their deliverables" ON public.deliverables
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    OR EXISTS (
      SELECT 1 FROM public.contracts c
      JOIN public.clubs cl ON c.club_id = cl.id
      WHERE c.id = contract_id AND cl.user_id = auth.uid()
    )
  );

-- Payments policies
CREATE POLICY "Payments are viewable by participants" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    OR EXISTS (SELECT 1 FROM public.sponsors WHERE id = sponsor_id AND user_id = auth.uid())
  );

-- Notifications policies
CREATE POLICY "Users can view their own notifications" ON public.notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update their own notifications" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

-- =====================================================
-- SEED DATA (Optional - for testing)
-- =====================================================

-- Uncomment to add sample data for development

/*
INSERT INTO public.profiles (id, email, full_name, role) VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin@example.com', 'Admin User', 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'club@example.com', 'FC Barcelona', 'club'),
  ('00000000-0000-0000-0000-000000000003', 'sponsor@example.com', 'Nike Inc', 'sponsor');

INSERT INTO public.clubs (id, user_id, name, sport, description) VALUES
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000002', 'FC Barcelona', 'Football', 'Best club in the world');

INSERT INTO public.sponsors (id, user_id, name, industry, contact_email) VALUES
  ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000003', 'Nike Inc', 'Sportswear', 'partnerships@nike.com');

INSERT INTO public.sponsorship_requests (club_id, sponsor_id, status, message) VALUES
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'pending', 'Interested in sponsoring your club');

INSERT INTO public.contracts (sponsor_id, club_id, title, amount, start_date, end_date, status) VALUES
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Main Kit Sponsor', 5000000.00, '2024-01-01', '2026-06-30', 'active');

INSERT INTO public.deliverables (contract_id, type, title, description, status, due_date) VALUES
  ('33333333-3333-3333-3333-333333333333', 'social_media', 'Instagram Post', 'Post featuring Nike products', 'in_progress', '2024-02-15'),
  ('33333333-3333-3333-3333-333333333333', 'logo_placement', 'Stadium Banner', 'Logo on main banner', 'pending', '2024-03-01'),
  ('33333333-3333-3333-3333-333333333333', 'event', 'Press Conference', 'Joint press conference', 'completed', '2024-01-15');

INSERT INTO public.payments (contract_id, sponsor_id, amount, status, due_date) VALUES
  ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 2500000.00, 'paid', '2024-01-15'),
  ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 2500000.00, 'pending', '2024-07-15');
*/
