import React, { useState } from 'react';
import { ArrowRight, Code2, Coffee, Sparkles, User, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CafeImage } from './CafeImage';
import { PWAInstallButton } from './PWAStatus';

interface WelcomeScreenProps {
  onEnterApp: (user?: { name: string; email: string; mode: 'guest' | 'member' }) => void;
  onOpenGitHubExport?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onEnterApp,
  onOpenGitHubExport,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (authMode === 'signup' && !name.trim()) {
      setError('Please enter your name so we can personalise your greeting.');
      return;
    }

    if (!password.trim() || password.length < 4) {
      setError('Please enter at least 4 characters for your passcode.');
      return;
    }

    const displayName =
      authMode === 'signup'
        ? name.trim()
        : email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    onEnterApp({
      name: displayName,
      email: email.trim(),
      mode: 'member',
    });
  };

  return (
    <div className="min-h-screen bg-[#24140D] text-[#FAF6F0] lg:grid lg:grid-cols-12 lg:items-stretch">
      {/* Visual Hero Panel */}
      <div className="relative min-h-[100dvh] lg:min-h-screen lg:col-span-7 flex flex-col justify-between overflow-hidden">
        <CafeImage
          src="/src/assets/images/real/welcome_hero.jpg"
          alt="Warm sunlit coffee house interior with cozy café seating"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E100A] via-[#1E100A]/65 to-[#1E100A]/30" />

        <div className="relative z-10 p-6 sm:p-10 flex items-center justify-between">
          <BrandLogo variant="light" size="lg" />
          <span className="text-xs font-medium tracking-wide text-[#F4EBDD]/85">
            Discover. Explore. Repeat.
          </span>
        </div>

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-xl">
          <p className="text-xs sm:text-sm font-medium text-[#E9B9A7] mb-3">
            Now exploring Nagpur, Pune, Mumbai, Delhi &amp; Bengaluru
          </p>
          <h1
            className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.08] tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Find Your Next Favourite Café &amp; Dining Spot.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#F4EBDD]/85 leading-relaxed max-w-md">
            Explore 80 curated cafés &amp; restaurants, unlock instant dining discounts, and book tables around you.
          </p>

          {/* Mobile Action Controls */}
          <div className="mt-8 space-y-3 lg:hidden">
            <button
              type="button"
              onClick={() => onEnterApp({ name: 'Coffee Lover', email: 'guest@cafehop.app', mode: 'guest' })}
              className="w-full min-h-[48px] rounded-2xl bg-[#C99565] text-[#1E100A] font-semibold text-base flex items-center justify-center gap-2 hover:bg-[#E9B9A7] active:scale-[0.98] transition-all"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setAuthMode('login');
                }}
                className="min-h-[44px] rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 text-white font-medium text-sm hover:bg-white/20 transition-colors"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setAuthMode('signup');
                }}
                className="min-h-[44px] rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 text-white font-medium text-sm hover:bg-white/20 transition-colors"
              >
                Sign Up
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => onEnterApp({ name: 'Coffee Lover', email: 'guest@cafehop.app', mode: 'guest' })}
                className="min-h-[44px] text-sm font-medium text-[#E9B9A7] hover:text-white underline underline-offset-4 transition-colors"
              >
                Continue as Guest
              </button>
              <div className="flex items-center gap-2">
                {onOpenGitHubExport && (
                  <button
                    type="button"
                    onClick={onOpenGitHubExport}
                    className="min-h-[40px] px-3 rounded-xl bg-white/12 border border-white/20 text-xs font-medium text-white hover:bg-white/20 inline-flex items-center gap-1.5"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>GitHub ZIP</span>
                  </button>
                )}
                <PWAInstallButton compact label="Get Mobile App" variant="outline" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Right Onboarding Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#FAF6F0] text-[#3B2318] flex-col justify-center p-12">
        <div className="max-w-md w-full mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B3828] mb-4">
            <Coffee className="w-4 h-4 text-[#C99565]" />
            <span>Curated Cafés, Dining &amp; District Deals</span>
          </div>

          <h2 className="font-display text-3xl font-bold tracking-tight text-[#3B2318]">
            Your city’s café &amp; dining pass, personalised.
          </h2>
          <p className="mt-3 text-sm text-[#3B2318]/75 leading-relaxed">
            Discover 53 cafés and 27 signature restaurants, unlock up to 40% OFF instant bill-pay offers, reserve tables, and match with AI-guided picks starting in Nagpur.
          </p>

          <div className="mt-8 space-y-3">
            <button
              type="button"
              onClick={() => onEnterApp({ name: 'Coffee Lover', email: 'guest@cafehop.app', mode: 'guest' })}
              className="w-full min-h-[48px] rounded-2xl bg-[#5B3828] text-[#FAF6F0] font-semibold text-base flex items-center justify-center gap-2 hover:bg-[#3B2318] active:scale-[0.98] transition-all"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setAuthMode('login');
                }}
                className="min-h-[44px] rounded-2xl bg-white border border-[#5B3828]/15 text-[#5B3828] font-medium text-sm hover:bg-[#F4EBDD] transition-colors"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setAuthMode('signup');
                }}
                className="min-h-[44px] rounded-2xl bg-white border border-[#5B3828]/15 text-[#5B3828] font-medium text-sm hover:bg-[#F4EBDD] transition-colors"
              >
                Sign Up
              </button>
            </div>

            <button
              type="button"
              onClick={() => onEnterApp({ name: 'Coffee Lover', email: 'guest@cafehop.app', mode: 'guest' })}
              className="w-full min-h-[44px] rounded-2xl text-sm font-medium text-[#5B3828]/80 hover:text-[#3B2318] hover:bg-[#F4EBDD]/60 transition-colors flex items-center justify-center gap-1.5"
            >
              <User className="w-4 h-4" />
              <span>Continue as Guest</span>
            </button>

            <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
              <PWAInstallButton label="Download for iOS & Android" />
              {onOpenGitHubExport && (
                <button
                  type="button"
                  onClick={onOpenGitHubExport}
                  className="min-h-[44px] px-4 rounded-xl bg-white border border-[#5B3828]/20 text-xs font-semibold text-[#5B3828] hover:bg-[#F4EBDD] inline-flex items-center gap-1.5"
                >
                  <Code2 className="w-4 h-4" />
                  <span>GitHub ZIP</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#5B3828]/10 grid grid-cols-3 gap-4 text-left">
            <div>
              <p className="font-display text-xl font-bold text-[#5B3828] tabular-nums">70</p>
              <p className="text-xs text-[#3B2318]/65">Cafés &amp; Restaurants</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[#5B3828] tabular-nums">40%</p>
              <p className="text-xs text-[#3B2318]/65">Max District OFF</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[#5B3828] flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-[#C99565]" /> AI
              </p>
              <p className="text-xs text-[#3B2318]/65">Concierge Match</p>
            </div>
          </div>
        </div>
      </div>

      {/* Login / Sign Up Modal Sheet */}
      {authMode && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setAuthMode(null)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] text-[#3B2318] p-6 border border-[#5B3828]/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#5B3828]/20 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#3B2318]">
                {authMode === 'login' ? 'Welcome back to CafeHop' : 'Create your CafeHop pass'}
              </h3>
              <button
                type="button"
                onClick={() => setAuthMode(null)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#F4EBDD] text-[#5B3828]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#3B2318]/70">
              Your favourites, reviews, and city preferences stay saved right on your device.
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
              {authMode === 'signup' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-[#5B3828] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Bhumika Manwatkar"
                    className="w-full min-h-[44px] rounded-xl bg-white border border-[#5B3828]/20 px-3.5 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#5B3828] mb-1.5">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] rounded-xl bg-white border border-[#5B3828]/20 px-3.5 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#5B3828] mb-1.5">
                  Passcode
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full min-h-[44px] rounded-xl bg-white border border-[#5B3828]/20 px-3.5 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-red-700 bg-red-50 px-3 py-2 rounded-xl border border-red-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-2xl bg-[#5B3828] text-white font-semibold text-sm hover:bg-[#3B2318] active:scale-[0.98] transition-all"
              >
                {authMode === 'login' ? 'Login & Explore' : 'Create Account'}
              </button>
            </form>

            <div className="mt-4 pt-3 border-t border-[#5B3828]/10 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setAuthMode(authMode === 'login' ? 'signup' : 'login');
                }}
                className="min-h-[40px] text-[#5B3828] font-medium hover:underline"
              >
                {authMode === 'login' ? 'New here? Sign Up' : 'Already have an account? Login'}
              </button>
              <button
                type="button"
                onClick={() => onEnterApp({ name: 'Coffee Lover', email: 'guest@cafehop.app', mode: 'guest' })}
                className="min-h-[40px] text-[#3B2318]/70 hover:text-[#3B2318]"
              >
                Skip as Guest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
