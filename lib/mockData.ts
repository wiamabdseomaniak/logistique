export const mockData = {
  stats: {
    activeContracts: 12,
    totalSponsors: 8,
    totalRevenue: 2450000,
    deliverableCompletionRate: 78,
  },
  sponsors: [
    { id: "1", name: "Nike Inc", industry: "Sportswear", contact_email: "nike@example.com", created_at: new Date().toISOString() },
    { id: "2", name: "Adidas", industry: "Sportswear", contact_email: "adidas@example.com", created_at: new Date().toISOString() },
    { id: "3", name: "Red Bull", industry: "Beverages", contact_email: "redbull@example.com", created_at: new Date().toISOString() },
    { id: "4", name: "Coca-Cola", industry: "Beverages", contact_email: "coca@example.com", created_at: new Date().toISOString() },
  ],
  clubs: [
    { id: "1", name: "FC Barcelona", sport: "Football", created_at: new Date().toISOString() },
    { id: "2", name: "Real Madrid", sport: "Football", created_at: new Date().toISOString() },
    { id: "3", name: "Manchester United", sport: "Football", created_at: new Date().toISOString() },
  ],
  requests: [
    { id: "1", club_id: "1", sponsor_id: "1", status: "pending", message: "Interested in sponsoring your club", created_at: new Date().toISOString(), club: { name: "FC Barcelona" }, sponsor: { name: "Nike Inc" } },
    { id: "2", club_id: "2", sponsor_id: "2", status: "accepted", message: "Partnership proposal", created_at: new Date(Date.now() - 86400000).toISOString(), club: { name: "Real Madrid" }, sponsor: { name: "Adidas" } },
    { id: "3", club_id: "3", sponsor_id: "3", status: "pending", message: "Energy drink sponsorship", created_at: new Date(Date.now() - 172800000).toISOString(), club: { name: "Manchester United" }, sponsor: { name: "Red Bull" } },
    { id: "4", club_id: "1", sponsor_id: "4", status: "rejected", message: "Beverage partnership", created_at: new Date(Date.now() - 259200000).toISOString(), club: { name: "FC Barcelona" }, sponsor: { name: "Coca-Cola" } },
  ],
  contracts: [
    { id: "1", sponsor_id: "1", club_id: "1", title: "Main Kit Sponsor", amount: 5000000, start_date: "2024-01-01", end_date: "2026-06-30", status: "active", created_at: new Date().toISOString(), sponsor: { name: "Nike Inc", industry: "Sportswear" }, club: { name: "FC Barcelona", sport: "Football" } },
    { id: "2", sponsor_id: "2", club_id: "2", title: "Technical Partner", amount: 3500000, start_date: "2024-01-01", end_date: "2025-12-31", status: "active", created_at: new Date().toISOString(), sponsor: { name: "Adidas", industry: "Sportswear" }, club: { name: "Real Madrid", sport: "Football" } },
    { id: "3", sponsor_id: "3", club_id: "3", title: "Energy Drink Sponsor", amount: 2000000, start_date: "2023-06-01", end_date: "2024-05-31", status: "expired", created_at: new Date().toISOString(), sponsor: { name: "Red Bull", industry: "Beverages" }, club: { name: "Manchester United", sport: "Football" } },
  ],
  deliverables: [
    { id: "1", contract_id: "1", type: "social_media", title: "Instagram Post", description: "Post featuring Nike products", status: "in_progress", progress: 50, due_date: "2024-03-15", created_at: new Date().toISOString(), contract: { title: "Main Kit Sponsor", club: { name: "FC Barcelona" } } },
    { id: "2", contract_id: "1", type: "logo_placement", title: "Stadium Banner", description: "Logo on main banner", status: "completed", progress: 100, due_date: "2024-02-01", completed_at: new Date().toISOString(), created_at: new Date().toISOString(), contract: { title: "Main Kit Sponsor", club: { name: "FC Barcelona" } } },
    { id: "3", contract_id: "1", type: "event", title: "Press Conference", description: "Joint press conference", status: "completed", progress: 100, due_date: "2024-01-15", completed_at: new Date().toISOString(), created_at: new Date().toISOString(), contract: { title: "Main Kit Sponsor", club: { name: "FC Barcelona" } } },
    { id: "4", contract_id: "2", type: "social_media", title: "Twitter Campaign", description: "Social media campaign", status: "pending", progress: 0, due_date: "2024-04-01", created_at: new Date().toISOString(), contract: { title: "Technical Partner", club: { name: "Real Madrid" } } },
    { id: "5", contract_id: "2", type: "logo_placement", title: "Training Kit", description: "Logo on training kits", status: "in_progress", progress: 75, due_date: "2024-03-20", created_at: new Date().toISOString(), contract: { title: "Technical Partner", club: { name: "Real Madrid" } } },
  ],
  payments: [
    { id: "1", contract_id: "1", sponsor_id: "1", amount: 2500000, currency: "USD", status: "paid", due_date: "2024-01-15", paid_at: new Date().toISOString(), created_at: new Date().toISOString(), sponsor: { name: "Nike Inc" }, contract: { title: "Main Kit Sponsor" } },
    { id: "2", contract_id: "1", sponsor_id: "1", amount: 2500000, currency: "USD", status: "pending", due_date: "2024-07-15", created_at: new Date().toISOString(), sponsor: { name: "Nike Inc" }, contract: { title: "Main Kit Sponsor" } },
    { id: "3", contract_id: "2", sponsor_id: "2", amount: 1750000, currency: "USD", status: "paid", due_date: "2024-01-01", paid_at: new Date().toISOString(), created_at: new Date().toISOString(), sponsor: { name: "Adidas" }, contract: { title: "Technical Partner" } },
    { id: "4", contract_id: "2", sponsor_id: "2", amount: 1750000, currency: "USD", status: "pending", due_date: "2024-07-01", created_at: new Date().toISOString(), sponsor: { name: "Adidas" }, contract: { title: "Technical Partner" } },
  ],
};
