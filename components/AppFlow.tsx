import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { SplashScreen } from './SplashScreen';
import { AuthForm } from './AuthForm';
import { useAppState } from '../providers/AppProvider';

export function AppFlow() {
  const { 
    isLoading, 
    isAuthenticated, 
    isOnboardingComplete, 
    showSplash, 
    completeSplash 
  } = useAppState();

  console.log('AppFlow: Current state', { 
    isLoading, 
    isAuthenticated, 
    isOnboardingComplete, 
    showSplash 
  });

  // Show splash first
  if (showSplash) {
    return <SplashScreen onAnimationComplete={completeSplash} />;
  }

  // Loading state
  if (isLoading) {
    return <View style={styles.loadingContainer} />;
  }

  // User is authenticated
  if (isAuthenticated) {
    // If onboarding is not complete, redirect to onboarding
    if (!isOnboardingComplete) {
      console.log('AppFlow: Redirecting to onboarding');
      return <Redirect href="/onboarding" />;
    }
    // Otherwise redirect to main app
    console.log('AppFlow: Redirecting to main app');
    return <Redirect href="/(tabs)/discover" />;
  }

  // Not authenticated - show auth form
  return <AuthForm />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});