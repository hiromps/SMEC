# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a SaaS platform for Japanese SME Consultant exam preparation (中小企業診断士試験対策) with AI-powered personalized learning, built with Next.js 14 App Router, TypeScript, and Supabase.

## Development Commands

```bash
# Development with Turbopack (fast refresh)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Architecture & Key Design Patterns

### Directory Structure (Feature-Based Organization)
The project follows a clean architecture with feature-based organization:

- **`src/app/`**: Next.js 14 App Router pages and API routes
  - `(auth)/`: Protected routes requiring authentication
  - `(public)/`: Public routes accessible without authentication
  - `(admin)/`: Admin-only routes with elevated permissions
  - `api/`: API endpoints for external services integration

- **`src/features/`**: Domain-specific business logic organized by feature
  - Each feature contains: `hooks/`, `services/`, `stores/`, `types/`, `utils/`
  - Maintains separation of concerns and single responsibility

- **`src/components/`**: Reusable UI components
  - `ui/`: Base shadcn/ui components
  - Feature-specific components organized by domain (study/, analytics/, subscription/, etc.)

- **`src/lib/`**: External service configurations (Supabase, Stripe, OpenAI)

### State Management Strategy
- **Zustand**: For global client-side state (user preferences, UI state)
- **TanStack Query**: For server state and data fetching with caching
- **React Hook Form + Zod**: For form state and validation
- **Supabase Realtime**: For real-time data synchronization

### Authentication & Authorization Flow
- Supabase Auth handles authentication with email/password and OAuth providers
- Protected routes use middleware pattern in `(auth)` route group
- Row Level Security (RLS) enforced at database level
- Session management through Supabase SSR package

### Data Architecture
- **Supabase PostgreSQL**: Primary database with RLS policies
- **Edge Functions**: Serverless functions for complex operations
- **Realtime Subscriptions**: For live updates (study sessions, progress tracking)
- **IndexedDB**: Local storage for offline capability (PWA)

### Payment Integration
- **Stripe**: Primary payment processor for credit cards
  - Webhook handlers in `/api/stripe/webhook`
  - Subscription management with Stripe Customer Portal
- **PayPay**: Secondary payment option for Japanese market
- Subscription states managed in `subscriptions` table

### AI/ML Integration
- **OpenAI API**: For generating explanations and personalized learning plans
- **Python FastAPI** (planned): Separate service for advanced analytics
  - Connects via `PYTHON_API_URL` environment variable
  - Handles learning pattern analysis and recommendation engine

### Freemium Model Implementation
- Daily question limit tracked in `answer_history` table
- Premium features gated at component level using `useSubscription` hook
- Free tier: 10 questions/day
- Premium tier: Unlimited + AI features + offline mode

## Environment Variables Setup
Required environment variables are documented in `.env.local.example`. Key services:
- Supabase (Auth, Database, Storage)
- Stripe (Payment processing)
- PayPay (Alternative payment)
- OpenAI (AI features)
- PostHog (Analytics)

## Current Implementation Status
The project structure is set up with:
- ✅ Next.js 14 with App Router and Turbopack
- ✅ Directory structure for clean architecture
- ✅ UI components (shadcn/ui)
- ✅ Package dependencies installed
- ⏳ Supabase integration pending
- ⏳ Authentication system pending
- ⏳ Payment integration pending
- ⏳ AI features pending

## Related Documentation
- Design documents are in the parent `tac-practice` directory:
  - `SAAS_REQUIREMENTS.md`: Business requirements and feature specifications
  - `TECHNICAL_ARCHITECTURE.md`: Detailed technical design
  - `COMPONENT_ARCHITECTURE.md`: Component structure and patterns
  - `IMPLEMENTATION_WORKFLOW.md`: Step-by-step implementation guide