import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useAppState } from '../providers/AppProvider';
import { 
  Camera, 
  ArrowRight, 
  ArrowLeft,
  Coffee,
  Music,
  Camera as CameraIcon,
  BookOpen,
  Palette,
  MapPin,
  Heart,
  Sparkles
} from 'lucide-react-native';

const { width: screenWidth } = Dimensions.get('window');

const COLORS = {
  primary: '#FF6B9D',
  secondary: '#4ECDC4',
  purple: '#845EC2',
  gray: { 50: '#f9fafb', 100: '#f3f4f6', 600: '#4b5563', 800: '#1f2937' },
  white: '#ffffff',
};

const INTERESTS = [
  { id: 'travel', label: 'Travel', icon: MapPin },
  { id: 'coffee', label: 'Coffee', icon: Coffee },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'photography', label: 'Photography', icon: CameraIcon },
  { id: 'reading', label: 'Reading', icon: BookOpen },
  { id: 'art', label: 'Art', icon: Palette },
];

const RELATIONSHIP_TYPES = [
  { key: 'serious', label: 'Serious Relationship', emoji: '💕', desc: 'Looking for something meaningful and long-term' },
  { key: 'casual', label: 'Casual Dating', emoji: '😊', desc: 'Open to fun and casual connections' },
  { key: 'friendship', label: 'Friendship', emoji: '🤝', desc: 'Want to meet new friends and build connections' },
  { key: 'unsure', label: 'Not Sure Yet', emoji: '🤔', desc: 'Exploring what feels right for me' },
];

interface OnboardingStepProps {
  isActive: boolean;
  children: React.ReactNode;
}

function OnboardingStep({ isActive, children }: OnboardingStepProps) {
  const opacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;
  const translateX = useRef(new Animated.Value(isActive ? 0 : 50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: isActive ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: isActive ? 0 : 50,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isActive, opacity, translateX]);

  if (!isActive) return null;

  return (
    <Animated.View
      style={[
        styles.stepContainer,
        {
          opacity,
          transform: [{ translateX }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export default function OnboardingScreen() {
  const { completeOnboarding } = useAppState();
  const [currentStep, setCurrentStep] = useState(0);
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    bio: '',
    location: '',
    interests: [] as string[],
    relationshipType: '' as string,
    photo_url: '',
  });

  const steps = [
    'Welcome',
    'Basic Info',
    'Photo',
    'Bio',
    'Interests',
    'Relationship Type',
    'Complete',
  ];

  const progress = (currentStep / (steps.length - 1)) * 100;

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePhotoUpload = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'We need access to your photos to set up your profile.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setProfile(prev => ({ ...prev, photo_url: result.assets[0].uri }));
      }
    } catch {
      Alert.alert('Error', 'Failed to upload photo. Please try again.');
    }
  };

  const toggleInterest = (interestId: string) => {
    setProfile(prev => ({
      ...prev,
      interests: prev.interests.includes(interestId)
        ? prev.interests.filter(id => id !== interestId)
        : [...prev.interests, interestId].slice(0, 5) // Max 5 interests
    }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return profile.name && profile.age && profile.location;
      case 2: return profile.photo_url;
      case 3: return profile.bio.length >= 20;
      case 4: return profile.interests.length >= 2;
      case 5: return profile.relationshipType;
      default: return true;
    }
  };

  const handleCompleteOnboarding = async () => {
    // TODO: Save profile to Supabase
    await completeOnboarding();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <Animated.View 
            style={[
              styles.progressFill,
              { width: `${progress}%` }
            ]} 
          />
        </View>
        <Text style={styles.progressText}>
          {currentStep + 1} of {steps.length}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* Welcome Step */}
        <OnboardingStep isActive={currentStep === 0}>
          <View style={styles.welcomeStep}>
            <Image
              source={require('../assets/bare_yen.png')}
              style={styles.welcomeLogo}
              contentFit="contain"
            />
            <Text style={styles.welcomeTitle}>Welcome to Bare Dating</Text>
            <Text style={styles.welcomeSubtitle}>
              Where connections begin with consent and authenticity comes first. 
              Let&apos;s create your profile together.
            </Text>
            <View style={styles.featuresContainer}>
              <View style={styles.feature}>
                <Heart color={COLORS.primary} size={24} />
                <Text style={styles.featureText}>Consent-first photo sharing</Text>
              </View>
              <View style={styles.feature}>
                <Sparkles color={COLORS.secondary} size={24} />
                <Text style={styles.featureText}>Meaningful connections</Text>
              </View>
            </View>
          </View>
        </OnboardingStep>

        {/* Basic Info Step */}
        <OnboardingStep isActive={currentStep === 1}>
          <View style={styles.formStep}>
            <Text style={styles.stepTitle}>Tell us about yourself</Text>
            <Text style={styles.stepSubtitle}>
              Start with the basics so others can get to know you
            </Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={profile.name}
                onChangeText={(text) => setProfile(prev => ({ ...prev, name: text }))}
                placeholder="Your first name"
                autoFocus
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Age</Text>
              <TextInput
                style={styles.input}
                value={profile.age}
                onChangeText={(text) => setProfile(prev => ({ ...prev, age: text }))}
                placeholder="Your age"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                value={profile.location}
                onChangeText={(text) => setProfile(prev => ({ ...prev, location: text }))}
                placeholder="City, State"
              />
            </View>
          </View>
        </OnboardingStep>

        {/* Photo Step */}
        <OnboardingStep isActive={currentStep === 2}>
          <View style={styles.formStep}>
            <Text style={styles.stepTitle}>Add your photo</Text>
            <Text style={styles.stepSubtitle}>
              Don&apos;t worry - your photo will be blurred until you choose to reveal it to matches
            </Text>
            
            <TouchableOpacity style={styles.photoUpload} onPress={handlePhotoUpload}>
              {profile.photo_url ? (
                <Image
                  source={{ uri: profile.photo_url }}
                  style={styles.uploadedPhoto}
                  contentFit="cover"
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Camera color={COLORS.gray[600]} size={48} />
                  <Text style={styles.photoPlaceholderText}>Tap to add photo</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </OnboardingStep>

        {/* Bio Step */}
        <OnboardingStep isActive={currentStep === 3}>
          <View style={styles.formStep}>
            <Text style={styles.stepTitle}>Write your bio</Text>
            <Text style={styles.stepSubtitle}>
              Share what makes you unique. Minimum 20 characters.
            </Text>
            
            <View style={styles.formGroup}>
              <TextInput
                style={[styles.input, styles.bioInput]}
                value={profile.bio}
                onChangeText={(text) => setProfile(prev => ({ ...prev, bio: text }))}
                placeholder="Tell potential matches about your interests, what you&apos;re looking for, or what makes you smile..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                autoFocus
              />
              <Text style={styles.charCount}>
                {profile.bio.length}/150 characters
              </Text>
            </View>
          </View>
        </OnboardingStep>

        {/* Interests Step */}
        <OnboardingStep isActive={currentStep === 4}>
          <View style={styles.formStep}>
            <Text style={styles.stepTitle}>What are you into?</Text>
            <Text style={styles.stepSubtitle}>
              Select at least 2 interests to help find compatible matches
            </Text>
            
            <View style={styles.interestsGrid}>
              {INTERESTS.map((interest) => {
                const isSelected = profile.interests.includes(interest.id);
                const IconComponent = interest.icon;
                
                return (
                  <TouchableOpacity
                    key={interest.id}
                    style={[
                      styles.interestCard,
                      isSelected && styles.interestCardSelected,
                    ]}
                    onPress={() => toggleInterest(interest.id)}
                  >
                    <IconComponent 
                      color={isSelected ? COLORS.white : COLORS.gray[600]} 
                      size={24} 
                    />
                    <Text style={[
                      styles.interestLabel,
                      isSelected && styles.interestLabelSelected
                    ]}>
                      {interest.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </OnboardingStep>

        {/* Relationship Type Step */}
        <OnboardingStep isActive={currentStep === 5}>
          <View style={styles.formStep}>
            <Text style={styles.stepTitle}>What are you looking for?</Text>
            <Text style={styles.stepSubtitle}>
              This helps us show you more compatible matches
            </Text>
            
            <View style={styles.relationshipOptions}>
              {RELATIONSHIP_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.key}
                  style={[
                    styles.relationshipCard,
                    profile.relationshipType === type.key && styles.relationshipCardSelected
                  ]}
                  onPress={() => setProfile(prev => ({ ...prev, relationshipType: type.key }))}
                >
                  <View style={styles.relationshipHeader}>
                    <Text style={styles.relationshipEmoji}>{type.emoji}</Text>
                    <Text style={[
                      styles.relationshipTitle,
                      profile.relationshipType === type.key && styles.relationshipTitleSelected
                    ]}>
                      {type.label}
                    </Text>
                  </View>
                  <Text style={[
                    styles.relationshipDesc,
                    profile.relationshipType === type.key && styles.relationshipDescSelected
                  ]}>
                    {type.desc}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </OnboardingStep>

        {/* Complete Step */}
        <OnboardingStep isActive={currentStep === 6}>
          <View style={styles.completeStep}>
            <Sparkles color={COLORS.primary} size={64} />
            <Text style={styles.completeTitle}>You&apos;re all set!</Text>
            <Text style={styles.completeSubtitle}>
              Your profile is ready. Start discovering meaningful connections with people who value consent and authenticity.
            </Text>
            
            <TouchableOpacity style={styles.startButton} onPress={handleCompleteOnboarding}>
              <Text style={styles.startButtonText}>Start Discovering</Text>
              <Heart color={COLORS.white} size={20} />
            </TouchableOpacity>
          </View>
        </OnboardingStep>
      </ScrollView>

      {/* Navigation */}
      {currentStep < 6 && (
        <View style={styles.navigation}>
          <TouchableOpacity
            style={[styles.navButton, styles.backButton]}
            onPress={prevStep}
            disabled={currentStep === 0}
          >
            {currentStep > 0 && (
              <>
                <ArrowLeft color={COLORS.gray[600]} size={20} />
                <Text style={styles.backButtonText}>Back</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.navButton,
              styles.nextButton,
              !canProceed() && styles.nextButtonDisabled
            ]}
            onPress={nextStep}
            disabled={!canProceed()}
          >
            <Text style={[
              styles.nextButtonText,
              !canProceed() && styles.nextButtonTextDisabled
            ]}>
              {currentStep === 0 ? 'Get Started' : 'Continue'}
            </Text>
            <ArrowRight color={canProceed() ? COLORS.white : COLORS.gray[600]} size={20} />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.gray[100],
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.gray[600],
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepContainer: {
    flex: 1,
    minHeight: 400,
  },
  welcomeStep: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  welcomeLogo: {
    width: 120,
    height: 120,
    marginBottom: 32,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.gray[800],
    textAlign: 'center',
    marginBottom: 16,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  featuresContainer: {
    gap: 16,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    color: COLORS.gray[600],
  },
  formStep: {
    paddingVertical: 20,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.gray[800],
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    lineHeight: 24,
    marginBottom: 32,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray[800],
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray[100],
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: COLORS.gray[50],
  },
  bioInput: {
    height: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: COLORS.gray[600],
    textAlign: 'right',
    marginTop: 4,
  },
  photoUpload: {
    alignSelf: 'center',
    width: 200,
    height: 200,
    borderRadius: 100,
    overflow: 'hidden',
  },
  uploadedPhoto: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.gray[50],
    borderWidth: 2,
    borderColor: COLORS.gray[100],
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 100,
  },
  photoPlaceholderText: {
    fontSize: 14,
    color: COLORS.gray[600],
    marginTop: 8,
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  interestCard: {
    width: (screenWidth - 60) / 2,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.gray[100],
    backgroundColor: COLORS.gray[50],
    alignItems: 'center',
    gap: 8,
  },
  interestCardSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  interestLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.gray[600],
  },
  interestLabelSelected: {
    color: COLORS.white,
  },
  relationshipOptions: {
    gap: 12,
  },
  relationshipCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.gray[100],
    backgroundColor: COLORS.gray[50],
  },
  relationshipCardSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  relationshipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  relationshipEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  relationshipTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray[800],
  },
  relationshipTitleSelected: {
    color: COLORS.white,
  },
  relationshipDesc: {
    fontSize: 14,
    color: COLORS.gray[600],
    lineHeight: 20,
  },
  relationshipDescSelected: {
    color: COLORS.white,
  },
  completeStep: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  completeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.gray[800],
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  completeSubtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 24,
    gap: 8,
  },
  startButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray[100],
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
  },
  backButton: {
    backgroundColor: COLORS.gray[50],
  },
  backButtonText: {
    color: COLORS.gray[600],
    fontWeight: '500',
  },
  nextButton: {
    backgroundColor: COLORS.primary,
  },
  nextButtonDisabled: {
    backgroundColor: COLORS.gray[100],
  },
  nextButtonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  nextButtonTextDisabled: {
    color: COLORS.gray[600],
  },
});