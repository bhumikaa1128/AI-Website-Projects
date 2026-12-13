# CafeHop — Cafés, Restaurants & District-Style Dining Deals

Discover. Explore. Repeat. CafeHop is a mobile-first cross-platform café and restaurant discovery web app (PWA) featuring exclusive instant bill-pay discounts, pre-book table offers, and AI-powered recommendations across **Nagpur, Pune, Mumbai, Delhi, and Bengaluru**.

## Key Features

- **80 Curated Cafés & Restaurants**: 53 signature cafés and 27 handpicked restaurants across 5 Indian cities (including 30 hotspots in Nagpur) with 160+ unique real photographs, estimated menus, facilities, and customer reviews.
- **District-Style Dining Offers & Bill Pay**: Browse Flat 15%–40% OFF deals, pre-book tables with guaranteed offer codes, calculate instant bill savings, and track active passes and total savings in your Profile.
- **AI Concierge ("Find My Cafe")**: Powered by Gemini AI (`@google/genai`) with smart rule-based fallback matching budget, purpose, ambience, and city.
- **Interactive Discovery & Neighbourhood Map**: Search by name, cuisine, area, or menu item; filter by venue type (Café / Restaurant), category, discount tier, price, rating, ambience, and mood; or switch to the interactive area map view.
- **Plan Visits & Visual Reviews**: Bookmark favourites, mark visited spots, schedule upcoming visits & table bookings, and post reviews with uploaded photos.
- **Installable Mobile PWA & GitHub Export**: Works offline via service worker caching, installs to Android and iOS home screens, and exports as a full GitHub repository or 3 browser-upload-safe batches.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **Backend**: Express, TSX, `@google/genai` (Gemini API proxy), JSZip (GitHub repository archive export)
- **Storage**: Browser `localStorage` for user profile, favourites, claimed passes, upcoming visits, and photo reviews

## Local Setup

1. Clone your GitHub repository:
   ```bash
   git clone https://github.com/<your-username>/cafehop-district.git
   cd cafehop-district
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Add your Gemini API key in `.env`:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Production Build

```bash
npm run build
npm start
```
