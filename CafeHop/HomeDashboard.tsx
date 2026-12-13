import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CakeSlice,
  Camera,
  Coffee,
  Flame,
  HeartHandshake,
  MapPin,
  Percent,
  Pizza,
  Search,
  Sparkles,
  Sun,
  User,
  Users,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { POPULAR_AREAS_BY_CITY } from '../data/cafes';
import type { Cafe, CafeCategory, CityName, MoodOption, VenueType } from '../types/cafe';
import { CafeCard } from './CafeCard';

interface HomeDashboardProps {
  userName: string;
  selectedCity: CityName | 'All Cities';
  cafes: Cafe[];
  favourites: string[];
  totalSavedAmount: number;
  onToggleFavourite: (id: string) => void;
  onSelectCafe: (cafe: Cafe) => void;
  onSearchSubmit: (query: string) => void;
  onSelectCategory: (category: CafeCategory) => void;
  onSelectVenueType: (venueType: VenueType | 'All') => void;
  onSelectDeals: () => void;
  onSelectMood: (mood: MoodOption) => void;
  onSelectArea: (area: string) => void;
  onOpenLocationModal: () => void;
  onOpenFindMyCafe: () => void;
  onOpenExplore: () => void;
}

const CAFE_CATEGORIES: Array<{ label: CafeCategory; icon: React.ComponentType<{ className?: string }> }> = [
  { label: 'Coffee Shops', icon: Coffee },
  { label: 'Aesthetic Cafés', icon: Camera },
  { label: 'Study Cafés', icon: BookOpen },
  { label: 'Rooftop Cafés', icon: Sun },
  { label: 'Dessert Places', icon: CakeSlice },
  { label: 'Brunch Spots', icon: Utensils },
];

const RESTAURANT_CATEGORIES: Array<{ label: CafeCategory; icon: React.ComponentType<{ className?: string }> }> = [
  { label: 'Fine Dining', icon: UtensilsCrossed },
  { label: 'Casual Dining', icon: Utensils },
  { label: 'Pan-Asian', icon: Flame },
  { label: 'Italian & Bistro', icon: Pizza },
  { label: 'Regional Indian', icon: UtensilsCrossed },
];

const MOODS: Array<{ label: MoodOption; subtitle: string; icon: React.ComponentType<{ className?: string }> }> = [
  { label: 'Work & Study', subtitle: 'Wi-Fi & quiet tables', icon: Briefcase },
  { label: 'Friends Hangout', subtitle: 'Group deals & snacks', icon: Users },
  { label: 'Romantic Date', subtitle: 'Candlelit rooftops & dining', icon: HeartHandshake },
  { label: 'Weekend Brunch', subtitle: 'Sourdough & plated mains', icon: Utensils },
  { label: 'Solo Coffee Time', subtitle: 'Window seats & books', icon: User },
];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  userName,
  selectedCity,
  cafes,
  favourites,
  totalSavedAmount,
  onToggleFavourite,
  onSelectCafe,
  onSearchSubmit,
  onSelectCategory,
  onSelectVenueType,
  onSelectDeals,
  onSelectMood,
  onSelectArea,
  onOpenLocationModal,
  onOpenFindMyCafe,
  onOpenExplore,
}) => {
  const [searchText, setSearchText] = useState('');
  const [homeMode, setHomeMode] = useState<'All' | VenueType>('All');

  const cityVenues =
    selectedCity === 'All Cities'
      ? cafes
      : cafes.filter((c) => c.city === selectedCity);

  const scopedVenues =
    homeMode === 'All'
      ? cityVenues
      : cityVenues.filter((c) => c.venueType === homeMode);

  const topDeals = [...scopedVenues]
    .filter((c) => (c.offer?.discountPercent || 0) >= 25)
    .sort((a, b) => (b.offer?.discountPercent || 0) - (a.offer?.discountPercent || 0) || b.rating - a.rating)
    .slice(0, 4);

  const trendingVenues = (scopedVenues.filter((c) => c.trending).length > 0
    ? scopedVenues.filter((c) => c.trending)
    : scopedVenues
  ).slice(0, 4);

  const popularAreas = POPULAR_AREAS_BY_CITY[selectedCity] || POPULAR_AREAS_BY_CITY.Nagpur;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchText.trim());
  };

  const displayName = userName && userName !== 'Coffee Lover' ? userName.split(' ')[0] : 'Coffee Lover';

  return (
    <div className="space-y-8 pb-6">
      {/* Greeting, Mode Switcher & Search Hero */}
      <section className="rounded-3xl bg-[#F4EBDD] p-5 sm:p-8 border border-[#5B3828]/10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <button
                type="button"
                onClick={onOpenLocationModal}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B3828] hover:text-[#3B2318] min-h-[32px]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C99565]" />
                <span>Exploring {selectedCity}</span>
                <span aria-hidden="true">·</span>
                <span className="underline underline-offset-2">Change</span>
              </button>

              {totalSavedAmount > 0 && (
                <span className="text-xs font-semibold text-[#5B3828] tabular-nums">
                  · Saved ₹{totalSavedAmount.toLocaleString('en-IN')} with District Passes
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#3B2318] tracking-tight leading-tight">
              Hey, {displayName}!
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#3B2318]/75">
              Discover neighbourhood cafés, acclaimed restaurants, and up to 40% OFF instant dining passes.
            </p>
          </div>

          <form onSubmit={handleSearch} className="w-full lg:max-w-md">
            <label htmlFor="home-search" className="sr-only">
              Search cafés, restaurants, cuisines or deals
            </label>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#5B3828]/60 absolute left-4 pointer-events-none" />
              <input
                id="home-search"
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search cafés, restaurants, cuisines or deals..."
                className="w-full min-h-[48px] rounded-2xl bg-white border border-[#5B3828]/15 pl-11 pr-24 text-sm text-[#3B2318] placeholder:text-[#3B2318]/45 focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
              />
              <button
                type="submit"
                className="absolute right-1.5 min-h-[38px] px-4 rounded-xl bg-[#5B3828] text-white text-xs font-semibold hover:bg-[#3B2318] transition-colors"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Venue Type Segmented Switcher + Quick Deals CTA */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white/80 border border-[#5B3828]/10">
            {[
              { id: 'All' as const, label: `All (${cityVenues.length})` },
              { id: 'Cafe' as const, label: `Cafés (${cityVenues.filter((c) => c.venueType === 'Cafe').length})` },
              { id: 'Restaurant' as const, label: `Restaurants (${cityVenues.filter((c) => c.venueType === 'Restaurant').length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHomeMode(tab.id)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-colors tabular-nums ${
                  homeMode === tab.id
                    ? 'bg-[#5B3828] text-white'
                    : 'text-[#5B3828]/80 hover:text-[#3B2318]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onSelectDeals}
            className="min-h-[40px] px-4 rounded-xl bg-white border border-[#5B3828]/15 text-xs font-semibold text-[#5B3828] hover:bg-[#5B3828] hover:text-white transition-colors inline-flex items-center gap-1.5"
          >
            <Percent className="w-3.5 h-3.5 text-[#C99565]" />
            <span>Browse All 25%+ OFF Deals</span>
          </button>
        </div>

        {/* AI Find My Cafe & Dining Spotlight Banner */}
        <div className="mt-5 rounded-2xl bg-[#5B3828] text-[#FAF6F0] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#C99565]/25 flex items-center justify-center shrink-0 text-[#E9B9A7]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Not sure where to eat or sip? Try Find My Cafe
              </h2>
              <p className="text-xs sm:text-sm text-[#F4EBDD]/80 mt-0.5">
                Match with cafés, fine dining, or casual kitchens based on budget, mood, and active discounts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFindMyCafe}
            className="min-h-[44px] px-5 rounded-xl bg-[#C99565] text-[#1E100A] text-sm font-semibold hover:bg-[#E9B9A7] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Find My Spot</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* District-Style Dining & Café Deals Spotlight */}
      {topDeals.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
                District Dining &amp; Café Offers {selectedCity !== 'All Cities' ? `in ${selectedCity}` : ''}
              </h2>
              <p className="text-xs text-[#3B2318]/65 mt-0.5">
                Instant bill-pay savings and pre-book table discounts up to 40% OFF
              </p>
            </div>
            <button
              type="button"
              onClick={onSelectDeals}
              className="text-xs font-semibold text-[#5B3828] hover:underline inline-flex items-center gap-1 min-h-[36px] shrink-0"
            >
              <span>All Deals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topDeals.map((cafe) => (
              <CafeCard
                key={`deal-${cafe.id}`}
                cafe={cafe}
                isFavourite={favourites.includes(cafe.id)}
                onToggleFavourite={onToggleFavourite}
                onSelect={onSelectCafe}
              />
            ))}
          </div>
        </section>
      )}

      {/* B. Café & Restaurant Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
            {homeMode === 'Restaurant'
              ? 'Restaurant Cuisines'
              : homeMode === 'Cafe'
              ? 'Café Categories'
              : 'Explore Cafés & Restaurants'}
          </h2>
          <button
            type="button"
            onClick={() => {
              if (homeMode !== 'All') onSelectVenueType(homeMode);
              else onOpenExplore();
            }}
            className="text-xs font-semibold text-[#5B3828] hover:underline min-h-[36px] px-1"
          >
            View all
          </button>
        </div>

        {homeMode !== 'Restaurant' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {CAFE_CATEGORIES.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => onSelectCategory(label)}
                className="min-h-[56px] p-3.5 rounded-2xl bg-white border border-[#5B3828]/10 hover:border-[#5B3828]/35 hover:bg-[#F4EBDD]/60 active:scale-[0.98] transition-all flex items-center sm:flex-col sm:items-start gap-3 sm:gap-2 text-left"
              >
                <span className="w-9 h-9 rounded-xl bg-[#F4EBDD] flex items-center justify-center text-[#5B3828] shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#3B2318] leading-tight">
                  {label}
                </span>
              </button>
            ))}
          </div>
        )}

        {homeMode !== 'Cafe' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {RESTAURANT_CATEGORIES.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => onSelectCategory(label)}
                className="min-h-[56px] p-3.5 rounded-2xl bg-white border border-[#5B3828]/10 hover:border-[#C99565] hover:bg-[#F4EBDD]/60 active:scale-[0.98] transition-all flex items-center sm:flex-col sm:items-start gap-3 sm:gap-2 text-left"
              >
                <span className="w-9 h-9 rounded-xl bg-[#E9B9A7]/35 flex items-center justify-center text-[#5B3828] shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#3B2318] leading-tight">
                  {label}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* C. Trending Spots */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
              Trending {homeMode === 'Restaurant' ? 'Restaurants' : homeMode === 'Cafe' ? 'Cafés' : 'Cafés & Restaurants'}{' '}
              {selectedCity !== 'All Cities' ? `in ${selectedCity}` : ''}
            </h2>
            <p className="text-xs text-[#3B2318]/65 mt-0.5">
              Curated picks for atmosphere, craft plates, and table offers
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenExplore}
            className="text-xs font-semibold text-[#5B3828] hover:underline inline-flex items-center gap-1 min-h-[36px] shrink-0"
          >
            <span>Explore</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {trendingVenues.map((cafe) => (
            <CafeCard
              key={cafe.id}
              cafe={cafe}
              isFavourite={favourites.includes(cafe.id)}
              onToggleFavourite={onToggleFavourite}
              onSelect={onSelectCafe}
            />
          ))}
        </div>
      </section>

      {/* D. Explore by Mood */}
      <section>
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318] mb-3.5">
          Explore by Mood
        </h2>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 sm:grid sm:grid-cols-3 lg:grid-cols-5">
          {MOODS.map(({ label, subtitle, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => onSelectMood(label)}
              className="min-w-[175px] sm:min-w-0 p-4 rounded-2xl bg-white border border-[#5B3828]/10 hover:border-[#C99565] hover:bg-[#F4EBDD]/50 active:scale-[0.98] transition-all text-left flex flex-col justify-between gap-3 shrink-0"
            >
              <span className="w-9 h-9 rounded-xl bg-[#E9B9A7]/35 flex items-center justify-center text-[#5B3828]">
                <Icon className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#3B2318]">{label}</p>
                <p className="text-xs text-[#3B2318]/65 mt-0.5">{subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* E. Popular Locations */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
            Popular Locations {selectedCity !== 'All Cities' ? `· ${selectedCity}` : ''}
          </h2>
          <button
            type="button"
            onClick={onOpenLocationModal}
            className="text-xs font-semibold text-[#5B3828] hover:underline min-h-[36px]"
          >
            Switch city
          </button>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {popularAreas.map((area) => {
            const count = cafes.filter((c) => c.area === area).length;
            return (
              <button
                key={area}
                type="button"
                onClick={() => onSelectArea(area)}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-[#5B3828]/15 hover:bg-[#5B3828] hover:text-white text-sm font-medium text-[#3B2318] transition-colors inline-flex items-center gap-2 group"
              >
                <MapPin className="w-4 h-4 text-[#C99565] group-hover:text-[#E9B9A7]" />
                <span>{area}</span>
                {count > 0 && (
                  <span className="text-xs opacity-65 tabular-nums">({count})</span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
