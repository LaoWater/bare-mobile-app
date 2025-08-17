import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  PanResponder,
  Animated,
  Vibration,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { X, Heart, Eye, Sparkles, RotateCcw } from 'lucide-react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const CARD_WIDTH = screenWidth * 0.85;
const CARD_HEIGHT = screenHeight * 0.68;
const SWIPE_THRESHOLD = screenWidth * 0.25;

const COLORS = {
  primary: '#FF6B9D',
  secondary: '#4ECDC4',
  purple: '#845EC2',
  gradient: {
    start: '#FF6B9D',
    end: '#845EC2',
  },
  gray: { 
    50: '#f9fafb', 
    100: '#f3f4f6', 
    200: '#e5e7eb',
    400: '#9ca3af',
    600: '#4b5563', 
    800: '#1f2937',
    900: '#111827'
  },
  white: '#ffffff',
  black: '#000000',
};

// Enhanced mock profiles
const mockProfiles = [
  {
    id: '1',
    name: 'Sarah',
    age: 28,
    bio: 'Love hiking, good coffee, and meaningful conversations ☕🏔️',
    photo_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=600&fit=crop&crop=face',
    revealed: false,
    interests: ['hiking', 'coffee', 'photography'],
    distance: '2 miles away',
  },
  {
    id: '2',
    name: 'Emma',
    age: 25,
    bio: 'Artist, dreamer, and weekend adventurer 🎨✨',
    photo_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop&crop=face',
    revealed: false,
    interests: ['art', 'travel', 'music'],
    distance: '5 miles away',
  },
  {
    id: '3',
    name: 'Olivia',
    age: 30,
    bio: 'Yoga instructor, nature lover, seeking genuine connections 🧘‍♀️🌿',
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop&crop=face',
    revealed: false,
    interests: ['yoga', 'nature', 'wellness'],
    distance: '3 miles away',
  },
  {
    id: '4',
    name: 'Maya',
    age: 27,
    bio: 'Book lover, dog mom, and amateur chef 📚🐕👩‍🍳',
    photo_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop&crop=face',
    revealed: false,
    interests: ['reading', 'cooking', 'dogs'],
    distance: '1 mile away',
  },
];

interface ProfileCardProps {
  profile: typeof mockProfiles[0];
  index: number;
  isTop: boolean;
  onSwipe: (direction: 'left' | 'right') => void;
  onRevealRequest: () => void;
}

function ProfileCard({ profile, index, isTop, onSwipe, onRevealRequest }: ProfileCardProps) {
  const pan = useRef(new Animated.ValueXY()).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(isTop ? 1 : 0.95)).current;
  const opacity = useRef(new Animated.Value(isTop ? 1 : 0.7)).current;

  useEffect(() => {
    if (isTop) {
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          tension: 120,
          friction: 8,
          useNativeDriver: false,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0.92 - (index * 0.02),
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(opacity, {
          toValue: 0.7 - (index * 0.1),
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [isTop, index, scale, opacity]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return isTop && (Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5);
      },
      onPanResponderGrant: () => {
        Vibration.vibrate(10);
        pan.setOffset({
          x: pan.x._value,
          y: pan.y._value,
        });
      },
      onPanResponderMove: (_, gestureState) => {
        const { dx, dy } = gestureState;
        pan.setValue({ x: dx, y: dy * 0.5 }); // Reduce vertical movement
        
        // Smooth rotation based on horizontal movement
        const rotation = (dx / screenWidth) * 30;
        rotate.setValue(rotation);
        
        // Subtle scale effect
        const scaleValue = 1 - Math.abs(dx) * 0.0003;
        scale.setValue(Math.max(scaleValue, 0.9));
      },
      onPanResponderRelease: (_, gestureState) => {
        pan.flattenOffset();
        
        const { dx, dy, vx } = gestureState;
        const isSwipeAction = Math.abs(dx) > SWIPE_THRESHOLD || Math.abs(vx) > 0.7;
        
        if (isSwipeAction) {
          const direction = dx > 0 ? 'right' : 'left';
          const targetX = direction === 'right' ? screenWidth * 1.5 : -screenWidth * 1.5;
          const targetY = dy * 0.3;
          
          Vibration.vibrate(direction === 'right' ? [0, 50] : [0, 30]);
          
          Animated.parallel([
            Animated.timing(pan, {
              toValue: { x: targetX, y: targetY },
              duration: 300,
              useNativeDriver: false,
            }),
            Animated.timing(rotate, {
              toValue: direction === 'right' ? 45 : -45,
              duration: 300,
              useNativeDriver: false,
            }),
            Animated.timing(scale, {
              toValue: 0.8,
              duration: 300,
              useNativeDriver: false,
            }),
            Animated.timing(opacity, {
              toValue: 0,
              duration: 300,
              useNativeDriver: false,
            }),
          ]).start(() => {
            onSwipe(direction);
            // Reset values
            pan.setValue({ x: 0, y: 0 });
            rotate.setValue(0);
            scale.setValue(1);
            opacity.setValue(1);
          });
        } else {
          // Snap back
          Animated.parallel([
            Animated.spring(pan, {
              toValue: { x: 0, y: 0 },
              tension: 120,
              friction: 8,
              useNativeDriver: false,
            }),
            Animated.spring(rotate, {
              toValue: 0,
              tension: 120,
              friction: 8,
              useNativeDriver: false,
            }),
            Animated.spring(scale, {
              toValue: 1,
              tension: 120,
              friction: 8,
              useNativeDriver: false,
            }),
          ]).start();
        }
      },
    })
  ).current;

  const cardStyle = {
    opacity,
    transform: [
      { translateX: pan.x },
      { translateY: pan.y },
      { 
        rotate: rotate.interpolate({
          inputRange: [-45, 0, 45],
          outputRange: ['-45deg', '0deg', '45deg'],
        })
      },
      { scale },
    ],
  };

  const cardOffset = isTop ? 0 : index * 8;

  return (
    <Animated.View
      style={[
        styles.card,
        cardStyle,
        {
          zIndex: isTop ? 1000 : 999 - index,
          top: cardOffset,
        }
      ]}
      {...(isTop ? panResponder.panHandlers : {})}
    >
      <View style={styles.cardContent}>
        {/* Image Container */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: profile.photo_url }}
            style={styles.cardImage}
            contentFit="cover"
            transition={200}
          />
          
          {!profile.revealed && (
            <BlurView intensity={80} style={styles.blurOverlay}>
              <View style={styles.blurContent}>
                <Eye color={COLORS.white} size={40} />
                <Text style={styles.hiddenText}>Photo Hidden</Text>
                <Text style={styles.consentText}>
                  Respect first, reveal with permission
                </Text>
              </View>
            </BlurView>
          )}
          
          {/* Gradient overlay for better text readability */}
          <View style={styles.gradientOverlay} />
        </View>
        
        {/* Card Info */}
        <View style={styles.cardInfo}>
          <View style={styles.cardHeader}>
            <View style={styles.nameContainer}>
              <Text style={styles.cardName}>
                {profile.name}, {profile.age}
              </Text>
              <Text style={styles.distance}>{profile.distance}</Text>
            </View>
            <TouchableOpacity style={styles.sparkleButton}>
              <Sparkles color={COLORS.secondary} size={20} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.cardBio} numberOfLines={2}>
            {profile.bio}
          </Text>
          
          <View style={styles.interests}>
            {profile.interests.slice(0, 3).map((interest, idx) => (
              <View key={idx} style={styles.interestTag}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
          </View>
          
          {!profile.revealed && (
            <TouchableOpacity
              style={styles.revealButton}
              onPress={() => {
                Vibration.vibrate(20);
                onRevealRequest();
              }}
              activeOpacity={0.8}
            >
              <Eye color={COLORS.white} size={16} />
              <Text style={styles.revealButtonText}>Request Reveal</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

export default function DiscoverScreen() {
  const [profiles, setProfiles] = useState(mockProfiles);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);

  const handleSwipe = (direction: 'left' | 'right') => {
    console.log(`Swiped ${direction} on ${profiles[currentIndex]?.name}`);
    setCurrentIndex(prev => prev + 1);
  };

  const handleRevealRequest = () => {
    const currentProfile = profiles[currentIndex];
    console.log(`Reveal request sent to ${currentProfile?.name}`);
    // Show success feedback or modal
  };

  const handlePass = () => {
    Vibration.vibrate(25);
    handleSwipe('left');
  };
  
  const handleLike = () => {
    Vibration.vibrate([0, 40, 20, 40]);
    handleSwipe('right');
  };

  const resetStack = () => {
    setCurrentIndex(0);
    Vibration.vibrate(30);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.gray[50]} />
        <View style={styles.loadingContainer}>
          <Sparkles color={COLORS.primary} size={48} />
          <Text style={styles.loadingTitle}>Finding your matches</Text>
          <Text style={styles.loadingSubtitle}>Preparing beautiful connections...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (currentIndex >= profiles.length) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.gray[50]} />
        <View style={styles.emptyState}>
          <Sparkles color={COLORS.primary} size={64} />
          <Text style={styles.emptyTitle}>You've seen everyone nearby!</Text>
          <Text style={styles.emptySubtitle}>
            Check back later for new connections
          </Text>
          <TouchableOpacity 
            style={styles.resetButton}
            onPress={resetStack}
            activeOpacity={0.8}
          >
            <RotateCcw color={COLORS.white} size={18} />
            <Text style={styles.resetButtonText}>Start Over</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const visibleProfiles = profiles.slice(currentIndex, currentIndex + 3);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.gray[50]} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.subtitle}>Find meaningful connections</Text>
      </View>

      {/* Card Stack */}
      <View style={styles.cardStack}>
        {visibleProfiles.map((profile, index) => (
          <ProfileCard
            key={`${profile.id}-${currentIndex}`}
            profile={profile}
            index={index}
            isTop={index === 0}
            onSwipe={handleSwipe}
            onRevealRequest={handleRevealRequest}
          />
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.passButton} 
          onPress={handlePass}
          activeOpacity={0.7}
        >
          <X color={COLORS.white} size={24} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.likeButton} 
          onPress={handleLike}
          activeOpacity={0.7}
        >
          <Heart color={COLORS.white} size={24} fill={COLORS.white} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[50],
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.gray[800],
    marginTop: 20,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    marginTop: 8,
    textAlign: 'center',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: COLORS.white,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.gray[900],
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.gray[600],
    marginTop: 4,
    fontWeight: '500',
  },
  cardStack: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 120,
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  cardContent: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    flex: 1,
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
  },
  blurContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  hiddenText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  consentText: {
    color: COLORS.white,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.9,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)',
    zIndex: 1,
  },
  cardInfo: {
    padding: 20,
    backgroundColor: COLORS.white,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  nameContainer: {
    flex: 1,
  },
  cardName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.gray[900],
    letterSpacing: -0.5,
  },
  distance: {
    fontSize: 14,
    color: COLORS.gray[600],
    marginTop: 2,
    fontWeight: '500',
  },
  sparkleButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: COLORS.gray[50],
  },
  cardBio: {
    fontSize: 15,
    color: COLORS.gray[700],
    lineHeight: 20,
    marginBottom: 12,
    fontWeight: '400',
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
    marginBottom: 6,
  },
  interestText: {
    fontSize: 12,
    color: COLORS.gray[700],
    fontWeight: '600',
  },
  revealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  revealButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 6,
  },
  actions: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 60,
  },
  passButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.gray[600],
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    marginRight: 40,
  },
  likeButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.gray[900],
    marginTop: 20,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  emptySubtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 22,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  resetButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
    marginLeft: 6,
  },
});