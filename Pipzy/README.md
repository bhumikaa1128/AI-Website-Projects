# Pipzy — Native Mobile App (React Native + Expo)

Tagline: **Little Twists, Lovely Gifts.**
Origin: **Nagpur, Maharashtra · Delivering All Over India**

## 1. Project Structure

```
expo-app/
├── App.tsx                       # Root Bottom Tabs + Native Stack Navigator
├── app.json                      # App name, splash, icon, Android/iOS bundle IDs
├── eas.json                      # EAS Build profiles (APK, AAB, TestFlight)
├── package.json                  # Expo SDK 52 + React Native dependencies
├── .env.example                  # EXPO_PUBLIC_API_URL pointing to Pipzy Express backend
├── assets/                       # Pre-generated PNG app icon, adaptive icon & splash
└── src/
    ├── theme.ts                  # Blush pink, lavender, cream & peach palette
    ├── data/catalog.ts           # 25+ Pipzy products, Pan-India cities & Nagpur localities
    ├── services/api.ts           # Secure Express backend client (no Gemini key in app)
    ├── context/MobileStoreContext.tsx # AsyncStorage cart, wishlist, orders & pincode
    └── screens/
        ├── MainTabs.tsx          # Home, Shop, Pipzy Magic, Wishlist, Profile
        └── DetailAndAiScreens.tsx # Product details, AI tools, Pan-India Checkout, Orders, Admin
```

## 2. Environment Setup

1. Start the Pipzy Express backend in the project root (`/`):
   ```bash
   npm install
   # Set GEMINI_API_KEY in .env (or AI Studio Settings > Secrets)
   npm run dev
   ```
2. Configure `expo-app/.env`:
   ```bash
   cp .env.example .env
   # Set EXPO_PUBLIC_API_URL to your LAN IP (e.g. http://192.168.1.10:3000) or deployed URL
   ```

## 3. Test on a Real Phone (Android & iPhone)

1. Install **Expo Go** from Google Play Store (Android) or Apple App Store (iPhone).
2. Run:
   ```bash
   cd expo-app
   npm install
   npx expo start
   ```
3. Scan the QR code with Expo Go (Android) or the Camera app (iPhone).

## 4. Build Android APK & Play Store AAB

```bash
npm install -g eas-cli
eas login
eas build:configure

# Direct installable Android APK for testing:
eas build -p android --profile preview

# Google Play Store AAB submission:
eas build -p android --profile production
```

## 5. Build iOS App & TestFlight Submission

> Requires an Apple Developer Account ($99/year).

```bash
# Update expo.ios.bundleIdentifier in app.json first
eas build -p ios --profile production
eas submit -p ios --latest
```
