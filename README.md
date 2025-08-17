# Bare Dating - Consent-First Dating App

A modern, consent-first dating application built with React Native, Expo, and TypeScript. Featuring blurred profile photos, swipe-based discovery, and trust-centered interactions.

## ✨ Features

### Core Functionality
- **Consent-First Approach**: Photos are blurred by default; users must request and receive permission to see unblurred images
- **Swipe Discovery**: Tinder-style card stack with smooth animations
- **Real-time Chat**: Built with Gifted Chat for seamless messaging
- **Profile Management**: Comprehensive profile editing with interests and relationship preferences
- **Offline Support**: Caches profiles and messages locally with AsyncStorage

### Design Philosophy
- **Minimalist UI**: Clean, modern design with neutral colors and accent highlights
- **Trust & Transparency**: Every interaction prioritizes user consent and safety
- **Smooth Animations**: Instagram/Tinder-speed animations for optimal UX

## 🛠 Tech Stack

- **Frontend**: React Native with Expo Router
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Backend**: Supabase (Auth, Database, Storage)
- **State Management**: React hooks with local storage
- **Animations**: React Native Reanimated
- **Language**: TypeScript

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI
- iOS Simulator or Android Emulator (for testing)

### Installation

1. **Clone and navigate to the project:**
   ```bash
   cd bare-dating-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your Supabase credentials:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

### Available Scripts

- `npm run dev` - Start development server with telemetry disabled
- `npm run ios` - Run on iOS simulator
- `npm run android` - Run on Android emulator
- `npm run web` - Run in web browser
- `npm run build:web` - Build for web deployment
- `npm run lint` - Run linting

## 📱 App Structure

```
app/
├── _layout.tsx          # Root layout with navigation
├── index.tsx            # Entry point (splash → auth → tabs)
├── (tabs)/              # Tab navigation
│   ├── _layout.tsx      # Tab layout configuration
│   ├── discover.tsx     # Swipe discovery feed
│   ├── messages.tsx     # Chat matches list
│   └── profile.tsx      # User profile management
└── +not-found.tsx       # 404 screen

components/
├── SplashScreen.tsx     # Animated logo splash
└── AuthForm.tsx         # Login/signup form

hooks/
└── useAuth.ts           # Supabase authentication

lib/
└── supabase.ts          # Database client & types
```

## 🎨 Design System

### Colors
- **Primary Pink**: `#FF6B9D` - Main brand color for CTAs
- **Secondary Blue**: `#4ECDC4` - Accent color for secondary actions
- **Purple**: `#845EC2` - Additional accent for gradients
- **Neutrals**: Gray scale for text and backgrounds

### Key Components
- **Profile Cards**: Blurred images with reveal requests
- **Smooth Gestures**: Pan and spring animations for swipe interactions
- **Minimal Forms**: Clean input styling with rounded corners
- **Gradient Branding**: Flowing gradients inspired by logo design

## 🔐 Privacy & Safety

- **Photo Consent**: All profile photos are blurred by default
- **Reveal Requests**: Users must explicitly request to see photos
- **Mutual Consent**: Both parties control photo visibility
- **Safe Interactions**: Every feature designed with user safety in mind

## 🚧 Development Status

This is the initial MVP implementation. Current features include:

✅ Authentication & onboarding
✅ Animated splash screen with brand logos
✅ Swipe-based discovery with blurred photos
✅ Profile management and editing
✅ Basic chat interface layout
✅ Consent-first photo reveal system (UI only)

### Next Steps
- [ ] Implement reveal request backend logic
- [ ] Real-time chat with Supabase
- [ ] Photo upload functionality
- [ ] Push notifications
- [ ] AI icebreaker suggestions
- [ ] Advanced matching algorithms

## 📖 Architecture Notes

### Path Mapping
Uses TypeScript path mapping with `@/*` pointing to the root directory:
```typescript
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
```

### State Management
- Authentication state managed by `useAuth` hook with Supabase
- Local state for UI interactions
- AsyncStorage for offline data persistence

### Navigation
- Expo Router for file-based routing
- Tab navigation for main app sections
- Stack navigation for authentication flow

---

Built with ❤️ for consent-first connections that matter.