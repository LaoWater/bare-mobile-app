import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { SplashScreen } from '../components/SplashScreen';
import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../hooks/useAuth';

export default function Index() {
  const [showSplash, setShowSplash] = useState(true);
  const { user, loading } = useAuth();

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <SplashScreen onAnimationComplete={handleSplashComplete} />;
  }

  if (loading) {
    return <View style={styles.loadingContainer} />;
  }

  // Temporary: Skip to test screen to debug
  if (!showSplash && !loading) {
    return <Redirect href="/test" />;
  }

  if (user) {
    return <Redirect href="/(tabs)/discover" />;
  }

  return <AuthForm />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});