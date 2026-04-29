# Groomer

Groomer is a production-shaped grooming discovery and recommendation MVP built with Next.js, TypeScript, Tailwind CSS, and Supabase-ready architecture.

The MVP focuses on Hair first while keeping Beard and Skin structured as parallel mini-products.

## Core flows

- Landing page with Groomer positioning and CTAs
- Auth UI for sign up and log in
- Onboarding for Hair, Beard, and Skin selection
- Hair quiz with barbershop vs salon branching
- Phone-frame app shell with bottom navigation for Home, Hair, Beard, Skin, Chat, and Profile
- Face scan and image upload placeholders
- Personalized haircut recommendations
- Interactive beard recommendation quiz
- Interactive skin routine recommendation quiz
- Nearby matching businesses
- Business detail pages with gallery, services, reviews, verified badge, message, and booking CTAs
- Reviews with style/service type and match quality
- Messaging UI with text and image-sharing affordances
- Demo booking flow with confirmation screen
- Profile with saved recommendations, saved businesses, scan history, bookings, and messages

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase client scaffold
- Supabase schema and seed SQL
- Mock data for recommendation and business matching while backend logic is incomplete

## Setup

Install dependencies:

```bash
npm install
```

Create environment variables:

```bash
cp .env.example .env.local
```

Run locally:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Supabase

1. Create a Supabase project.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
3. Run `supabase/schema.sql` in the SQL editor.
4. Run `supabase/seed.sql` for starter mock records.

The current UI uses `src/lib/data.ts` mock data so the app works before Supabase is fully connected.

## Architecture

```text
src/app
  auth/login
  auth/signup
  onboarding
  hair
  beard
  skin
  businesses/[id]
  messages
  booking
  profile

src/components
  layout
  ui
  product cards and panels

src/lib
  data.ts
  supabase.ts
  utils.ts

src/types
  groomer.ts
```

## Notes

The older static `index.html`, `styles.css`, and `app.js` prototype is still present as a reference. The production-quality phone-frame app lives in the Next.js structure above.

## Recommendation behavior

The current app uses deterministic local scoring to simulate AI recommendations:

- Hair scores adapt to barbershop vs salon, texture, length, maintenance, and vibe.
- Beard scores adapt to density, patchiness, jaw goal, and maintenance.
- Skin scores adapt to oil level, sensitivity, cosmetic concern, and experience level.

This can later be replaced with a Supabase-backed service, server action, or AI model call while keeping the same UI contracts.
