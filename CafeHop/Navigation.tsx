import React from 'react';
import { Bell, Compass, Heart, Home, MapPin, Sparkles, User } from 'lucide-react';
import type { AppTab, CityName } from '../types/cafe';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAStatus';

interface TopBarProps {
  selectedCity: CityName | 'All Cities';
  onOpenLocationModal: () => void;
  onOpenNotifications: () => void;
  onLogoClick: () => void;
}

export const MobileTopBar: React.FC<TopBarProps> = ({
  selectedCity,
  onOpenLocationModal,
  onOpenNotifications,
  onLogoClick,
}) => {
  return (
    <header className="sticky top-0 z-30 h-14 px-4 bg-[#FAF6F0]/90 backdrop-blur-md border-b border-[#5B3828]/10 flex items-center justify-between gap-3 md:hidden">
      <button
        type="button"
        onClick={onLogoClick}
        className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3828] rounded-xl"
      >
        <BrandLogo size="sm" />
      </button>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onOpenLocationModal}
          className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#5B3828]/15 text-xs font-semibold text-[#5B3828] inline-flex items-center gap-1 max-w-[120px]"
        >
          <MapPin className="w-3.5 h-3.5 text-[#C99565] shrink-0" />
          <span className="truncate">{selectedCity}</span>
        </button>

        <PWAInstallButton iconOnly />

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Open highlights and notifications"
          className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#F4EBDD] text-[#5B3828]"
        >
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};

interface DesktopHeaderProps {
  activeTab: AppTab;
  selectedCity: CityName | 'All Cities';
  favouriteCount: number;
  onChangeTab: (tab: AppTab) => void;
  onOpenLocationModal: () => void;
  onOpenNotifications: () => void;
  onOpenFindMyCafe: () => void;
}

export const DesktopTopBar: React.FC<DesktopHeaderProps> = ({
  activeTab,
  selectedCity,
  favouriteCount,
  onChangeTab,
  onOpenLocationModal,
  onOpenNotifications,
  onOpenFindMyCafe,
}) => {
  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Explore' },
    { id: 'favourites', label: `Favourites${favouriteCount > 0 ? ` (${favouriteCount})` : ''}` },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <header className="hidden md:flex sticky top-0 z-30 bg-[#FAF6F0]/92 backdrop-blur-md border-b border-[#5B3828]/10">
      <div className="max-w-7xl w-full mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangeTab('home')}
          className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3828] rounded-xl"
        >
          <BrandLogo size="md" />
        </button>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav className="flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-[#3B2318] border-[#5B3828] font-semibold'
                    : 'text-[#5B3828]/70 border-transparent hover:text-[#3B2318] hover:border-[#C99565]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenLocationModal}
            className="text-sm font-medium text-[#5B3828]/80 hover:text-[#3B2318] whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            <MapPin className="w-3.5 h-3.5 text-[#C99565]" />
            <span>{selectedCity}</span>
          </button>
        </nav>

        {/* Zone 3: Single Primary Action + Bell */}
        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Open notifications"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#F4EBDD] text-[#5B3828]"
          >
            <Bell className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenFindMyCafe}
            className="min-h-[40px] px-4 rounded-xl bg-[#5B3828] text-white text-xs font-semibold hover:bg-[#3B2318] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E9B9A7]" />
            <span>Find My Cafe</span>
          </button>
        </div>
      </div>
    </header>
  );
};

interface BottomNavProps {
  activeTab: AppTab;
  favouriteCount: number;
  onChangeTab: (tab: AppTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  favouriteCount,
  onChangeTab,
}) => {
  const tabs: Array<{
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'favourites', label: 'Favourites', icon: Heart },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/92 backdrop-blur-md border-t border-[#5B3828]/12 md:hidden pb-safe"
    >
      <div className="grid grid-cols-4 items-center h-16">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative min-h-[48px] flex flex-col items-center justify-center transition-colors ${
                active ? 'text-[#5B3828]' : 'text-[#5B3828]/55 hover:text-[#5B3828]'
              }`}
            >
              <Icon className={`w-[22px] h-[22px] ${active && id === 'favourites' ? 'fill-[#5B3828]' : ''}`} />
              <span className="text-[11px] font-medium tracking-tight mt-0.5">{label}</span>
              {id === 'favourites' && favouriteCount > 0 && (
                <span className="sr-only">({favouriteCount} saved)</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
