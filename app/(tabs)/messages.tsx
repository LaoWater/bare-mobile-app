import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Bot, MessageCircle, Heart, ArrowRight } from 'lucide-react-native';
import { router } from 'expo-router';

const COLORS = {
  primary: '#FF6B9D',
  secondary: '#4ECDC4',
  purple: '#845EC2',
  gray: { 50: '#f9fafb', 100: '#f3f4f6', 600: '#4b5563', 800: '#1f2937' },
  white: '#ffffff',
};

// Mock matches with beautiful conversations
const mockMatches = [
  {
    id: '1',
    name: 'Sarah',
    photo_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face',
    lastMessage: 'That coffee shop sounds amazing! When are you free this weekend? ☕',
    lastMessageTime: '2 min ago',
    unread: true,
    isRevealed: true,
    matchedAt: '2 days ago',
  },
  {
    id: '2',
    name: 'Emma',
    photo_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face',
    lastMessage: 'Your hiking photos are incredible! I love that trail too 🏔️',
    lastMessageTime: '1 hour ago',
    unread: false,
    isRevealed: true,
    matchedAt: '1 week ago',
  },
  {
    id: '3',
    name: 'Olivia',
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&h=60&fit=crop&crop=face',
    lastMessage: 'Thanks for accepting my photo reveal! You seem lovely 😊',
    lastMessageTime: '3 hours ago',
    unread: false,
    isRevealed: true,
    matchedAt: '3 days ago',
  },
  {
    id: '4',
    name: 'Maya',
    photo_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=60&h=60&fit=crop&crop=face',
    lastMessage: 'I sent you a photo reveal request! Hope we can connect more 💫',
    lastMessageTime: '1 day ago',
    unread: false,
    isRevealed: false,
    matchedAt: '5 days ago',
  },
];

interface MatchItemProps {
  match: typeof mockMatches[0];
  onPress: () => void;
}

function MatchItem({ match, onPress }: MatchItemProps) {
  return (
    <TouchableOpacity style={styles.matchItem} onPress={onPress}>
      <View style={styles.matchInfo}>
        <Image
          source={{ uri: match.photo_url }}
          style={styles.avatar}
          contentFit="cover"
        />
        
        <View style={styles.messageInfo}>
          <View style={styles.matchHeader}>
            <Text style={styles.matchName}>{match.name}</Text>
            <View style={styles.timeContainer}>
              <Text style={styles.messageTime}>{match.lastMessageTime}</Text>
              {match.unread && <View style={styles.unreadBadge} />}
            </View>
          </View>
          
          <Text
            style={[
              styles.lastMessage,
              match.unread && styles.unreadMessage
            ]}
            numberOfLines={2}
          >
            {match.lastMessage}
          </Text>
          
          <View style={styles.matchMeta}>
            <View style={styles.matchBadge}>
              <Heart color={COLORS.primary} size={12} />
              <Text style={styles.matchBadgeText}>Matched {match.matchedAt}</Text>
            </View>
            {!match.isRevealed && (
              <View style={styles.revealPending}>
                <Text style={styles.revealPendingText}>Photo pending</Text>
              </View>
            )}
          </View>
        </View>
        
        <ArrowRight color={COLORS.gray[600]} size={20} />
      </View>
    </TouchableOpacity>
  );
}

export default function MessagesScreen() {
  const [matches] = useState(mockMatches);

  const handleMatchPress = (matchId: string) => {
    // TODO: Navigate to chat screen
    console.log(`Opening chat with match: ${matchId}`);
  };

  const handleAISuggest = () => {
    // TODO: Implement AI icebreaker suggestions
    console.log('AI Icebreaker suggestions');
  };

  if (matches.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Messages</Text>
        </View>
        
        <View style={styles.emptyState}>
          <MessageCircle color={COLORS.gray[600]} size={64} />
          <Text style={styles.emptyTitle}>No matches yet</Text>
          <Text style={styles.emptySubtitle}>
            Start swiping to find your perfect match!
          </Text>
          <TouchableOpacity 
            style={styles.discoverButton}
            onPress={() => {
              console.log('Messages: Start Discovering button pressed');
              router.push('/(tabs)/discover');
            }}
          >
            <Heart color={COLORS.white} size={20} />
            <Text style={styles.discoverButtonText}>Start Discovering</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>{matches.length} connections</Text>
      </View>

      <FlatList
        data={matches}
        renderItem={({ item }) => (
          <MatchItem
            match={item}
            onPress={() => handleMatchPress(item.id)}
          />
        )}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
      
      <View style={styles.footer}>
        <TouchableOpacity style={styles.aiSuggestButton} onPress={handleAISuggest}>
          <Bot color={COLORS.secondary} size={20} />
          <Text style={styles.aiSuggestText}>AI Suggest Icebreaker</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingBottom: 100, // Account for floating tab bar
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(243, 244, 246, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.gray[800],
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.gray[600],
    marginTop: 4,
  },
  listContent: {
    paddingVertical: 8,
  },
  matchItem: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(243, 244, 246, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 16,
    marginVertical: 2,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  matchInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 12,
  },
  messageInfo: {
    flex: 1,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  matchName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray[800],
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  messageTime: {
    fontSize: 12,
    color: COLORS.gray[600],
  },
  unreadBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginLeft: 6,
  },
  lastMessage: {
    fontSize: 14,
    color: COLORS.gray[600],
    lineHeight: 20,
    marginBottom: 6,
  },
  unreadMessage: {
    color: COLORS.gray[800],
    fontWeight: '500',
  },
  matchMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  matchBadgeText: {
    fontSize: 12,
    color: COLORS.gray[600],
    marginLeft: 4,
  },
  revealPending: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  revealPendingText: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: '500',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray[100],
  },
  aiSuggestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gray[50],
    paddingVertical: 14,
    borderRadius: 12,
  },
  aiSuggestText: {
    color: COLORS.gray[600],
    fontWeight: '500',
    marginLeft: 8,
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
    marginBottom: 32,
  },
  discoverButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  discoverButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    marginLeft: 8,
  },
});