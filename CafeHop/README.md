# CafeHop — Cafés, Restaurants & District-Style Dining Deals

**CafeHop** (*Discover. Explore. Repeat.*) is a full-stack, mobile-first Progressive Web App (PWA) for discovering cafés and restaurants, claiming instant bill-pay dining discounts, reserving tables, and getting AI-concierge recommendations across **Nagpur, Pune, Mumbai, Delhi, and Bengaluru**.

## Highlights

- **80 Curated Venues Across 5 Cities**: 53 specialty cafés and 27 restaurants (including 30 Nagpur hotspots) backed by 161 unique photographs, estimated menus, facilities, and community reviews.
- **District-Style Offers & Instant Bill Calculator**: Browse Flat 15%–40% OFF dining passes, compute real-time table savings from an estimated bill, copy offer codes, and track claimed passes and total savings in your Profile.
- **AI Concierge ("Find My Cafe")**: Server-side Gemini API integration (`@google/genai`) via `/api/recommend` with deterministic rule-based fallback scoring city, budget, visit purpose, and ambience.
- **Interactive Discovery & Neighbourhood Map**: Full-text search across venue names, cuisines, areas, and menu items; multi-faceted filtering (venue type, category, discount tier, price, rating, ambience, mood); and an interactive area pin map view.
- **Table Bookings, Shortlists & Photo Reviews**: Persist favourites, visited history, upcoming table reservations, and photo-attached customer reviews via browser `localStorage`.
- **Installable PWA & GitHub Repository Export**: Offline asset caching via `vite-plugin-pwa` Workbox service worker, mobile install prompts, and an in-app repository packager (`/api/export-github`) supporting both full-repo push scripts and 3 browser-upload-safe ZIP batches.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **Backend**: Node.js, Express, TSX, `@google/genai`, JSZip
- **PWA & Tooling**: `vite-plugin-pwa` (Workbox), TypeScript strict checks

## Project Structure

```text
├── public/                 # PWA manifest icons & SVG brand mark
├── src/
│   ├── assets/images/real/ # 161 curated venue & hero photographs
│   ├── components/         # UI views, modals, navigation & GitHub export modal
│   ├── data/cafes.ts       # 80-venue multi-city catalog & neighbourhood metadata
│   ├── hooks/              # localStorage persistence, online status & PWA install
│   ├── types/cafe.ts       # Shared domain TypeScript interfaces
│   ├── utils/              # Rule-based recommendation fallback engine
│   ├── App.tsx             # Top-level application state & routing
│   └── main.tsx            # Client entry point
├── server.ts               # Express API (/api/recommend, /api/export-github, /api/health) + Vite middleware
├── vite.config.ts          # Vite, Tailwind, PWA Workbox & asset copy plugin config
└── .env.example            # Environment variable template
```

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Set your Gemini API key in `.env` (optional—the smart rule-based concierge activates automatically if omitted):
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```

3. **Run in development mode**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Production Build & Type Check

```bash
npm run lint
npm run build
npm start
```
