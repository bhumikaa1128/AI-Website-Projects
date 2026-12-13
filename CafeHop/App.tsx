import { useMemo, useState } from 'react';
import { CITY_OPTIONS, DEMO_CAFES } from './data/cafes';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  AppTab,
  Cafe,
  CafeCategory,
  CityName,
  ClaimedOffer,
  FilterState,
  MoodOption,
  PlannedVisit,
  Review,
  UserProfile,
  VenueType,
} from './types/cafe';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeDashboard } from './components/HomeDashboard';
import { ExploreScreen } from './components/ExploreScreen';
import { RecommendationsScreen } from './components/RecommendationsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { CafeDetailModal } from './components/CafeDetailModal';
import { CitySelectorModal } from './components/CitySelectorModal';
import { NotificationsModal } from './components/NotificationsModal';
import { GitHubExportModal } from './components/GitHubExportModal';
import { BottomNav, DesktopTopBar, MobileTopBar } from './components/Navigation';
import { OfflineIndicator } from './components/PWAStatus';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  venueType: 'All',
  category: 'All',
  priceTier: 'All',
  minRating: 0,
  minDiscount: 0,
  ambience: 'All',
  purpose: 'All',
  mood: 'All',
  area: '',
};

const DEFAULT_USER: UserProfile = {
  name: 'Coffee Lover',
  email: 'explorer@cafehop.app',
  mode: 'guest',
  defaultCity: 'Nagpur',
  preferredBudget: '₹200–₹500',
  preferredAmbience: 'Aesthetic',
  savedLocations: ['Dharampeth', 'Civil Lines'],
};

export default function App() {
  const [hasEntered, setHasEntered] = useLocalStorage<boolean>('cafehop_entered', false);
  const [user, setUser] = useLocalStorage<UserProfile>('cafehop_user', DEFAULT_USER);
  const [storedCity, setSelectedCity] = useLocalStorage<CityName | 'All Cities'>(
    'cafehop_city',
    'Nagpur'
  );
  const selectedCity: CityName | 'All Cities' = CITY_OPTIONS.includes(storedCity)
    ? storedCity
    : 'Nagpur';
  const [favourites, setFavourites] = useLocalStorage<string[]>('cafehop_favourites', [
    'nagpur-corridor-seven',
    'nagpur-lumen-study',
  ]);
  const [visited, setVisited] = useLocalStorage<string[]>('cafehop_visited', [
    'nagpur-three-beans',
  ]);
  const [customReviews, setCustomReviews] = useLocalStorage<Record<string, Review[]>>(
    'cafehop_reviews',
    {}
  );
  const [upcomingVisits, setUpcomingVisits] = useLocalStorage<PlannedVisit[]>(
    'cafehop_upcoming_visits',
    []
  );
  const [claimedOffers, setClaimedOffers] = useLocalStorage<ClaimedOffer[]>(
    'cafehop_claimed_offers',
    []
  );

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [recFocus, setRecFocus] = useState<'ai' | 'saved'>('saved');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedCafeId, setSelectedCafeId] = useState<string | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showGitHubExport, setShowGitHubExport] = useState(false);

  // Merge demonstration venues with user-submitted local reviews
  const cafesWithReviews: Cafe[] = useMemo(() => {
    return DEMO_CAFES.map((cafe) => {
      const added = customReviews[cafe.id] || [];
      if (added.length === 0) return cafe;

      const mergedReviews = [...added, ...cafe.reviews];
      const addedTotal = added.reduce((sum, r) => sum + r.rating, 0);
      const totalCount = cafe.reviewCount + added.length;
      const updatedRating =
        (cafe.rating * cafe.reviewCount + addedTotal) / totalCount;

      return {
        ...cafe,
        reviews: mergedReviews,
        reviewCount: totalCount,
        rating: Number(updatedRating.toFixed(1)),
      };
    });
  }, [customReviews]);

  const selectedCafe = useMemo(
    () => cafesWithReviews.find((c) => c.id === selectedCafeId) || null,
    [cafesWithReviews, selectedCafeId]
  );

  const totalSavedAmount = useMemo(
    () => claimedOffers.reduce((sum, item) => sum + (item.savedAmount || 0), 0),
    [claimedOffers]
  );

  const handleEnterApp = (entryUser?: { name: string; email: string; mode: 'guest' | 'member' }) => {
    if (entryUser) {
      setUser((prev) => ({
        ...prev,
        name: entryUser.name,
        email: entryUser.email,
        mode: entryUser.mode,
      }));
    }
    setHasEntered(true);
    setActiveTab('home');
  };

  const handleToggleFavourite = (id: string) => {
    setFavourites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleVisited = (id: string) => {
    setVisited((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddReview = (cafeId: string, review: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...review,
      id: `user-${Date.now()}`,
      date: 'Just now',
    };
    setCustomReviews((prev) => ({
      ...prev,
      [cafeId]: [newReview, ...(prev[cafeId] || [])],
    }));
  };

  const handleAddPlannedVisit = (visit: Omit<PlannedVisit, 'id' | 'createdAt'>) => {
    const newVisit: PlannedVisit = {
      ...visit,
      id: `visit-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      }),
    };
    setUpcomingVisits((prev) => [newVisit, ...prev]);
  };

  const handleRemovePlannedVisit = (id: string) => {
    setUpcomingVisits((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClaimOffer = (offer: Omit<ClaimedOffer, 'id' | 'claimedAt'>) => {
    const stamp = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
    setClaimedOffers((prev) => {
      const existing = prev.find(
        (item) => item.cafeId === offer.cafeId && item.code === offer.code
      );
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id
            ? { ...item, billAmount: offer.billAmount, savedAmount: offer.savedAmount, claimedAt: stamp }
            : item
        );
      }
      return [
        {
          ...offer,
          id: `offer-${Date.now()}`,
          claimedAt: stamp,
        },
        ...prev,
      ];
    });
  };

  const handleRemoveClaimedOffer = (id: string) => {
    setClaimedOffers((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateUser = (patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
    if (patch.defaultCity) {
      setSelectedCity(patch.defaultCity);
    }
  };

  const handleLogout = () => {
    setHasEntered(false);
    setSelectedCafeId(null);
    setActiveTab('home');
  };

  const goToExploreWith = (patch: Partial<FilterState>) => {
    setFilters({ ...DEFAULT_FILTERS, ...patch });
    setActiveTab('explore');
  };

  const openFindMyCafe = () => {
    setRecFocus('ai');
    setActiveTab('favourites');
    setTimeout(() => {
      document.getElementById('find-my-cafe')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  if (!hasEntered) {
    return (
      <>
        <WelcomeScreen
          onEnterApp={handleEnterApp}
          onOpenGitHubExport={() => setShowGitHubExport(true)}
        />
        <GitHubExportModal
          isOpen={showGitHubExport}
          onClose={() => setShowGitHubExport(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#3B2318] flex flex-col">
      <MobileTopBar
        selectedCity={selectedCity}
        onOpenLocationModal={() => setShowLocationModal(true)}
        onOpenNotifications={() => setShowNotifications(true)}
        onLogoClick={() => setActiveTab('home')}
      />

      <DesktopTopBar
        activeTab={activeTab}
        selectedCity={selectedCity}
        favouriteCount={favourites.length}
        onChangeTab={(tab) => {
          if (tab === 'favourites') setRecFocus('saved');
          setActiveTab(tab);
        }}
        onOpenLocationModal={() => setShowLocationModal(true)}
        onOpenNotifications={() => setShowNotifications(true)}
        onOpenFindMyCafe={openFindMyCafe}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
        {activeTab === 'home' && (
          <HomeDashboard
            userName={user.name}
            selectedCity={selectedCity}
            cafes={cafesWithReviews}
            favourites={favourites}
            totalSavedAmount={totalSavedAmount}
            onToggleFavourite={handleToggleFavourite}
            onSelectCafe={(cafe) => setSelectedCafeId(cafe.id)}
            onSearchSubmit={(query) => goToExploreWith({ search: query })}
            onSelectCategory={(category: CafeCategory) => goToExploreWith({ category })}
            onSelectVenueType={(venueType: VenueType | 'All') => goToExploreWith({ venueType })}
            onSelectDeals={() => goToExploreWith({ minDiscount: 25 })}
            onSelectMood={(mood: MoodOption) => goToExploreWith({ mood })}
            onSelectArea={(area: string) => goToExploreWith({ area })}
            onOpenLocationModal={() => setShowLocationModal(true)}
            onOpenFindMyCafe={openFindMyCafe}
            onOpenExplore={() => {
              setFilters(DEFAULT_FILTERS);
              setActiveTab('explore');
            }}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreScreen
            cafes={cafesWithReviews}
            selectedCity={selectedCity}
            filters={filters}
            favourites={favourites}
            onUpdateFilters={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onToggleFavourite={handleToggleFavourite}
            onSelectCafe={(cafe) => setSelectedCafeId(cafe.id)}
            onOpenLocationModal={() => setShowLocationModal(true)}
          />
        )}

        {activeTab === 'favourites' && (
          <RecommendationsScreen
            cafes={cafesWithReviews}
            selectedCity={selectedCity}
            user={user}
            favourites={favourites}
            initialFocus={recFocus}
            onToggleFavourite={handleToggleFavourite}
            onSelectCafe={(cafe) => setSelectedCafeId(cafe.id)}
            onAddReview={handleAddReview}
            onExploreClick={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen
            user={user}
            cafes={cafesWithReviews}
            favourites={favourites}
            visited={visited}
            upcomingVisits={upcomingVisits}
            claimedOffers={claimedOffers}
            onUpdateUser={handleUpdateUser}
            onSelectCafe={(cafe) => setSelectedCafeId(cafe.id)}
            onRemovePlannedVisit={handleRemovePlannedVisit}
            onRemoveClaimedOffer={handleRemoveClaimedOffer}
            onOpenGitHubExport={() => setShowGitHubExport(true)}
            onLogout={handleLogout}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#5B3828]/10 bg-[#FAF6F0]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between text-xs text-[#5B3828]/70">
          <span>CafeHop · Discover. Explore. Repeat.</span>
          <div className="flex items-center gap-4">
            <span>80 curated cafés, restaurants &amp; District-style dining deals</span>
            <button
              type="button"
              onClick={() => setShowGitHubExport(true)}
              className="font-semibold text-[#5B3828] hover:underline"
            >
              Export GitHub ZIP
            </button>
          </div>
        </div>
      </footer>

      <BottomNav
        activeTab={activeTab}
        favouriteCount={favourites.length}
        onChangeTab={(tab) => {
          if (tab === 'favourites') setRecFocus('saved');
          setActiveTab(tab);
        }}
      />

      <CafeDetailModal
        key={selectedCafe?.id || 'closed'}
        cafe={selectedCafe}
        isFavourite={selectedCafe ? favourites.includes(selectedCafe.id) : false}
        isVisited={selectedCafe ? visited.includes(selectedCafe.id) : false}
        upcomingVisits={
          selectedCafe
            ? upcomingVisits.filter((v) => v.cafeId === selectedCafe.id)
            : []
        }
        claimedOffers={claimedOffers}
        userName={user.name}
        onToggleFavourite={handleToggleFavourite}
        onToggleVisited={handleToggleVisited}
        onAddReview={handleAddReview}
        onAddPlannedVisit={handleAddPlannedVisit}
        onClaimOffer={handleClaimOffer}
        onClose={() => setSelectedCafeId(null)}
      />

      <CitySelectorModal
        isOpen={showLocationModal}
        selectedCity={selectedCity}
        onSelectCity={(city) => {
          setSelectedCity(city);
          setFilters((prev) => ({ ...prev, area: '' }));
        }}
        onSelectArea={(area) => {
          goToExploreWith({ area });
        }}
        onClose={() => setShowLocationModal(false)}
      />

      <NotificationsModal
        isOpen={showNotifications}
        cafes={cafesWithReviews.filter((c) => selectedCity === 'All Cities' || c.city === selectedCity)}
        onSelectCafe={(cafe) => setSelectedCafeId(cafe.id)}
        onClose={() => setShowNotifications(false)}
      />

      <GitHubExportModal
        isOpen={showGitHubExport}
        onClose={() => setShowGitHubExport(false)}
      />

      <OfflineIndicator />
    </div>
  );
}
