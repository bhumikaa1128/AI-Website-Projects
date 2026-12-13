export type VenueType = 'Cafe' | 'Restaurant';

export type CafeCategory =
  | 'Coffee Shops'
  | 'Aesthetic Cafés'
  | 'Study Cafés'
  | 'Rooftop Cafés'
  | 'Dessert Places'
  | 'Brunch Spots'
  | 'Fine Dining'
  | 'Casual Dining'
  | 'Pan-Asian'
  | 'Italian & Bistro'
  | 'Regional Indian';

export type PriceTier = 'Budget' | 'Moderate' | 'Premium';

export type AmbienceType = 'Aesthetic' | 'Quiet' | 'Rooftop' | 'Outdoor' | 'Peaceful' | 'Luxury';

export type PurposeType = 'Study' | 'Friends' | 'Date' | 'Work' | 'Solo Visit';

export type MoodOption =
  | 'Work & Study'
  | 'Friends Hangout'
  | 'Romantic Date'
  | 'Weekend Brunch'
  | 'Solo Coffee Time';

export type CityName =
  | 'Nagpur'
  | 'Pune'
  | 'Mumbai'
  | 'Delhi'
  | 'Bengaluru';

export interface MenuItem {
  name: string;
  price: number;
  tag?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  visitPurpose?: string;
  photoUrl?: string;
}

export interface VenueOffer {
  id: string;
  headline: string;
  discountPercent: number;
  offerType: 'Instant Bill Pay' | 'Pre-Book Table' | 'Walk-In Pass' | 'Bank Offer';
  code: string;
  terms: string;
  maxSavings?: number;
}

export interface Cafe {
  id: string;
  name: string;
  venueType: VenueType;
  city: CityName;
  area: string;
  address: string;
  category: CafeCategory;
  cuisine?: string;
  priceTier: PriceTier;
  estimatedPriceForTwo: number;
  priceRangeLabel: string;
  rating: number;
  reviewCount: number;
  description: string;
  ambienceDescription: string;
  ambienceTags: AmbienceType[];
  purposes: PurposeType[];
  moods: MoodOption[];
  facilities: string[];
  popularMenu: MenuItem[];
  images: string[];
  demoHours: string;
  isDemoListing: true;
  trending?: boolean;
  offer?: VenueOffer;
  tableBookingAvailable?: boolean;
  /** Sample normalized coordinates (0-100) for the demonstration neighbourhood map */
  mapCoords: { x: number; y: number };
  reviews: Review[];
}

export interface FilterState {
  search: string;
  venueType: VenueType | 'All';
  category: CafeCategory | 'All';
  priceTier: PriceTier | 'All';
  minRating: number;
  minDiscount: number;
  ambience: AmbienceType | 'All';
  purpose: PurposeType | 'All';
  mood: MoodOption | 'All';
  area: string;
}

export interface UserProfile {
  name: string;
  email: string;
  mode: 'guest' | 'member';
  defaultCity: CityName | 'All Cities';
  preferredBudget: 'Under ₹200' | '₹200–₹500' | '₹500–₹1,000' | 'Above ₹1,000';
  preferredAmbience: AmbienceType;
  savedLocations: string[];
}

export type AppTab = 'home' | 'explore' | 'favourites' | 'profile';

export type BudgetChoice = 'Under ₹200' | '₹200–₹500' | '₹500–₹1,000' | 'Above ₹1,000';

export interface AIRecommendationRequest {
  budget: BudgetChoice;
  purpose: 'Studying' | 'Friends Hangout' | 'Date' | 'Work' | 'Solo Visit';
  ambience: 'Aesthetic' | 'Peaceful' | 'Rooftop' | 'Outdoor' | 'Luxury';
  city: string;
}

export interface AIRecommendationItem {
  cafeId: string;
  cafeName: string;
  estimatedPrice: string;
  rating: number;
  location: string;
  reason: string;
}

export interface AIRecommendationResponse {
  source: 'gemini' | 'rule-based';
  note?: string;
  recommendations: AIRecommendationItem[];
}

export interface PlannedVisit {
  id: string;
  cafeId: string;
  cafeName: string;
  area: string;
  city: string;
  note: string;
  date?: string;
  guests?: number;
  timeSlot?: string;
  offerCode?: string;
  createdAt: string;
}

export interface ClaimedOffer {
  id: string;
  cafeId: string;
  cafeName: string;
  area: string;
  city: string;
  code: string;
  headline: string;
  discountPercent: number;
  billAmount?: number;
  savedAmount: number;
  claimedAt: string;
}
