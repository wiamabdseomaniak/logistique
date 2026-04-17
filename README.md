# Sponsorship Management Platform

A production-ready full-stack Sponsorship Management Platform with a Logistics Dashboard built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

## Features

- **Dashboard Overview**: View comprehensive analytics and KPIs
- **Sponsorship Requests**: Manage incoming requests with accept/reject actions
- **Contracts Management**: Track sponsorship contracts
- **Deliverables Tracking**: Monitor deliverables with progress bars
- **Payments Tracking**: Track payment status and history
- **Logistics Dashboard**: Central hub for all sponsorship operations
- **Authentication**: Supabase Auth integration (optional)

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Deployment**: Vercel

## Project Structure

```
├── app/
│   ├── auth/
│   │   ├── login/
│   │   └── signup/
│   ├── dashboard/
│   │   ├── contracts/
│   │   ├── deliverables/
│   │   ├── logistique/
│   │   ├── payments/
│   │   ├── requests/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── actions.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── DataTable.tsx
│   ├── Header.tsx
│   ├── ProgressBar.tsx
│   ├── Sidebar.tsx
│   ├── StatCard.tsx
│   └── StatusBadge.tsx
├── lib/
│   ├── supabaseClient.ts
│   └── supabaseServer.ts
├── types/
│   └── index.ts
├── supabase/
│   └── schema.sql
├── middleware.ts
├── .env.example
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vercel.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd logistique
```

2. Install dependencies:
```bash
npm install
```

3. Copy the environment file:
```bash
cp .env.example .env.local
```

4. Add your Supabase credentials to `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Set up the database:
   - Go to your Supabase dashboard
   - Navigate to SQL Editor
   - Run the schema from `supabase/schema.sql`

6. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Deployment to Vercel

1. Push your code to GitHub

2. Connect your repository to Vercel

3. Add environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. Deploy!

## Database Schema

The database includes the following tables:

- `profiles` - User profiles and roles
- `clubs` - Club information
- `sponsors` - Sponsor information
- `sponsorship_requests` - Sponsorship requests
- `contracts` - Sponsorship contracts
- `deliverables` - Contract deliverables
- `payments` - Payment records
- `notifications` - User notifications

See `supabase/schema.sql` for the complete schema with relationships, indexes, and RLS policies.

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key |

## Features Breakdown

### Dashboard Overview
- Total active contracts count
- Total sponsors count
- Total revenue
- Deliverables completion rate
- Recent requests table
- Quick actions

### Sponsorship Requests
- Table with club, sponsor, status, date
- Accept/Reject actions using Server Actions
- Status filtering

### Contracts Management
- Full contract details
- Sponsor and club information
- Amount and dates
- Status tracking

### Deliverables Tracking
- Progress bars for each deliverable
- Status updates (Pending → In Progress → Completed)
- Type categorization (Social Media, Logo Placement, Events)

### Payments Tracking
- Payment status (Paid, Pending, Overdue)
- Amount tracking
- Due date management

## License

MIT
