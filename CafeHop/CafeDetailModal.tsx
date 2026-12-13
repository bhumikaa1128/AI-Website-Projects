import React, { useRef, useState } from 'react';
import {
  CalendarPlus,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Copy,
  ExternalLink,
  Heart,
  ImagePlus,
  MapPin,
  Navigation,
  Percent,
  Star,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import type { Cafe, ClaimedOffer, PlannedVisit, Review } from '../types/cafe';
import { CafeImage } from './CafeImage';

interface CafeDetailModalProps {
  cafe: Cafe | null;
  isFavourite: boolean;
  isVisited: boolean;
  upcomingVisits: PlannedVisit[];
  claimedOffers?: ClaimedOffer[];
  userName: string;
  onToggleFavourite: (id: string) => void;
  onToggleVisited: (id: string) => void;
  onAddReview: (cafeId: string, review: Omit<Review, 'id' | 'date'>) => void;
  onAddPlannedVisit: (visit: Omit<PlannedVisit, 'id' | 'createdAt'>) => void;
  onClaimOffer?: (offer: Omit<ClaimedOffer, 'id' | 'claimedAt'>) => void;
  onClose: () => void;
}

const TIME_SLOTS = ['1:00 PM', '4:30 PM', '7:30 PM', '9:00 PM'];
const GUEST_OPTIONS = [2, 3, 4, 6, 8];

export const CafeDetailModal: React.FC<CafeDetailModalProps> = ({
  cafe,
  isFavourite,
  isVisited,
  upcomingVisits,
  claimedOffers = [],
  userName,
  onToggleFavourite,
  onToggleVisited,
  onAddReview,
  onAddPlannedVisit,
  onClaimOffer,
  onClose,
}) => {
  const [activePhoto, setActivePhoto] = useState(0);
  const [showDirections, setShowDirections] = useState(false);
  const [showPlanVisit, setShowPlanVisit] = useState(false);
  const [visitNote, setVisitNote] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitGuests, setVisitGuests] = useState<number>(2);
  const [visitTimeSlot, setVisitTimeSlot] = useState<string>('7:30 PM');
  const [visitSaved, setVisitSaved] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [billInput, setBillInput] = useState<string>(
    cafe ? String(cafe.estimatedPriceForTwo) : '800'
  );
  const [offerJustClaimed, setOfferJustClaimed] = useState(false);

  const [reviewAuthor, setReviewAuthor] = useState(userName || 'Coffee Lover');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewPurpose, setReviewPurpose] = useState('Friends Hangout');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhoto, setReviewPhoto] = useState<string>('');
  const [reviewPhotoName, setReviewPhotoName] = useState<string>('');
  const [photoError, setPhotoError] = useState<string>('');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  if (!cafe) return null;

  const photos = cafe.images.length > 0 ? cafe.images : [''];
  const currentIdx = activePhoto % photos.length;
  const parsedBill = Math.max(0, Number.parseInt(billInput.replace(/[^0-9]/g, ''), 10) || 0);
  const offer = cafe.offer;
  const rawSavings = offer ? Math.round((parsedBill * offer.discountPercent) / 100) : 0;
  const computedSavings = offer
    ? offer.maxSavings
      ? Math.min(rawSavings, offer.maxSavings)
      : rawSavings
    : 0;
  const netPayable = Math.max(0, parsedBill - computedSavings);
  const existingClaim = offer
    ? claimedOffers.find((c) => c.cafeId === cafe.id && c.code === offer.code)
    : undefined;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${cafe.name}, ${cafe.address}`);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const handleCopyCode = async () => {
    if (!offer) return;
    try {
      await navigator.clipboard.writeText(offer.code);
    } catch {
      // Fallback handled cleanly
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleClaimOfferClick = () => {
    if (!offer || !onClaimOffer) return;
    onClaimOffer({
      cafeId: cafe.id,
      cafeName: cafe.name,
      area: cafe.area,
      city: cafe.city,
      code: offer.code,
      headline: offer.headline,
      discountPercent: offer.discountPercent,
      billAmount: parsedBill > 0 ? parsedBill : undefined,
      savedAmount: computedSavings,
    });
    setOfferJustClaimed(true);
    setTimeout(() => setOfferJustClaimed(false), 2500);
  };

  const processImageFile = (file: File) => {
    setPhotoError('');
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('Please choose a photo smaller than 10 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;

      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setReviewPhoto(canvas.toDataURL('image/jpeg', 0.78));
        } else {
          setReviewPhoto(result);
        }
        setReviewPhotoName(file.name);
      };
      img.onerror = () => {
        setPhotoError('Could not load that image. Please try another photo.');
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    e.target.value = '';
  };

  const handleClearPhoto = () => {
    setReviewPhoto('');
    setReviewPhotoName('');
    setPhotoError('');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    onAddReview(cafe.id, {
      author: reviewAuthor.trim() || 'Coffee Lover',
      rating: reviewRating,
      comment: reviewComment.trim(),
      visitPurpose: reviewPurpose,
      photoUrl: reviewPhoto || undefined,
    });

    setReviewComment('');
    handleClearPhoto();
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 2500);
  };

  const handlePlanVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cafe) return;
    const cleanedNote =
      visitNote.trim() ||
      (cafe.tableBookingAvailable ? `Table for ${visitGuests} at ${cafe.name}` : `Visit ${cafe.name}`);
    onAddPlannedVisit({
      cafeId: cafe.id,
      cafeName: cafe.name,
      area: cafe.area,
      city: cafe.city,
      note: cleanedNote,
      date: visitDate || undefined,
      guests: cafe.tableBookingAvailable ? visitGuests : undefined,
      timeSlot: cafe.tableBookingAvailable ? visitTimeSlot : undefined,
      offerCode: offer?.code,
    });
    setVisitNote('');
    setVisitDate('');
    setVisitSaved(true);
    setTimeout(() => setVisitSaved(false), 2500);
  };

  const mapsQuery = encodeURIComponent(`${cafe.name}, ${cafe.area}, ${cafe.city}`);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl h-[92dvh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] text-[#3B2318] flex flex-col overflow-hidden border border-[#5B3828]/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar inside Detail View */}
        <div className="flex items-center justify-between px-5 py-3 bg-white/90 backdrop-blur-md border-b border-[#5B3828]/10 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-2 -ml-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#5B3828] hover:text-[#3B2318]"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Back</span>
          </button>

          <span className="text-xs font-medium text-[#5B3828]/70 truncate max-w-[200px]">
            {cafe.venueType === 'Restaurant' ? 'Dining & District Offer' : 'Café & District Offer'}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleFavourite(cafe.id)}
              aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#F4EBDD] text-[#5B3828]"
            >
              <Heart className={`w-5 h-5 ${isFavourite ? 'fill-[#5B3828] text-[#5B3828]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close spot details"
              className="min-h-[44px] min-w-[44px] hidden sm:flex items-center justify-center rounded-full hover:bg-[#F4EBDD] text-[#5B3828]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Multi-photo Gallery */}
          <div className="relative aspect-[16/10] bg-[#F4EBDD]">
            <CafeImage
              src={photos[currentIdx]}
              alt={`${cafe.name} photo ${currentIdx + 1}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActivePhoto((p) => (p - 1 + photos.length) % photos.length)}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/85 text-[#3B2318] hover:bg-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhoto((p) => (p + 1) % photos.length)}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/85 text-[#3B2318] hover:bg-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs">
              <span>
                {cafe.venueType === 'Restaurant' ? `Restaurant · ${cafe.category}` : cafe.category} ·{' '}
                {cafe.priceTier}
              </span>
              <span className="tabular-nums font-medium">
                {currentIdx + 1} / {photos.length}
              </span>
            </div>
          </div>

          {photos.length > 1 && (
            <div className="px-5 pt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {photos.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActivePhoto(i)}
                  className={`h-14 w-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    currentIdx === i ? 'border-[#5B3828]' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <CafeImage src={img} alt={`${cafe.name} thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Core Header Info */}
          <div className="p-5 sm:p-6 space-y-6">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#5B3828]/75 mb-1">
                    {cafe.venueType === 'Restaurant' ? (
                      <Utensils className="w-3.5 h-3.5 text-[#C99565]" />
                    ) : (
                      <Coffee className="w-3.5 h-3.5 text-[#C99565]" />
                    )}
                    <span>
                      {cafe.venueType}
                      {cafe.cuisine ? ` · ${cafe.cuisine}` : ''}
                    </span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3B2318] leading-tight">
                    {cafe.name}
                  </h1>
                  <p className="mt-1.5 text-sm text-[#5B3828]/80 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0 text-[#C99565] mt-0.5" />
                    <span>{cafe.address}</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="inline-flex items-center gap-1 text-base font-bold text-[#3B2318] tabular-nums">
                    <Star className="w-4 h-4 fill-[#C99565] text-[#C99565]" />
                    <span>{cafe.rating.toFixed(1)}</span>
                  </div>
                  <p className="text-xs text-[#5B3828]/70 tabular-nums">{cafe.reviewCount} reviews</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#3B2318]/80 border-y border-[#5B3828]/10 py-3">
                <span className="font-semibold text-[#5B3828] tabular-nums">
                  Est. {cafe.priceRangeLabel} for two
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#C99565]" />
                  <span>{cafe.demoHours}</span>
                </span>
              </div>

              {/* District Offer & Instant Bill-Pay Savings Calculator */}
              {offer && (
                <div className="mt-4 rounded-2xl bg-[#2A170E] text-[#FAF6F0] p-4 sm:p-5 border border-[#C99565]/35 space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E9B9A7]">
                        <Percent className="w-3.5 h-3.5" />
                        <span>District {offer.offerType}</span>
                      </div>
                      <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                        {offer.headline}
                      </h2>
                      <p className="text-xs text-[#F4EBDD]/75 mt-1">{offer.terms}</p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="min-h-[40px] px-3 rounded-xl bg-white/10 border border-[#C99565]/40 text-xs font-mono font-semibold text-[#FAF6F0] hover:bg-white/20 inline-flex items-center gap-1.5 shrink-0"
                    >
                      <Ticket className="w-3.5 h-3.5 text-[#C99565]" />
                      <span>{copiedCode ? 'Copied!' : offer.code}</span>
                      <Copy className="w-3 h-3 opacity-75" />
                    </button>
                  </div>

                  <div className="rounded-xl bg-black/25 border border-white/10 p-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-5">
                      <label htmlFor="bill-amount-calc" className="block text-[11px] font-medium text-[#E9B9A7] mb-1">
                        Enter Est. Bill (₹)
                      </label>
                      <input
                        id="bill-amount-calc"
                        type="number"
                        min={50}
                        max={50000}
                        step={50}
                        value={billInput}
                        onChange={(e) => setBillInput(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl bg-[#1E100A] border border-[#C99565]/35 px-3 text-sm font-semibold text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E9B9A7]"
                      />
                    </div>

                    <div className="sm:col-span-4 flex sm:flex-col justify-between gap-1 text-xs">
                      <div>
                        <span className="text-[#F4EBDD]/65">Instant savings: </span>
                        <span className="font-bold text-[#E9B9A7] tabular-nums">
                          -₹{computedSavings}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#F4EBDD]/65">Pay at table: </span>
                        <span className="font-bold text-white tabular-nums text-sm">
                          ₹{netPayable}
                        </span>
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <button
                        type="button"
                        onClick={handleClaimOfferClick}
                        className="w-full min-h-[44px] px-3 rounded-xl bg-[#C99565] text-[#1E100A] text-xs font-bold hover:bg-[#E9B9A7] active:scale-[0.98] transition-all"
                      >
                        {offerJustClaimed
                          ? 'Pass Claimed!'
                          : existingClaim
                          ? 'Update Pass'
                          : 'Claim Pass'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleFavourite(cafe.id)}
                  className={`min-h-[44px] rounded-xl px-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                    isFavourite
                      ? 'bg-[#5B3828] text-white'
                      : 'bg-white border border-[#5B3828]/20 text-[#5B3828] hover:bg-[#F4EBDD]'
                  }`}
                >
                  <Heart className={`w-4 h-4 shrink-0 ${isFavourite ? 'fill-white' : ''}`} />
                  <span className="truncate">{isFavourite ? 'Saved' : 'Favourite'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPlanVisit((v) => !v)}
                  className={`min-h-[44px] rounded-xl px-3 text-sm font-semibold flex items-center justify-center gap-2 border transition-colors ${
                    showPlanVisit || upcomingVisits.length > 0
                      ? 'bg-[#F4EBDD] border-[#5B3828]/35 text-[#5B3828]'
                      : 'bg-white border-[#5B3828]/20 text-[#5B3828] hover:bg-[#F4EBDD]'
                  }`}
                >
                  <CalendarPlus className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {cafe.tableBookingAvailable ? 'Book / Plan' : 'Plan My Visit'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowDirections((v) => !v)}
                  className="min-h-[44px] rounded-xl px-3 bg-[#C99565] text-[#1E100A] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#E9B9A7] transition-colors"
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span className="truncate">Directions</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleVisited(cafe.id)}
                  className={`min-h-[44px] rounded-xl px-3 text-sm font-medium flex items-center justify-center gap-2 border transition-colors ${
                    isVisited
                      ? 'bg-[#F4EBDD] border-[#5B3828]/30 text-[#5B3828]'
                      : 'bg-white border-[#5B3828]/15 text-[#3B2318]/80 hover:bg-[#F4EBDD]/50'
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span className="truncate">{isVisited ? 'Visited' : 'Mark Visited'}</span>
                </button>
              </div>

              {/* Plan My Visit / Book Table Drawer */}
              {showPlanVisit && (
                <form
                  onSubmit={handlePlanVisitSubmit}
                  className="mt-3 p-4 rounded-2xl bg-white border border-[#5B3828]/15 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#5B3828]">
                      {cafe.tableBookingAvailable ? 'Reserve Table & Plan Visit' : 'Plan My Visit'} ·{' '}
                      {cafe.name}
                    </p>
                    <span className="text-[11px] text-[#5B3828]/65">
                      Saved to Upcoming Visits in Profile
                    </span>
                  </div>

                  {cafe.tableBookingAvailable && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="visit-guests" className="block text-[11px] font-semibold text-[#5B3828] mb-1">
                          Table Guests
                        </label>
                        <select
                          id="visit-guests"
                          value={visitGuests}
                          onChange={(e) => setVisitGuests(Number(e.target.value))}
                          className="w-full min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm text-[#3B2318]"
                        >
                          {GUEST_OPTIONS.map((g) => (
                            <option key={g} value={g}>
                              {g} Guests
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="visit-slot" className="block text-[11px] font-semibold text-[#5B3828] mb-1">
                          Preferred Time Slot
                        </label>
                        <select
                          id="visit-slot"
                          value={visitTimeSlot}
                          onChange={(e) => setVisitTimeSlot(e.target.value)}
                          className="w-full min-h-[42px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm text-[#3B2318]"
                        >
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={visitNote}
                      onChange={(e) => setVisitNote(e.target.value)}
                      placeholder="Add a note or dish reminder (e.g. Window table)"
                      className="sm:col-span-2 min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
                    />
                    <input
                      type="date"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      aria-label="Planned visit date"
                      className="min-h-[44px] rounded-xl bg-[#FAF6F0] border border-[#5B3828]/15 px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="submit"
                      className="min-h-[44px] px-5 rounded-xl bg-[#5B3828] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B2318] transition-colors"
                    >
                      {cafe.tableBookingAvailable
                        ? `Confirm Table${offer ? ` · ${offer.code}` : ''}`
                        : 'Save to Upcoming Visits'}
                    </button>
                    {visitSaved && (
                      <span className="text-xs font-semibold text-[#5B3828]">
                        Added to Upcoming Visits!
                      </span>
                    )}
                  </div>

                  {upcomingVisits.length > 0 && (
                    <div className="pt-2.5 border-t border-[#5B3828]/10 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#5B3828]/75">
                        Your reminders &amp; bookings for this spot:
                      </p>
                      {upcomingVisits.map((v) => (
                        <p key={v.id} className="text-xs text-[#3B2318]/85">
                          • {v.note}
                          {v.guests ? ` · ${v.guests} guests` : ''}
                          {v.timeSlot ? ` at ${v.timeSlot}` : ''}
                          {v.date ? ` (${v.date})` : ''}
                          {v.offerCode ? ` · Offer ${v.offerCode}` : ''}
                        </p>
                      ))}
                    </div>
                  )}
                </form>
              )}

              {/* In-app Directions Drawer */}
              {showDirections && (
                <div className="mt-3 p-4 rounded-2xl bg-white border border-[#5B3828]/15 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#5B3828]">
                      Neighbourhood Guide · {cafe.area}, {cafe.city}
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="text-xs font-medium text-[#5B3828] hover:underline inline-flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedAddress ? 'Copied!' : 'Copy address'}</span>
                    </button>
                  </div>
                  <p className="text-xs text-[#3B2318]/75 leading-relaxed">
                    {cafe.address}. Look for {cafe.area} landmark signage; sample directory entry.
                  </p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B3828] hover:underline pt-1"
                  >
                    <span>Search area in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Ambience Description */}
            <section>
              <h2 className="font-display text-base font-bold text-[#3B2318]">About &amp; Ambience</h2>
              <p className="mt-2 text-sm text-[#3B2318]/80 leading-relaxed">{cafe.description}</p>
              <p className="mt-2 text-sm text-[#5B3828]/85 leading-relaxed">{cafe.ambienceDescription}</p>
              <p className="mt-2.5 text-xs text-[#5B3828]/70">
                Vibe: {cafe.ambienceTags.join(' · ')} — Best for {cafe.purposes.join(', ')}
              </p>
            </section>

            {/* Popular Menu Items */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-base font-bold text-[#3B2318]">Popular Menu Items</h2>
                <span className="text-xs text-[#5B3828]/65">Estimated prices</span>
              </div>
              <div className="bg-white rounded-2xl border border-[#5B3828]/10 divide-y divide-[#5B3828]/8">
                {cafe.popularMenu.map((item) => (
                  <div key={item.name} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#3B2318] flex items-center gap-2">
                        <Coffee className="w-3.5 h-3.5 text-[#C99565] shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </p>
                      {item.tag && (
                        <p className="text-[11px] text-[#5B3828]/65 pl-5.5">{item.tag}</p>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-[#5B3828] tabular-nums shrink-0">
                      ₹{item.price}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Facilities */}
            <section>
              <h2 className="font-display text-base font-bold text-[#3B2318] mb-2.5">Facilities</h2>
              <div className="grid grid-cols-2 gap-2">
                {cafe.facilities.map((facility) => (
                  <div
                    key={facility}
                    className="px-3.5 py-2.5 rounded-xl bg-white border border-[#5B3828]/10 text-xs font-medium text-[#3B2318]/85 flex items-center gap-2"
                  >
                    <Check className="w-3.5 h-3.5 text-[#C99565] shrink-0" />
                    <span className="truncate">{facility}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Customer Reviews & Feedback Form */}
            <section className="pt-2 border-t border-[#5B3828]/10">
              <h2 className="font-display text-base font-bold text-[#3B2318]">
                Customer Reviews ({cafe.reviews.length})
              </h2>

              <div className="mt-3 space-y-3">
                {cafe.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-white border border-[#5B3828]/10"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#3B2318]">{rev.author}</p>
                        <p className="text-[11px] text-[#5B3828]/65">
                          {rev.visitPurpose ? `${rev.visitPurpose} · ` : ''}
                          {rev.date}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5B3828] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#C99565] text-[#C99565]" />
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#3B2318]/80 leading-relaxed">{rev.comment}</p>
                    {rev.photoUrl && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-[#5B3828]/10 bg-[#FAF6F0]">
                        <img
                          src={rev.photoUrl}
                          alt={`Review photo by ${rev.author}`}
                          className="w-full max-h-52 object-cover"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Write a Review */}
              <form
                onSubmit={handleSubmitReview}
                className="mt-5 p-4 rounded-2xl bg-[#F4EBDD]/70 border border-[#5B3828]/10 space-y-3"
              >
                <h3 className="font-display text-sm font-bold text-[#3B2318]">
                  Share Your Experience
                </h3>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/60"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'fill-[#5B3828] text-[#5B3828]'
                            : 'text-[#5B3828]/30'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-[#5B3828] tabular-nums">
                    {reviewRating}.0 / 5
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="Your name"
                    className="min-h-[44px] rounded-xl bg-white border border-[#5B3828]/15 px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
                  />
                  <select
                    value={reviewPurpose}
                    onChange={(e) => setReviewPurpose(e.target.value)}
                    className="min-h-[44px] rounded-xl bg-white border border-[#5B3828]/15 px-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
                  >
                    <option value="Friends Hangout">Friends Hangout</option>
                    <option value="Studying">Studying</option>
                    <option value="Work">Remote Work</option>
                    <option value="Date">Date</option>
                    <option value="Solo Visit">Solo Visit</option>
                  </select>
                </div>

                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="How was the coffee, Wi-Fi, seating or vibe?"
                  className="w-full rounded-xl bg-white border border-[#5B3828]/15 p-3 text-sm text-[#3B2318] focus:outline-none focus:ring-2 focus:ring-[#5B3828]"
                />

                {/* Photo Attachment / Upload Placeholder */}
                <div>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="sr-only"
                    aria-label="Upload a café photo"
                  />

                  {reviewPhoto ? (
                    <div className="relative rounded-xl bg-white border border-[#5B3828]/15 p-2.5 flex items-center gap-3">
                      <img
                        src={reviewPhoto}
                        alt="Attached café preview"
                        className="w-16 h-16 rounded-lg object-cover shrink-0 border border-[#5B3828]/10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#3B2318] truncate">
                          {reviewPhotoName || 'Attached café photo'}
                        </p>
                        <p className="text-[11px] text-[#5B3828]/70 mt-0.5">
                          Ready to share with your review
                        </p>
                        <button
                          type="button"
                          onClick={() => photoInputRef.current?.click()}
                          className="mt-1 text-[11px] font-semibold text-[#5B3828] hover:underline"
                        >
                          Change photo
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearPhoto}
                        aria-label="Remove attached photo"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full hover:bg-[#F4EBDD] text-[#5B3828]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingPhoto(true);
                      }}
                      onDragLeave={() => setIsDraggingPhoto(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingPhoto(false);
                        const dropped = e.dataTransfer.files?.[0];
                        if (dropped) processImageFile(dropped);
                      }}
                      onClick={() => photoInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          photoInputRef.current?.click();
                        }
                      }}
                      className={`rounded-xl border-2 border-dashed px-4 py-3.5 cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                        isDraggingPhoto
                          ? 'border-[#5B3828] bg-white'
                          : 'border-[#5B3828]/25 bg-white/70 hover:bg-white hover:border-[#5B3828]/45'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#F4EBDD] flex items-center justify-center text-[#5B3828] shrink-0">
                          <Camera className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#3B2318]">
                            Add a photo of your coffee or corner
                          </p>
                          <p className="text-[11px] text-[#5B3828]/65 truncate">
                            Tap to upload or drop an image (JPG, PNG, WebP)
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B3828] bg-[#F4EBDD] px-3 py-1.5 rounded-lg shrink-0">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>Attach</span>
                      </span>
                    </div>
                  )}

                  {photoError && (
                    <p className="mt-1.5 text-[11px] font-medium text-red-700">{photoError}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={!reviewComment.trim()}
                    className="min-h-[44px] px-5 rounded-xl bg-[#5B3828] text-white text-sm font-semibold hover:bg-[#3B2318] disabled:opacity-45 transition-colors"
                  >
                    Post Review
                  </button>
                  {reviewSubmitted && (
                    <span className="text-xs font-medium text-[#5B3828]">
                      Thanks! Review saved locally.
                    </span>
                  )}
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
