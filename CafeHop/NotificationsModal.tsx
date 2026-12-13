import React from 'react';
import { Bell, Coffee, Compass, X } from 'lucide-react';
import type { Cafe } from '../types/cafe';

interface NotificationsModalProps {
  isOpen: boolean;
  cafes: Cafe[];
  onSelectCafe: (cafe: Cafe) => void;
  onClose: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  cafes,
  onSelectCafe,
  onClose,
}) => {
  if (!isOpen) return null;

  const featured = cafes.slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] text-[#3B2318] p-6 border border-[#5B3828]/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#5B3828]/20 rounded-full mx-auto mb-4 sm:hidden" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#5B3828]" />
            <h2 className="font-display text-lg font-bold">CafeHop Highlights</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#F4EBDD] text-[#5B3828]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#3B2318]/65 mt-1">
          Curated sample picks across our launch neighbourhoods.
        </p>

        <div className="mt-4 divide-y divide-[#5B3828]/10">
          {featured.map((cafe, idx) => (
            <button
              key={cafe.id}
              type="button"
              onClick={() => {
                onSelectCafe(cafe);
                onClose();
              }}
              className="w-full py-3.5 text-left flex items-start gap-3 hover:bg-[#F4EBDD]/60 rounded-xl px-2 transition-colors"
            >
              <span className="w-9 h-9 rounded-full bg-[#F4EBDD] flex items-center justify-center shrink-0 text-[#5B3828]">
                {idx === 0 ? <Coffee className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#3B2318] truncate">{cafe.name}</p>
                <p className="text-xs text-[#3B2318]/75 mt-0.5 line-clamp-2">
                  {idx === 0
                    ? `Trending in ${cafe.area}: try ${cafe.popularMenu[0]?.name}.`
                    : idx === 1
                    ? `Quiet study tables & Wi-Fi ready in ${cafe.area}.`
                    : `Golden hour rooftop seating in ${cafe.area}, ${cafe.city}.`}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
