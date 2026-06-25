# ContractGuard

AI-powered contract risk analyzer for freelancers, startup founders, and small business owners.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth (email + Google OAuth)
- **AI:** Groq (Llama 3.3 70B by default)
- **Payments:** Stripe
- **Email:** Resend
- **Analytics:** PostHog
- **Error Tracking:** Sentry

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

### 3. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the SQL in `supabase/schema.sql` in the SQL Editor
3. Enable Google OAuth in Authentication > Providers
4. Add your Supabase URL and keys to `.env.local`

### 4. Set up Groq

1. Create an API key at [console.groq.com](https://console.groq.com)
2. Add to `.env.local`:

```bash
GROQ_API_KEY=gsk_...
GROQ_MODEL=llama-3.3-70b-versatile   # optional; this is the default
```

Other models you can try: `llama-3.1-70b-versatile`, `openai/gpt-oss-120b`, `mixtral-8x7b-32768`.

### 5. Set up Stripe

1. Create products for Pro ($29/mo) and Team ($99/mo) in Stripe Dashboard
2. Add price IDs to `.env.local`
3. Set up webhook endpoint: `https://yourdomain.com/api/stripe/webhook`

### 6. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
  page.tsx          # Landing page
  analyze/          # Contract analyzer
  dashboard/        # User dashboard
  compare/          # Contract comparison
  login/ signup/    # Auth pages
  pricing/          # Pricing page
  settings/         # User settings
  privacy/ terms/   # Legal pages
  api/              # API routes
components/
  analysis/         # Risk gauge, clause cards, etc.
  upload/           # File upload components
  dashboard/        # Dashboard components
  marketing/        # Landing page sections
lib/
  groq.ts           # Groq API
  prompts.ts        # AI prompt system
  pdf-parser.ts     # PDF/DOCX extraction
  chunker.ts        # Long contract handling
  supabase/         # Database clients
  stripe.ts         # Payment integration
  email.ts          # Resend emails
types/
  analysis.ts       # TypeScript interfaces
```

## Deployment

Deploy to Vercel:

1. Push to GitHub
2. Import in Vercel
3. Add all environment variables
4. Deploy

## Disclaimer

ContractGuard is not a law firm and does not provide legal advice. Always consult a qualified attorney before signing important contracts.
