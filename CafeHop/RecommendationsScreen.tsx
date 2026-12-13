import React, { useEffect, useState } from 'react';
import { Heart, Loader2, MapPin, MessageSquarePlus, Sparkles, Star } from 'lucide-react';
import { generateRuleBasedRecommendations } from '../utils/recommendations';
import type {
  AIRecommendationRequest,
  AIRecommendationResponse,
  Cafe,
  CityName,
  Review,
  UserProfile,
} from '../types/cafe';
import { CafeCard } from './CafeCard';

interface RecommendationsScreenProps {
  cafes: Cafe[];
  selectedCity: CityName | 'All Cities';
  user: UserProfile;
  favourites: string[];
  initialFocus?: 'ai' | 'saved';
  onToggleFavourite: (id: string) => void;
  onSelectCafe: (cafe: Cafe) => void;
  onAddReview: (cafeId: string, review: Omit<Review, 'id' | 'date'>) => void;
  onExploreClick: () => void;
}

type SectionFilter = 'all' | 'saved' | 'deals' | 'budget' | 'top' | 'study' | 'hangout' | 'feedback';

export const RecommendationsScreen: React.FC<RecommendationsScreenProps> = ({
  cafes,
  selectedCity,
  user,
  favourites,
  initialFocus = 'saved',
  onToggleFavourite,
  onSelectCafe,
  onAddReview,
  onExploreClick,
}) => {
  const [activeSection, setActiveSection] = useState<SectionFilter>(
    initialFocus === 'ai' ? 'all' : 'saved'
  );

  useEffect(() => {
    setActiveSection(initialFocus === 'ai' ? 'all' : 'saved');
  }, [initialFocus]);

  // AI "Find My Cafe" state
  const [aiBudget, setAiBudget] = useState<AIRecommendationRequest['budget']>(user.preferredBudget || '₹200–₹500');
  const [aiPurpose, setAiPurpose] = useState<AIRecommendationRequest['purpose']>('Studying');
  const [aiAmbience, setAiAmbience] = useState<AIRecommendationRequest['ambience']>('Aesthetic');
  const [aiCity, setAiCity] = useState<string>(selectedCity === 'All Cities' ? 'Nagpur' : selectedCity);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIRecommendationResponse | null>(null);

  // Feedback form state (Section 6.G)
  const [feedbackCafeId, setFeedbackCafeId] = useState<string>(cafes[0]?.id || '');
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  const cityPool =
    selectedCity === 'All Cities' ? cafes : cafes.filter((c) => c.city === selectedCity);
  const fallbackPool = cityPool.length >= 2 ? cityPool : cafes;

  const favouriteCafes = cafes.filter((c) => favourites.includes(c.id));

  // A. Recommended for You (based on user's preferred ambience & budget)
  const recommendedForYou = [...fallbackPool]
    .sort((a, b) => {
      const aMatch = a.ambienceTags.includes(user.preferredAmbience) ? 1 : 0;
      const bMatch = b.ambienceTags.includes(user.preferredAmbience) ? 1 : 0;
      return bMatch - aMatch || b.rating - a.rating;
    })
    .slice(0, 3);

  // B. Budget-Friendly Cafés
  const budgetFriendly = cafes
    .filter((c) => c.priceTier === 'Budget' || c.estimatedPriceForTwo <= 380)
    .slice(0, 4);

  // C. Top-Rated Cafés
  const topRated = [...cafes].sort((a, b) => b.rating - a.rating).slice(0, 4);

  // D. Best Study Cafés
  const bestStudy = cafes
    .filter((c) => c.purposes.includes('Study') || c.category === 'Study Cafés')
    .slice(0, 4);

  // E. Best Hangout Cafés
  const bestHangout = cafes
    .filter((c) => c.purposes.includes('Friends') || c.purposes.includes('Date'))
    .slice(0, 4);

  // District Deals (25%+ OFF)
  const bestDeals = [...cafes]
    .filter((c) => (c.offer?.discountPercent || 0) >= 25)
    .sort((a, b) => (b.offer?.discountPercent || 0) - (a.offer?.discountPercent || 0) || b.rating - a.rating)
    .slice(0, 6);

  const handleFindMyCafe = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    const payload: AIRecommendationRequest = {
      budget: aiBudget,
      purpose: aiPurpose,
      ambience: aiAmbience,
      city: aiCity,
    };

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Server recommendation error');
      const data = (await res.json()) as AIRecommendationResponse;
      setAiResult(data);
    } catch {
      const localRecs = generateRuleBasedRecommendations(payload, cafes);
      setAiResult({
        source: 'rule-based',
        note: 'Matched locally with CafeHop smart rules.',
        recommendations: localRecs,
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackCafeId || !feedbackText.trim()) return;
    onAddReview(feedbackCafeId, {
      author: user.name || 'Coffee Lover',
      rating: feedbackRating,
      comment: feedbackText.trim(),
      visitPurpose: 'Community Feedback',
    });
    setFeedbackText('');
    setFeedbackSaved(true);
    setTimeout(() => setFeedbackSaved(false), 2500);
  };

  const recentReviews = cafes
    .flatMap((c) => c.reviews.map((r) => ({ ...r, cafe: c })))
    .slice(0, 6);

  const showSection = (sec: SectionFilter) => activeSection === 'all' || activeSection === sec;

  return (
    <div className="space-y-8 pb-6">
      {/* Header + Segmented Section Switcher */}
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3B2318]">
            Favourites, Deals &amp; Curated Picks
          </h1>
          <p className="text-xs sm:text-sm text-[#3B2318]/70 mt-0.5">
            Your saved cafés &amp; restaurants, District-style dining offers, AI concierge matches, and top picks.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'saved', label: `Saved (${favouriteCafes.length})` },
            { id: 'deals', label: '25%+ OFF Deals' },
            { id: 'all', label: 'All Picks' },
            { id: 'budget', label: 'Budget-Friendly' },
            { id: 'top', label: 'Top-Rated' },
            { id: 'study', label: 'Study Cafés' },
            { id: 'hangout', label: 'Hangout Spots' },
            { id: 'feedback', label: 'Reviews & Feedback' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id as SectionFilter)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                activeSection === tab.id
                  ? 'bg-[#5B3828] text-white border-[#5B3828]'
                  : 'bg-white text-[#3B2318]/80 border-[#5B3828]/12 hover:bg-[#F4EBDD]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 7. AI Café & Dining Recommendation Assistant: "Find My Cafe" */}
      <section
        id="find-my-cafe"
        className="rounded-3xl bg-[#5B3828] text-[#FAF6F0] p-5 sm:p-7 border border-[#C99565]/30"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E9B9A7]">
              <Sparkles className="w-4 h-4" />
              <span>AI Café &amp; Dining Concierge</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
              Find My Cafe or Table
            </h2>
            <p className="text-xs sm:text-sm text-[#F4EBDD]/80 mt-1 max-w-xl">
              Answer 4 quick questions and we’ll match you with top cafés, restaurants, and active dining deals.
            </p>
          </div>
        </div>

        <form onSubmit={handleFindMyCafe} className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="ai-budget" className="block text-xs font-medium text-[#E9B9A7] mb-1.5">
              1. What is your budget?
            </label>
            <select
              id="ai-budget"
              value={aiBudget}
              onChange={(e) => setAiBudget(e.target.value as AIRecommendationRequest['budget'])}
              className="w-full min-h-[44px] rounded-xl bg-[#3B2318] border border-[#C99565]/35 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#E9B9A7]"
            >
              <option value="Under ₹200">Under ₹200</option>
              <option value="₹200–₹500">₹200–₹500</option>
              <option value="₹500–₹1,000">₹500–₹1,000</option>
              <option value="Above ₹1,000">Above ₹1,000</option>
            </select>
          </div>

          <div>
            <label htmlFor="ai-purpose" className="block text-xs font-medium text-[#E9B9A7] mb-1.5">
              2. Purpose of visit?
            </label>
            <select
              id="ai-purpose"
              value={aiPurpose}
              onChange={(e) => setAiPurpose(e.target.value as AIRecommendationRequest['purpose'])}
              className="w-full min-h-[44px] rounded-xl bg-[#3B2318] border border-[#C99565]/35 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#E9B9A7]"
            >
              <option value="Studying">Studying</option>
              <option value="Friends Hangout">Friends Hangout</option>
              <option value="Date">Date</option>
              <option value="Work">Work</option>
              <option value="Solo Visit">Solo Visit</option>
            </select>
          </div>

          <div>
            <label htmlFor="ai-ambience" className="block text-xs font-medium text-[#E9B9A7] mb-1.5">
              3. Preferred ambience?
            </label>
            <select
              id="ai-ambience"
              value={aiAmbience}
              onChange={(e) => setAiAmbience(e.target.value as AIRecommendationRequest['ambience'])}
              className="w-full min-h-[44px] rounded-xl bg-[#3B2318] border border-[#C99565]/35 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#E9B9A7]"
            >
              <option value="Aesthetic">Aesthetic</option>
              <option value="Peaceful">Peaceful</option>
              <option value="Rooftop">Rooftop</option>
              <option value="Outdoor">Outdoor</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>

          <div>
            <label htmlFor="ai-city" className="block text-xs font-medium text-[#E9B9A7] mb-1.5">
              4. Which city?
            </label>
            <select
              id="ai-city"
              value={aiCity}
              onChange={(e) => setAiCity(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[#3B2318] border border-[#C99565]/35 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#E9B9A7]"
            >
              <option value="Nagpur">Nagpur</option>
              <option value="Pune">Pune</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Delhi">Delhi</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={aiLoading}
              className="min-h-[46px] px-6 rounded-xl bg-[#C99565] text-[#1E100A] font-semibold text-sm hover:bg-[#E9B9A7] active:scale-[0.98] transition-all inline-flex items-center gap-2 disabled:opacity-70"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Matching Cafés...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Get Personalised Recommendations</span>
                </>
              )}
            </button>

            {aiResult && (
              <span className="text-xs text-[#F4EBDD]/80">
                {aiResult.source === 'gemini' ? 'Powered by Gemini AI' : 'Smart Rule-Based Engine'} · {aiResult.note}
              </span>
            )}
          </div>
        </form>

        {/* AI Recommendation Results */}
        {aiResult && (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {aiResult.recommendations.map((rec) => {
              const matchedCafe = cafes.find((c) => c.id === rec.cafeId);
              return (
                <div
                  key={rec.cafeId}
                  className="rounded-2xl bg-[#FAF6F0] text-[#3B2318] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-[#3B2318]">
                        {rec.cafeName}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5B3828] tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[#C99565] text-[#C99565]" />
                        {rec.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#5B3828]/80 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#C99565]" />
                      <span>{rec.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold tabular-nums">{rec.estimatedPrice}</span>
                    </p>
                    <p className="mt-2.5 text-xs sm:text-sm text-[#3B2318]/80 leading-relaxed">
                      {rec.reason}
                    </p>
                  </div>

                  {matchedCafe && (
                    <button
                      type="button"
                      onClick={() => onSelectCafe(matchedCafe)}
                      className="min-h-[40px] w-full rounded-xl bg-[#5B3828] text-white text-xs font-semibold hover:bg-[#3B2318] transition-colors"
                    >
                      View Café Details
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* F. Favourite Cafés */}
      {showSection('saved') && (
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#5B3828] fill-[#5B3828]" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
                Favourite Cafés ({favouriteCafes.length})
              </h2>
            </div>
          </div>

          {favouriteCafes.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#5B3828]/10 p-8 text-center">
              <p className="font-display text-base font-bold text-[#3B2318]">
                No saved cafés yet
              </p>
              <p className="mt-1 text-sm text-[#3B2318]/70 max-w-md mx-auto">
                Tap the heart icon on any café card to save your favourite hangout spots here — they’ll stay saved even after refreshing.
              </p>
              <button
                type="button"
                onClick={onExploreClick}
                className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#5B3828] text-white text-sm font-semibold hover:bg-[#3B2318]"
              >
                Explore Cafés
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favouriteCafes.map((cafe) => (
                <CafeCard
                  key={cafe.id}
                  cafe={cafe}
                  isFavourite={true}
                  onToggleFavourite={onToggleFavourite}
                  onSelect={onSelectCafe}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* District-Style 25%+ OFF Deals */}
      {showSection('deals') && (
        <section>
          <div className="mb-3.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
              District Dining &amp; Café Deals (25%+ OFF)
            </h2>
            <p className="text-xs text-[#3B2318]/65">
              Instant bill-pay savings, table pre-book offers, and walk-in passes across restaurants and cafés
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bestDeals.map((cafe) => (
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
      )}

      {/* A. Recommended for You */}
      {showSection('all') && (
        <section>
          <div className="mb-3.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
              Recommended for You
            </h2>
            <p className="text-xs text-[#3B2318]/65">
              Tailored to your {user.preferredAmbience.toLowerCase()} vibe preference in {selectedCity}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedForYou.map((cafe) => (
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
      )}

      {/* B. Budget-Friendly Cafés */}
      {showSection('budget') && (
        <section>
          <div className="mb-3.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
              Budget-Friendly Cafés
            </h2>
            <p className="text-xs text-[#3B2318]/65">
              Great coffee and bites without stretching your student or daily budget
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {budgetFriendly.map((cafe) => (
              <CafeCard
                key={cafe.id}
                cafe={cafe}
                isFavourite={favourites.includes(cafe.id)}
                onToggleFavourite={onToggleFavourite}
                onSelect={onSelectCafe}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* C. Top-Rated Cafés */}
      {showSection('top') && (
        <section>
          <div className="mb-3.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
              Top-Rated Cafés
            </h2>
            <p className="text-xs text-[#3B2318]/65">
              Highest-rated demonstration spots across Nagpur and Indian cities
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topRated.map((cafe) => (
              <CafeCard
                key={cafe.id}
                cafe={cafe}
                isFavourite={favourites.includes(cafe.id)}
                onToggleFavourite={onToggleFavourite}
                onSelect={onSelectCafe}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* D. Best Study Cafés */}
      {showSection('study') && (
        <section>
          <div className="mb-3.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
              Best Study Cafés
            </h2>
            <p className="text-xs text-[#3B2318]/65">
              Quiet seating, power sockets, and dependable Wi-Fi for deep focus
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {bestStudy.map((cafe) => (
              <CafeCard
                key={cafe.id}
                cafe={cafe}
                isFavourite={favourites.includes(cafe.id)}
                onToggleFavourite={onToggleFavourite}
                onSelect={onSelectCafe}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* E. Best Hangout Cafés */}
      {showSection('hangout') && (
        <section>
          <div className="mb-3.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#3B2318]">
              Best Hangout Cafés
            </h2>
            <p className="text-xs text-[#3B2318]/65">
              Rooftops, brunch tables, and cosy date corners for weekends with friends
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {bestHangout.map((cafe) => (
              <CafeCard
                key={cafe.id}
                cafe={cafe}
                isFavourite={favourites.includes(cafe.id)}
                onToggleFavourite={onToggleFavourite}
                onSelect={onSelectCafe}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* G. User Feedback & Ratings */}
      {showSection('feedback') && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleFeedbackSubmit}
            className="lg:col-span-5 rounded-3xl bg-white border border-[#5B3828]/10 p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-[#5B3828]" />
              <h2 className="font-display text-lg font-bold text-[#3B2318]">
                Rate &amp; Review a Café
              </h2>
            </div>

            <div>
              <label htmlFor="fb-cafe" className="block text-xs font-semibold text-[#5B3828] mb-1.5">
                Select Café
              </label>
              <select
                id="fb-cafe"
                value={feedbackCafeId}
                onChange={(e) => setFeedbackCafeId(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm text-[#3B2318]"
              >
                {cafes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.area}, {c.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#5B3828] mb-1.5">Your Rating</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFeedbackRating(star)}
                    aria-label={`Give ${star} stars`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-[#F4EBDD]"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= feedbackRating ? 'fill-[#5B3828] text-[#5B3828]' : 'text-[#5B3828]/25'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-bold text-[#5B3828] tabular-nums">
                  {feedbackRating}.0
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="fb-comment" className="block text-xs font-semibold text-[#5B3828] mb-1.5">
                Your Review
              </label>
              <textarea
                id="fb-comment"
                rows={3}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Share what stood out — drinks, seating, pricing or playlists..."
                className="w-full rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 p-3 text-sm text-[#3B2318]"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="submit"
                disabled={!feedbackText.trim()}
                className="min-h-[44px] px-5 rounded-xl bg-[#5B3828] text-white text-sm font-semibold hover:bg-[#3B2318] disabled:opacity-45 transition-colors"
              >
                Submit Review
              </button>
              {feedbackSaved && (
                <span className="text-xs font-semibold text-[#5B3828]">Review posted!</span>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#3B2318]">
              Recent Community Reviews
            </h3>
            {recentReviews.map((item) => (
              <div
                key={`${item.cafe.id}-${item.id}`}
                className="rounded-2xl bg-white border border-[#5B3828]/10 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectCafe(item.cafe)}
                      className="text-sm font-bold text-[#5B3828] hover:underline text-left"
                    >
                      {item.cafe.name}
                    </button>
                    <p className="text-xs text-[#3B2318]/65">
                      by {item.author} · {item.date}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5B3828] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#C99565] text-[#C99565]" />
                    {item.rating.toFixed(1)}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#3B2318]/80 leading-relaxed">{item.comment}</p>
                {item.photoUrl && (
                  <div className="mt-2.5 overflow-hidden rounded-xl border border-[#5B3828]/10 bg-[#FAF6F0]">
                    <img
                      src={item.photoUrl}
                      alt={`Review photo for ${item.cafe.name}`}
                      className="w-full max-h-44 object-cover"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
