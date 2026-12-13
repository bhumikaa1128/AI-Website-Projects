import React from 'react';
import { PipzyProvider, usePipzy } from './context/PipzyContext';
import { AppShell } from './components/AppShell';
import {
  AuthScreen,
  SplashScreen,
  WelcomeScreen,
} from './screens/OnboardingAuthScreens';
import {
  CategoriesScreen,
  CustomiseGiftScreen,
  HomeScreen,
  ProductDetailScreen,
  ProductListingScreen,
} from './screens/HomeAndCatalogScreens';
import {
  AiBouquetDesignerScreen,
  AiChatbotScreen,
  AiDiyGuideScreen,
  AiGiftFinderScreen,
  AiHamperCreatorScreen,
  AiHubScreen,
  AiMessageGeneratorScreen,
} from './screens/PipzyMagicScreens';
import {
  AddressesScreen,
  CartScreen,
  CheckoutScreen,
  OrderConfirmationScreen,
  OrdersScreen,
  OrderTrackingScreen,
  WishlistScreen,
} from './screens/CartCheckoutOrderScreens';
import {
  AboutScreen,
  AdminDashboardScreen,
  ContactSupportScreen,
  ExpoExportScreen,
  ProfileScreen,
} from './screens/ProfileSupportAdminScreens';

const SCREEN_TITLES: Record<string, string> = {
  auth: 'Sign In',
  categories: 'Shop by Category',
  shop: 'Shop Pipzy',
  'product-detail': 'Gift Details',
  customise: 'Customise Your Gift',
  'ai-hub': 'Pipzy Magic',
  'ai-finder': 'AI Gift Finder',
  'ai-bouquet': 'AI Bouquet Designer',
  'ai-hamper': 'AI Hamper Creator',
  'ai-message': 'AI Message Generator',
  'ai-chat': 'Shopping Assistant',
  'ai-diy': 'DIY Craft Guide',
  wishlist: 'Wishlist',
  cart: 'Shopping Bag',
  checkout: 'Checkout',
  addresses: 'Nagpur Addresses',
  'order-confirmation': 'Order Confirmed',
  orders: 'My Orders',
  'order-tracking': 'Order Tracking',
  profile: 'My Profile',
  about: 'About Pipzy',
  contact: 'Contact & Support',
  admin: 'Admin Dashboard',
  'expo-export': 'Mobile App (Expo)',
};

const PipzyRouter: React.FC = () => {
  const { screen } = usePipzy();

  if (screen === 'splash') return <SplashScreen />;
  if (screen === 'welcome') return <WelcomeScreen />;

  const renderScreen = () => {
    switch (screen) {
      case 'auth':
        return <AuthScreen />;
      case 'home':
        return <HomeScreen />;
      case 'categories':
        return <CategoriesScreen />;
      case 'shop':
        return <ProductListingScreen />;
      case 'product-detail':
        return <ProductDetailScreen />;
      case 'customise':
        return <CustomiseGiftScreen />;
      case 'ai-hub':
        return <AiHubScreen />;
      case 'ai-finder':
        return <AiGiftFinderScreen />;
      case 'ai-bouquet':
        return <AiBouquetDesignerScreen />;
      case 'ai-hamper':
        return <AiHamperCreatorScreen />;
      case 'ai-message':
        return <AiMessageGeneratorScreen />;
      case 'ai-chat':
        return <AiChatbotScreen />;
      case 'ai-diy':
        return <AiDiyGuideScreen />;
      case 'wishlist':
        return <WishlistScreen />;
      case 'cart':
        return <CartScreen />;
      case 'checkout':
        return <CheckoutScreen />;
      case 'addresses':
        return <AddressesScreen />;
      case 'order-confirmation':
        return <OrderConfirmationScreen />;
      case 'orders':
        return <OrdersScreen />;
      case 'order-tracking':
        return <OrderTrackingScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'about':
        return <AboutScreen />;
      case 'contact':
        return <ContactSupportScreen />;
      case 'admin':
        return <AdminDashboardScreen />;
      case 'expo-export':
        return <ExpoExportScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <AppShell title={SCREEN_TITLES[screen]}>{renderScreen()}</AppShell>
  );
};

export default function App() {
  return (
    <PipzyProvider>
      <PipzyRouter />
    </PipzyProvider>
  );
}
