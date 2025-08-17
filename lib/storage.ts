import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  PROFILE: 'user_profile',
  DISCOVERED_PROFILES: 'discovered_profiles',
  MATCHES: 'user_matches',
  MESSAGES: 'messages_cache',
  ONBOARDING_COMPLETE: 'onboarding_complete',
  SWIPE_HISTORY: 'swipe_history',
};

export const storage = {
  // Profile Management
  async saveProfile(profile: any) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  },

  async getProfile() {
    try {
      const profile = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
      return profile ? JSON.parse(profile) : null;
    } catch (error) {
      console.error('Error getting profile:', error);
      return null;
    }
  },

  // Discovered Profiles Cache
  async saveDiscoveredProfiles(profiles: any[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DISCOVERED_PROFILES, JSON.stringify(profiles));
    } catch (error) {
      console.error('Error saving discovered profiles:', error);
    }
  },

  async getDiscoveredProfiles() {
    try {
      const profiles = await AsyncStorage.getItem(STORAGE_KEYS.DISCOVERED_PROFILES);
      return profiles ? JSON.parse(profiles) : [];
    } catch (error) {
      console.error('Error getting discovered profiles:', error);
      return [];
    }
  },

  // Matches Management
  async saveMatches(matches: any[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.MATCHES, JSON.stringify(matches));
    } catch (error) {
      console.error('Error saving matches:', error);
    }
  },

  async getMatches() {
    try {
      const matches = await AsyncStorage.getItem(STORAGE_KEYS.MATCHES);
      return matches ? JSON.parse(matches) : [];
    } catch (error) {
      console.error('Error getting matches:', error);
      return [];
    }
  },

  // Messages Cache
  async saveMessages(matchId: string, messages: any[]) {
    try {
      const key = `${STORAGE_KEYS.MESSAGES}_${matchId}`;
      await AsyncStorage.setItem(key, JSON.stringify(messages));
    } catch (error) {
      console.error('Error saving messages:', error);
    }
  },

  async getMessages(matchId: string) {
    try {
      const key = `${STORAGE_KEYS.MESSAGES}_${matchId}`;
      const messages = await AsyncStorage.getItem(key);
      return messages ? JSON.parse(messages) : [];
    } catch (error) {
      console.error('Error getting messages:', error);
      return [];
    }
  },

  // Onboarding Status
  async setOnboardingComplete(complete: boolean) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, JSON.stringify(complete));
    } catch (error) {
      console.error('Error setting onboarding status:', error);
    }
  },

  async isOnboardingComplete() {
    try {
      const complete = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETE);
      return complete ? JSON.parse(complete) : false;
    } catch (error) {
      console.error('Error getting onboarding status:', error);
      return false;
    }
  },

  // Swipe History
  async saveSwipeHistory(history: any[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SWIPE_HISTORY, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving swipe history:', error);
    }
  },

  async getSwipeHistory() {
    try {
      const history = await AsyncStorage.getItem(STORAGE_KEYS.SWIPE_HISTORY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error getting swipe history:', error);
      return [];
    }
  },

  // Utility Methods
  async clearAll() {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  },

  async clearUserData() {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.PROFILE,
        STORAGE_KEYS.MATCHES,
        STORAGE_KEYS.SWIPE_HISTORY,
      ]);
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  },
};