import React, { useState } from 'react';
import { Check, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { CITY_OPTIONS, POPULAR_AREAS_BY_CITY } from '../data/cafes';
import type { CityName } from '../types/cafe';

interface CitySelectorModalProps {
  isOpen: boolean;
  selectedCity: CityName | 'All Cities';
  onSelectCity: (city: CityName | 'All Cities') => void;
  onSelectArea: (area: string) => void;
  onClose: () => void;
}

const CITY_COORDS: Array<{ city: CityName; lat: number; lng: number }> = [
  { city: 'Nagpur', lat: 21.1458, lng: 79.0882 },
  { city: 'Pune', lat: 18.5204, lng: 73.8567 },
  { city: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { city: 'Delhi', lat: 28.6139, lng: 77.209 },
  { city: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
];

export const CitySelectorModal: React.FC<CitySelectorModalProps> = ({
  isOpen,
  selectedCity,
  onSelectCity,
  onSelectArea,
  onClose,
}) => {
  const [areaSearch, setAreaSearch] = useState('');
  const [geoStatus, setGeoStatus] = useState<string>('');
  const [isLocating, setIsLocating] = useState(false);

  if (!isOpen) return null;

  const handleUseLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('Geolocation is not supported in this browser. Pick a city manually below.');
      return;
    }

    setIsLocating(true);
    setGeoStatus('Requesting location permission...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        let nearest: CityName = 'Nagpur';
        let bestDist = Infinity;

        for (const item of CITY_COORDS) {
          const d = Math.hypot(latitude - item.lat, longitude - item.lng);
          if (d < bestDist) {
            bestDist = d;
            nearest = item.city;
          }
        }

        setIsLocating(false);
        setGeoStatus(`Nearest CafeHop launch city detected: ${nearest}.`);
        onSelectCity(nearest);
      },
      () => {
        setIsLocating(false);
        setGeoStatus('Location permission declined or unavailable. Select a city manually.');
      },
      { timeout: 6000 }
    );
  };

  const areas = POPULAR_AREAS_BY_CITY[selectedCity] || POPULAR_AREAS_BY_CITY.Nagpur;
  const filteredAreas = areas.filter((a) =>
    a.toLowerCase().includes(areaSearch.trim().toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] text-[#3B2318] p-6 max-h-[88vh] overflow-y-auto border border-[#5B3828]/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#5B3828]/20 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#3B2318]">Choose Location</h2>
            <p className="text-xs text-[#3B2318]/65 mt-0.5">
              Initial launch city: Nagpur · Explore cafés across India
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location selector"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#F4EBDD] text-[#5B3828]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Use Current Location */}
        <button
          type="button"
          onClick={handleUseLocation}
          disabled={isLocating}
          className="mt-4 w-full min-h-[48px] rounded-2xl bg-[#5B3828] text-[#FAF6F0] px-4 flex items-center justify-center gap-2 text-sm font-semibold hover:bg-[#3B2318] active:scale-[0.98] transition-all disabled:opacity-60"
        >
          <LocateFixed className="w-4 h-4 text-[#E9B9A7]" />
          <span>{isLocating ? 'Detecting Nearest City...' : 'Use Current Location'}</span>
        </button>

        {geoStatus && (
          <p className="mt-2.5 text-xs text-[#5B3828] bg-[#F4EBDD] px-3.5 py-2 rounded-xl">
            {geoStatus}
          </p>
        )}

        {/* Manual City Selection */}
        <div className="mt-6">
          <h3 className="text-xs font-semibold text-[#5B3828]/80 mb-2.5">Select City</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CITY_OPTIONS.map((city) => {
              const active = selectedCity === city;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => onSelectCity(city)}
                  className={`min-h-[44px] px-3 rounded-xl text-sm font-medium flex items-center justify-between border transition-colors ${
                    active
                      ? 'bg-[#5B3828] text-white border-[#5B3828]'
                      : 'bg-white text-[#3B2318] border-[#5B3828]/15 hover:bg-[#F4EBDD]'
                  }`}
                >
                  <span className="truncate">{city}</span>
                  {active && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Area Search */}
        <div className="mt-6">
          <h3 className="text-xs font-semibold text-[#5B3828]/80 mb-2.5">
            Search Cafés by Neighbourhood ({selectedCity})
          </h3>
          <div className="relative">
            <Search className="w-4 h-4 text-[#5B3828]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={areaSearch}
              onChange={(e) => setAreaSearch(e.target.value)}
              placeholder="Type area e.g. Dharampeth, Civil Lines..."
              className="w-full min-h-[44px] rounded-xl bg-white border border-[#5B3828]/15 pl-10 pr-4 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {filteredAreas.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => {
                  onSelectArea(area);
                  onClose();
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-white border border-[#5B3828]/15 text-xs font-medium text-[#5B3828] hover:bg-[#F4EBDD] inline-flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C99565]" />
                <span>{area}</span>
              </button>
            ))}
            {areaSearch.trim() && (
              <button
                type="button"
                onClick={() => {
                  onSelectArea(areaSearch.trim());
                  onClose();
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#C99565] text-[#1E100A] text-xs font-semibold hover:bg-[#E9B9A7]"
              >
                Search “{areaSearch.trim()}”
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
