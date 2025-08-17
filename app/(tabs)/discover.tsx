import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  PanResponder,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { X, Heart, Eye, Sparkles } from 'lucide-react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const CARD_WIDTH = screenWidth * 0.9;
const CARD_HEIGHT = screenHeight * 0.65;

const COLORS = {
  primary: '#FF6B9D',
  secondary: '#4ECDC4',
  purple: '#845EC2',
  gray: { 50: '#f9fafb', 100: '#f3f4f6', 600: '#4b5563', 800: '#1f2937' },
  white: '#ffffff',
};

// Beautiful mock profiles with consent-first approach
const mockProfiles = [
  {
    id: '1',
    name: 'Sarah',
    age: 28,
    bio: 'Love hiking, good coffee, and meaningful conversations ☕🏔️',
    photo_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=600&fit=crop&crop=face',
    revealed: false,
    interests: ['hiking', 'coffee', 'photography'],
  },
  {
    id: '2',
    name: 'Emma',
    age: 25,
    bio: 'Artist, dreamer, and weekend adventurer 🎨✨',
    photo_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop&crop=face',
    revealed: false,
    interests: ['art', 'travel', 'music'],
  },
  {
    id: '3',
    name: 'Olivia',
    age: 30,
    bio: 'Yoga instructor, nature lover, seeking genuine connections 🧘‍♀️🌿',
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop&crop=face',
    revealed: false,
    interests: ['yoga', 'nature', 'wellness'],
  },
  {
    id: '4',
    name: 'Maya',
    age: 27,
    bio: 'Book lover, dog mom, and amateur chef 📚🐕👩‍🍳',
    photo_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop&crop=face',
    revealed: false,
    interests: ['reading', 'cooking', 'dogs'],
  },
];

interface ProfileCardProps {
  profile: typeof mockProfiles[0];
  isTop: boolean;
  onSwipe: (direction: 'left' | 'right') => void;
  onRevealRequest: () => void;
}

function ProfileCard({ profile, isTop, onSwipe, onRevealRequest }: ProfileCardProps) {
  const pan = useRef(new Animated.ValueXY()).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(isTop ? 1 : 0.95)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => isTop,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: pan.x._value,
          y: pan.y._value,
        });
      },
      onPanResponderMove: (event, gestureState) => {
        const { dx, dy } = gestureState;
        pan.setValue({ x: dx, y: dy });
        
        // Rotation based on horizontal movement
        const rotation = dx * 0.1;
        rotate.setValue(rotation);
      },
      onPanResponderRelease: (event, gestureState) => {
        pan.flattenOffset();
        
        const { dx, dy } = gestureState;
        const threshold = screenWidth * 0.3;
        
        if (Math.abs(dx) > threshold) {
          // Swipe away
          const direction = dx > 0 ? 'right' : 'left';
          const targetX = dx > 0 ? screenWidth : -screenWidth;
          
          Animated.parallel([
            Animated.timing(pan, {
              toValue: { x: targetX, y: dy },
              duration: 300,
              useNativeDriver: false,
            }),
            Animated.timing(rotate, {
              toValue: dx > 0 ? 30 : -30,
              duration: 300,
              useNativeDriver: false,
            }),
          ]).start(() => {
            onSwipe(direction);
            pan.setValue({ x: 0, y: 0 });
            rotate.setValue(0);
          });
        } else {
          // Snap back
          Animated.parallel([
            Animated.spring(pan, {
              toValue: { x: 0, y: 0 },
              useNativeDriver: false,
            }),
            Animated.spring(rotate, {
              toValue: 0,
              useNativeDriver: false,
            }),
          ]).start();
        }
      },
    })
  ).current;

  const cardStyle = {
    transform: [
      { translateX: pan.x },
      { translateY: pan.y },
      { rotate: rotate.interpolate({
          inputRange: [-30, 0, 30],
          outputRange: ['-30deg', '0deg', '30deg'],
        })
      },
      { scale },
    ],
  };

  return (
    <Animated.View
      style={[styles.card, cardStyle]}
      {...panResponder.panHandlers}
    >
      <View style={styles.cardContent}>
        <Image
          source={{ uri: profile.photo_url }}
          style={styles.cardImage}
          contentFit="cover"
        />
        
        {!profile.revealed && (
          <BlurView intensity={80} style={styles.blurOverlay}>
            <View style={styles.blurContent}>
              <Eye color={COLORS.white} size={48} />
              <Text style={styles.hiddenText}>Photo Hidden</Text>
              <Text style={styles.consentText}>
                Respect first, reveal with permission
              </Text>
            </View>
          </BlurView>
        )}
        
        <View style={styles.cardInfo}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardName}>
              {profile.name}, {profile.age}
            </Text>
            <TouchableOpacity style={styles.sparkleButton}>
              <Sparkles color={COLORS.secondary} size={20} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.cardBio}>{profile.bio}</Text>
          
          <View style={styles.interests}>
            {profile.interests.slice(0, 3).map((interest, index) => (
              <View key={index} style={styles.interestTag}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
          </View>
          
          {!profile.revealed && (
            <TouchableOpacity
              style={styles.revealButton}
              onPress={onRevealRequest}
            >
              <Eye color={COLORS.white} size={18} />
              <Text style={styles.revealButtonText}>Request Reveal</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

export default function DiscoverScreen() {
  const [profiles] = useState(mockProfiles);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleSwipe = (direction: 'left' | 'right') => {
    console.log(`Swiped ${direction} on ${profiles[currentIndex]?.name}`);
    setCurrentIndex(prev => prev + 1);
  };

  const handleRevealRequest = () => {
    const currentProfile = profiles[currentIndex];
    console.log(`Reveal request sent to ${currentProfile?.name}`);
    // TODO: Implement reveal request logic
  };

  const handlePass = () => handleSwipe('left');
  const handleLike = () => handleSwipe('right');

  if (currentIndex >= profiles.length) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Sparkles color={COLORS.primary} size={64} />
          <Text style={styles.emptyTitle}>You&apos;ve seen everyone nearby!</Text>
          <Text style={styles.emptySubtitle}>
            Check back later for new connections
          </Text>
          <TouchableOpacity 
            style={styles.resetButton}
            onPress={() => setCurrentIndex(0)}
          >
            <Text style={styles.resetButtonText}>Start Over</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.subtitle}>Find meaningful connections</Text>
      </View>

      <View style={styles.cardStack}>
        {profiles.slice(currentIndex, currentIndex + 2).map((profile, index) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            isTop={index === 0}
            onSwipe={handleSwipe}
            onRevealRequest={handleRevealRequest}
          />
        ))}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.passButton} onPress={handlePass}>
          <X color={COLORS.white} size={28} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.likeButton} onPress={handleLike}>
          <Heart color={COLORS.white} size={28} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
    paddingBottom: 120, // Account for floating tab bar
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(20px)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.gray[800],
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    marginTop: 4,
  },
  cardStack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  cardContent: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 35,
    elevation: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backdropFilter: 'blur(20px)',
  },
  cardImage: {
    width: '100%',
    height: '70%',
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '70%',
  },
  blurContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  hiddenText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '600',
    marginTop: 12,
  },
  consentText: {
    color: COLORS.white,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.9,
  },
  cardInfo: {
    flex: 1,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray[800],
  },
  sparkleButton: {
    padding: 8,
  },
  cardBio: {
    fontSize: 16,
    color: COLORS.gray[600],
    lineHeight: 22,
    marginBottom: 12,
  },
  interests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  interestTag: {
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 4,
  },
  interestText: {
    fontSize: 12,
    color: COLORS.gray[600],
    fontWeight: '500',
  },
  revealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
    paddingVertical: 12,
    borderRadius: 12,
  },
  revealButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 60,
    paddingVertical: 30,
  },
  passButton: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: 'rgba(107, 114, 128, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)',
  },
  likeButton: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: 'rgba(255, 107, 157, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backdropFilter: 'blur(10px)',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray[800],
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    marginTop: 8,
    textAlign: 'center',
  },
  resetButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 24,
  },
  resetButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 16,
  },
});