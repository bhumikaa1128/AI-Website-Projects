export type CategoryId =
  | 'flowers'
  | 'bouquets'
  | 'keychains'
  | 'mini-toys'
  | 'cards-gifts';

export interface ProductCategory {
  id: CategoryId | string;
  name: string;
  subtitle: string;
  imageUrl: string;
  accentBg: string;
}

export interface ProductCustomisationConfig {
  allowColorChoice: boolean;
  allowWrapping: boolean;
  allowRibbon: boolean;
  allowNoteCard: boolean;
  wrappingCharge: number;
  noteCardCharge: number;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  priceLabel?: string;
  description: string;
  imageUrl: string;
  artworkId: string;
  demoRating: number;
  demoReviews: number;
  colors: string[];
  inStock: boolean;
  customisable: boolean;
  customisation: ProductCustomisationConfig;
  tags: Array<
    | 'bestSeller'
    | 'newArrival'
    | 'under199'
    | 'birthdaySpecial'
    | 'personalised'
    | 'customerFavourite'
  >;
  craftHours: number;
  createdAt: string;
}

export interface CartCustomisation {
  selectedColor?: string;
  wrapping?: string;
  ribbon?: string;
  cardMessage?: string;
  customBreakdown?: Array<{ label: string; quantity: number; unitPrice: number }>;
  isAiBouquet?: boolean;
  isAiHamper?: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  categoryId: string;
  unitPrice: number;
  quantity: number;
  artworkId: string;
  imageUrl: string;
  customisation?: CartCustomisation;
}

export type DeliveryScope = 'nagpur-local' | 'pan-india';

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  locality: string;
  city: string;
  state?: string;
  pincode: string;
  isDefault: boolean;
}

export type OrderStage = 'Preparing' | 'Crafting' | 'Dispatched' | 'Delivered';

export type OrderStatus =
  | 'Order Placed'
  | 'Handcrafting'
  | 'Ribbon & Wrap'
  | 'Out for Delivery'
  | 'Ready for Pickup'
  | 'Preparing'
  | 'Crafting'
  | 'Dispatched'
  | 'Delivered';

export interface DispatchAlert {
  id: string;
  orderId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  deliveryScope?: DeliveryScope;
  deliveryType: 'delivery' | 'pickup';
  locality: string;
  city?: string;
  state?: string;
  pincode?: string;
  addressSummary: string;
  paymentMethod: 'UPI (Demo)' | 'Card (Demo)' | 'Cash on Delivery (Demo)';
  status: OrderStatus;
  timeline: OrderTimelineEntry[];
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  addresses: Address[];
  createdAt: string;
}

export interface SupportMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

export type AppScreen =
  | 'splash'
  | 'welcome'
  | 'auth'
  | 'home'
  | 'categories'
  | 'shop'
  | 'product-detail'
  | 'customise'
  | 'ai-hub'
  | 'ai-finder'
  | 'ai-bouquet'
  | 'ai-hamper'
  | 'ai-message'
  | 'ai-chat'
  | 'ai-diy'
  | 'wishlist'
  | 'cart'
  | 'checkout'
  | 'addresses'
  | 'order-confirmation'
  | 'orders'
  | 'order-tracking'
  | 'profile'
  | 'about'
  | 'contact'
  | 'admin'
  | 'expo-export';
