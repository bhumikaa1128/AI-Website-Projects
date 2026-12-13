import React, { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronRight,
  Code2,
  Download,
  Edit3,
  Heart,
  LogOut,
  MapPin,
  Plus,
  Smartphone,
  Ticket,
  Trash2,
} from 'lucide-react';
import { CITY_OPTIONS } from '../data/cafes';
import type { AmbienceType, Cafe, CityName, ClaimedOffer, PlannedVisit, UserProfile } from '../types/cafe';
import { CafeImage } from './CafeImage';
import { PWAInstallButton } from './PWAStatus';

interface ProfileScreenProps {
  user: UserProfile;
  cafes: Cafe[];
  favourites: string[];
  visited: string[];
  upcomingVisits: PlannedVisit[];
  claimedOffers: ClaimedOffer[];
  onUpdateUser: (patch: Partial<UserProfile>) => void;
  onSelectCafe: (cafe: Cafe) => void;
  onRemovePlannedVisit: (id: string) => void;
  onRemoveClaimedOffer?: (id: string) => void;
  onOpenGitHubExport: () => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  cafes,
  favourites,
  visited,
  upcomingVisits,
  claimedOffers,
  onUpdateUser,
  onSelectCafe,
  onRemovePlannedVisit,
  onRemoveClaimedOffer,
  onOpenGitHubExport,
  onLogout,
}) => {
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const [emailInput, setEmailInput] = useState(user.email);
  const [newArea, setNewArea] = useState('');
  const [activeList, setActiveList] = useState<'favourites' | 'visited'>('favourites');
  const [showPackagingGuide, setShowPackagingGuide] = useState(false);

  const favCafes = cafes.filter((c) => favourites.includes(c.id));
  const visitedCafes = cafes.filter((c) => visited.includes(c.id));
  const displayedCafes = activeList === 'favourites' ? favCafes : visitedCafes;
  const totalSaved = claimedOffers.reduce((sum, item) => sum + (item.savedAmount || 0), 0);

  const initials = (user.name || 'CL')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      name: nameInput.trim() || 'Coffee Lover',
      email: emailInput.trim() || 'explorer@cafehop.app',
    });
    setEditing(false);
  };

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newArea.trim();
    if (!cleaned) return;
    if (!user.savedLocations.includes(cleaned)) {
      onUpdateUser({ savedLocations: [...user.savedLocations, cleaned] });
    }
    setNewArea('');
  };

  const handleRemoveLocation = (loc: string) => {
    onUpdateUser({
      savedLocations: user.savedLocations.filter((l) => l !== loc),
    });
  };

  return (
    <div className="space-y-6 pb-8 max-w-4xl">
      {/* Profile Identity Card */}
      <section className="rounded-3xl bg-white border border-[#5B3828]/10 p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#5B3828] to-[#C99565] text-[#FAF6F0] flex items-center justify-center font-display text-xl sm:text-2xl font-bold shrink-0">
              {initials}
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#3B2318]">
                {user.name}
              </h1>
              <p className="text-sm text-[#3B2318]/70">{user.email}</p>
              <p className="text-xs text-[#5B3828] font-medium mt-1">
                {user.mode === 'guest' ? 'Guest Explorer' : 'CafeHop Member'} · Home city: {user.defaultCity}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setNameInput(user.name);
                setEmailInput(user.email);
                setEditing((v) => !v);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#F4EBDD] text-[#5B3828] text-xs font-semibold hover:bg-[#E9B9A7]/50 inline-flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editing ? 'Cancel' : 'Edit Profile'}</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="min-h-[44px] px-4 rounded-xl border border-[#5B3828]/20 text-[#5B3828] text-xs font-semibold hover:bg-red-50 hover:text-red-700 hover:border-red-200 inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {editing && (
          <form onSubmit={handleSaveProfile} className="mt-5 pt-5 border-t border-[#5B3828]/10 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-[#5B3828] mb-1">
                Display Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-email" className="block text-xs font-semibold text-[#5B3828] mb-1">
                Email
              </label>
              <input
                id="prof-email"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#5B3828] text-white text-sm font-semibold hover:bg-[#3B2318]"
            >
              Save Changes
            </button>
          </form>
        )}

        {/* Stats Strip */}
        <div className="mt-6 pt-5 border-t border-[#5B3828]/10 grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div>
            <p className="font-display text-2xl font-bold text-[#5B3828] tabular-nums">
              {favCafes.length}
            </p>
            <p className="text-xs text-[#3B2318]/65">Saved spots</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#5B3828] tabular-nums">
              {visitedCafes.length}
            </p>
            <p className="text-xs text-[#3B2318]/65">Visited</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#5B3828] tabular-nums">
              {upcomingVisits.length}
            </p>
            <p className="text-xs text-[#3B2318]/65">Bookings &amp; visits</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#5B3828] tabular-nums">
              {claimedOffers.length}
            </p>
            <p className="text-xs text-[#3B2318]/65">Active passes</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#5B3828] tabular-nums">
              ₹{totalSaved}
            </p>
            <p className="text-xs text-[#3B2318]/65">District savings</p>
          </div>
        </div>
      </section>

      {/* District Dining Wallet & Claimed Passes */}
      <section className="rounded-3xl bg-[#2A170E] text-[#FAF6F0] border border-[#C99565]/30 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Ticket className="w-5 h-5 text-[#C99565]" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                District Dining Passes &amp; Savings
              </h2>
              <p className="text-xs text-[#F4EBDD]/75">
                Instant bill-pay passes claimed across cafés and restaurants
              </p>
            </div>
          </div>
          <span className="text-sm font-bold text-[#E9B9A7] tabular-nums">
            Total Saved: ₹{totalSaved}
          </span>
        </div>

        {claimedOffers.length === 0 ? (
          <p className="text-xs sm:text-sm text-[#F4EBDD]/75 py-1">
            No passes claimed yet. Open any café or restaurant detail page and tap <strong>Claim Pass</strong> on its District offer to track your dining savings here.
          </p>
        ) : (
          <div className="divide-y divide-white/10">
            {claimedOffers.map((offer) => {
              const matchedSpot = cafes.find((c) => c.id === offer.cafeId);
              return (
                <div key={offer.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => matchedSpot && onSelectCafe(matchedSpot)}
                    className="min-w-0 flex-1 text-left hover:opacity-85 transition-opacity"
                  >
                    <p className="text-sm font-semibold text-white truncate">
                      {offer.cafeName} · <span className="text-[#E9B9A7]">{offer.headline}</span>
                    </p>
                    <p className="text-xs text-[#F4EBDD]/70 mt-0.5 tabular-nums">
                      Code <span className="font-mono font-semibold text-white">{offer.code}</span> ·{' '}
                      {offer.area}, {offer.city}
                      {offer.savedAmount > 0 ? ` · Saved ₹${offer.savedAmount}` : ''} · Claimed {offer.claimedAt}
                    </p>
                  </button>
                  {onRemoveClaimedOffer && (
                    <button
                      type="button"
                      onClick={() => onRemoveClaimedOffer(offer.id)}
                      aria-label={`Remove claimed pass for ${offer.cafeName}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#F4EBDD]/60 hover:text-white hover:bg-white/10 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming Visits List */}
      <section className="rounded-3xl bg-white border border-[#5B3828]/10 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#5B3828]" />
            <h2 className="font-display text-lg font-bold text-[#3B2318]">
              Upcoming Visits &amp; Table Bookings ({upcomingVisits.length})
            </h2>
          </div>
          <span className="text-xs text-[#3B2318]/60">Saved locally</span>
        </div>

        {upcomingVisits.length === 0 ? (
          <p className="text-sm text-[#3B2318]/65 py-2">
            No planned visits yet. Open any café or restaurant and tap <strong>Plan My Visit</strong> or <strong>Book / Plan</strong> to save a reminder or table slot here.
          </p>
        ) : (
          <div className="divide-y divide-[#5B3828]/10">
            {upcomingVisits.map((visit) => {
              const matchedCafe = cafes.find((c) => c.id === visit.cafeId);
              return (
                <div
                  key={visit.id}
                  className="py-3.5 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => matchedCafe && onSelectCafe(matchedCafe)}
                    className="min-w-0 flex-1 text-left hover:opacity-80 transition-opacity"
                  >
                    <p className="text-sm font-semibold text-[#3B2318] truncate">
                      {visit.cafeName}
                    </p>
                    <p className="text-xs text-[#5B3828]/70 mt-0.5 tabular-nums">
                      {visit.area}, {visit.city}
                      {visit.guests ? ` · ${visit.guests} guests` : ''}
                      {visit.timeSlot ? ` · ${visit.timeSlot}` : ''}
                      {visit.date ? ` · ${visit.date}` : ''}
                      {visit.offerCode ? ` · Offer ${visit.offerCode}` : ''}
                    </p>
                    <p className="mt-1.5 text-sm text-[#3B2318]/85 leading-snug">
                      {visit.note}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemovePlannedVisit(visit.id)}
                    aria-label={`Remove planned visit to ${visit.cafeName}`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5B3828]/60 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Favourite & Visited Cafés Switcher */}
      <section className="rounded-3xl bg-white border border-[#5B3828]/10 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 p-1 rounded-xl bg-[#F4EBDD] w-fit">
          <button
            type="button"
            onClick={() => setActiveList('favourites')}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeList === 'favourites' ? 'bg-white text-[#3B2318]' : 'text-[#5B3828]/75'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Favourites ({favCafes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveList('visited')}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeList === 'visited' ? 'bg-white text-[#3B2318]' : 'text-[#5B3828]/75'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Visited ({visitedCafes.length})</span>
          </button>
        </div>

        {displayedCafes.length === 0 ? (
          <p className="text-sm text-[#3B2318]/65 py-4">
            {activeList === 'favourites'
              ? 'Save cafés with the heart button to build your shortlist.'
              : 'Open any café detail page and tap "Mark Visited" to track spots you’ve explored.'}
          </p>
        ) : (
          <div className="divide-y divide-[#5B3828]/10">
            {displayedCafes.map((cafe) => (
              <button
                key={cafe.id}
                type="button"
                onClick={() => onSelectCafe(cafe)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF6F0] rounded-xl px-2 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F4EBDD] shrink-0">
                    <CafeImage src={cafe.images[0]} alt={cafe.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#3B2318] truncate">{cafe.name}</p>
                    <p className="text-xs text-[#3B2318]/65 truncate">
                      {cafe.area}, {cafe.city} · {cafe.priceRangeLabel}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5B3828]/50 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Saved Locations & App Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-3xl bg-white border border-[#5B3828]/10 p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#3B2318]">Saved Locations</h2>

          <form onSubmit={handleAddLocation} className="flex gap-2">
            <input
              type="text"
              value={newArea}
              onChange={(e) => setNewArea(e.target.value)}
              placeholder="Add area e.g. Bajaj Nagar..."
              className="flex-1 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm"
            />
            <button
              type="submit"
              aria-label="Add saved location"
              className="min-h-[44px] px-4 rounded-xl bg-[#5B3828] text-white text-sm font-semibold hover:bg-[#3B2318] inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          <div className="space-y-2">
            {user.savedLocations.map((loc) => (
              <div
                key={loc}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] text-sm"
              >
                <span className="flex items-center gap-2 font-medium text-[#3B2318]">
                  <MapPin className="w-4 h-4 text-[#C99565]" />
                  {loc}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveLocation(loc)}
                  aria-label={`Remove ${loc}`}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#5B3828]/60 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white border border-[#5B3828]/10 p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#3B2318]">App Preferences</h2>

          <div className="space-y-3">
            <div>
              <label htmlFor="pref-city" className="block text-xs font-semibold text-[#5B3828] mb-1">
                Default Launch City
              </label>
              <select
                id="pref-city"
                value={user.defaultCity}
                onChange={(e) => onUpdateUser({ defaultCity: e.target.value as CityName | 'All Cities' })}
                className="w-full min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm"
              >
                {CITY_OPTIONS.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pref-budget" className="block text-xs font-semibold text-[#5B3828] mb-1">
                Typical Café Budget
              </label>
              <select
                id="pref-budget"
                value={user.preferredBudget}
                onChange={(e) =>
                  onUpdateUser({ preferredBudget: e.target.value as UserProfile['preferredBudget'] })
                }
                className="w-full min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm"
              >
                <option value="Under ₹200">Under ₹200</option>
                <option value="₹200–₹500">₹200–₹500</option>
                <option value="₹500–₹1,000">₹500–₹1,000</option>
                <option value="Above ₹1,000">Above ₹1,000</option>
              </select>
            </div>

            <div>
              <label htmlFor="pref-ambience" className="block text-xs font-semibold text-[#5B3828] mb-1">
                Preferred Ambience
              </label>
              <select
                id="pref-ambience"
                value={user.preferredAmbience}
                onChange={(e) =>
                  onUpdateUser({ preferredAmbience: e.target.value as AmbienceType })
                }
                className="w-full min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm"
              >
                <option value="Aesthetic">Aesthetic</option>
                <option value="Quiet">Quiet</option>
                <option value="Peaceful">Peaceful</option>
                <option value="Rooftop">Rooftop</option>
                <option value="Outdoor">Outdoor</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>
          </div>
        </section>
      </div>

      {/* Installable PWA & Mobile Packaging Section */}
      <section className="rounded-3xl bg-[#F4EBDD] border border-[#5B3828]/10 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#5B3828] text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#3B2318]">
                CafeHop Mobile App &amp; Store Packaging
              </h2>
              <p className="text-xs sm:text-sm text-[#3B2318]/75 mt-0.5">
                Install this web prototype directly to your home screen as a PWA, or wrap it for Google Play and the iOS App Store.
              </p>
            </div>
          </div>
          <PWAInstallButton />
        </div>

        <button
          type="button"
          onClick={() => setShowPackagingGuide((v) => !v)}
          className="text-xs font-semibold text-[#5B3828] hover:underline"
        >
          {showPackagingGuide ? 'Hide Android & iOS packaging steps' : 'View Android & iOS packaging steps →'}
        </button>

        {showPackagingGuide && (
          <div className="rounded-2xl bg-white p-4 text-xs text-[#3B2318]/80 space-y-2 border border-[#5B3828]/10 leading-relaxed">
            <p>
              <strong>1. Progressive Web App (Active now):</strong> CafeHop includes a Web App Manifest, service worker caching, and mobile touch ergonomics so users on Android Chrome and iOS Safari can install it immediately via “Add to Home Screen”.
            </p>
            <p>
              <strong>2. Packaging for Android &amp; iOS Stores (Capacitor / TWA):</strong> To publish native binaries, run <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">npm run build</code>, wrap the <code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">dist/</code> bundle with <strong>Capacitor</strong> (<code className="bg-[#FAF6F0] px-1.5 py-0.5 rounded">npx cap add android ios</code>) or Android <strong>Bubblewrap TWA</strong>, then compile in Android Studio (AAB for Play Store) and Xcode (IPA for App Store Connect).
            </p>
          </div>
        )}
      </section>

      {/* Downloadable GitHub Repository Export */}
      <section className="rounded-3xl bg-white border border-[#5B3828]/15 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#F4EBDD] text-[#5B3828] flex items-center justify-center shrink-0">
            <Code2 className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#3B2318]">
              Export Source Code for GitHub
            </h2>
            <p className="text-xs sm:text-sm text-[#3B2318]/75 mt-0.5">
              Download a clean, GitHub-ready ZIP archive (excluding <code className="bg-[#FAF6F0] px-1 rounded">node_modules</code> &amp; <code className="bg-[#FAF6F0] px-1 rounded">.env</code>) with ready-to-run git push commands.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenGitHubExport}
          className="min-h-[44px] px-4 rounded-xl bg-[#5B3828] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B2318] transition-colors inline-flex items-center justify-center gap-2 shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download for GitHub</span>
        </button>
      </section>
    </div>
  );
};
