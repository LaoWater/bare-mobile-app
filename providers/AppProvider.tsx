import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { storage } from '../lib/storage';

interface AppState {
  isLoading: boolean;
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;
  showSplash: boolean;
}

interface AppContextType extends AppState {
  completeSplash: () => void;
  completeOnboarding: () => void;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within AppProvider');
  }
  return context;
}

interface AppProviderProps {
  children: React.ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const { user, loading: authLoading, signOut: authSignOut } = useAuth();
  const [appState, setAppState] = useState<AppState>({
    isLoading: true,
    isAuthenticated: false,
    isOnboardingComplete: false,
    showSplash: true,
  });

  // Initialize app state
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check if onboarding is complete
        const onboardingComplete = await storage.isOnboardingComplete();
        console.log('AppProvider: Initializing app', { user: !!user, onboardingComplete });
        
        setAppState(prev => ({
          ...prev,
          isLoading: false,
          isAuthenticated: !!user,
          isOnboardingComplete: onboardingComplete,
        }));
      } catch (error) {
        console.error('Error initializing app:', error);
        setAppState(prev => ({
          ...prev,
          isLoading: false,
        }));
      }
    };

    if (!authLoading) {
      initializeApp();
    }
  }, [user, authLoading]);

  // Update auth state when user changes
  useEffect(() => {
    setAppState(prev => ({
      ...prev,
      isAuthenticated: !!user,
    }));
  }, [user]);

  const completeSplash = () => {
    setAppState(prev => ({
      ...prev,
      showSplash: false,
    }));
  };

  const completeOnboarding = async () => {
    try {
      console.log('AppProvider: Completing onboarding');
      await storage.setOnboardingComplete(true);
      setAppState(prev => ({
        ...prev,
        isOnboardingComplete: true,
      }));
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  };

  const signOut = async () => {
    try {
      await authSignOut();
      await storage.clearUserData();
      setAppState(prev => ({
        ...prev,
        isAuthenticated: false,
        isOnboardingComplete: false,
      }));
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const contextValue: AppContextType = {
    ...appState,
    completeSplash,
    completeOnboarding,
    signOut,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}