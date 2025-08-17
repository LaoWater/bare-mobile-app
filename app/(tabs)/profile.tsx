import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { 
  Camera, 
  Edit3, 
  LogOut, 
  Settings, 
  Coffee,
  Music,
  Camera as CameraIcon,
  BookOpen,
  Palette,
  MapPin
} from 'lucide-react-native';
import { useAppState } from '../../providers/AppProvider';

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

export default function ProfileScreen() {
  const { signOut, completeOnboarding } = useAppState();
  const [editing, setEditing] = useState(false);
  
  // Mock profile data - in real app this would come from Supabase
  const [profile, setProfile] = useState({
    name: 'Alex',
    age: '26',
    bio: 'Love exploring new places and meeting interesting people. Always up for an adventure and meaningful conversations! 🌟',
    interests: ['travel', 'coffee', 'photography'],
    relationshipType: 'serious' as const,
    photo_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face',
    location: 'San Francisco, CA',
  });

  const relationshipTypes = [
    { key: 'serious', label: 'Serious Relationship', emoji: '💕' },
    { key: 'casual', label: 'Casual Dating', emoji: '😊' },
    { key: 'friendship', label: 'Friendship', emoji: '🤝' },
    { key: 'unsure', label: 'Not Sure Yet', emoji: '🤔' },
  ];

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              // Navigation will be handled automatically by AppFlow
            } catch {
              Alert.alert('Error', 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const handleSave = () => {
    setEditing(false);
    Alert.alert('Success', 'Profile updated successfully! ✨');
  };

  const handlePhotoUpload = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'We need access to your photos to update your profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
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
        : [...prev.interests, interestId].slice(0, 6) // Max 6 interests
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.title}>Profile</Text>
            <TouchableOpacity onPress={() => setEditing(!editing)}>
              <Edit3 color={COLORS.primary} size={24} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.profileImageSection}>
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: profile.photo_url }}
              style={styles.profileImage}
              contentFit="cover"
            />
            {editing && (
              <TouchableOpacity 
                style={styles.photoUploadButton}
                onPress={handlePhotoUpload}
              >
                <Camera color={COLORS.white} size={20} />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.photoCaption}>
            {editing ? 'Tap camera to change photo' : 'Your photo is always blurred until revealed'}
          </Text>
        </View>

        <View style={styles.formSection}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Name</Text>
            {editing ? (
              <TextInput
                style={styles.textInput}
                value={profile.name}
                onChangeText={(text) => setProfile(prev => ({ ...prev, name: text }))}
                placeholder="Your name"
              />
            ) : (
              <Text style={styles.fieldValue}>{profile.name}</Text>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Age</Text>
            {editing ? (
              <TextInput
                style={styles.textInput}
                value={profile.age}
                onChangeText={(text) => setProfile(prev => ({ ...prev, age: text }))}
                keyboardType="numeric"
                placeholder="Your age"
              />
            ) : (
              <Text style={styles.fieldValue}>{profile.age}</Text>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Location</Text>
            {editing ? (
              <TextInput
                style={styles.textInput}
                value={profile.location}
                onChangeText={(text) => setProfile(prev => ({ ...prev, location: text }))}
                placeholder="City, State"
              />
            ) : (
              <Text style={styles.fieldValue}>{profile.location}</Text>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Bio</Text>
            {editing ? (
              <TextInput
                style={[styles.textInput, styles.bioInput]}
                value={profile.bio}
                onChangeText={(text) => setProfile(prev => ({ ...prev, bio: text }))}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                placeholder="Tell us about yourself..."
              />
            ) : (
              <Text style={styles.fieldValue}>{profile.bio}</Text>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Interests</Text>
            <View style={styles.interestsGrid}>
              {INTERESTS.map((interest) => {
                const isSelected = profile.interests.includes(interest.id);
                const IconComponent = interest.icon;
                
                return (
                  <TouchableOpacity
                    key={interest.id}
                    style={[
                      styles.interestChip,
                      isSelected && styles.interestChipSelected,
                      !editing && styles.interestChipDisabled,
                    ]}
                    onPress={() => editing && toggleInterest(interest.id)}
                    disabled={!editing}
                  >
                    <IconComponent 
                      color={isSelected ? COLORS.white : COLORS.gray[600]} 
                      size={16} 
                    />
                    <Text style={[
                      styles.interestText,
                      isSelected && styles.interestTextSelected
                    ]}>
                      {interest.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Looking For</Text>
            {editing ? (
              <View style={styles.relationshipOptions}>
                {relationshipTypes.map((type) => (
                  <TouchableOpacity
                    key={type.key}
                    style={[
                      styles.relationshipOption,
                      profile.relationshipType === type.key && styles.relationshipOptionSelected
                    ]}
                    onPress={() => setProfile(prev => ({ ...prev, relationshipType: type.key as any }))}
                  >
                    <Text style={styles.relationshipEmoji}>{type.emoji}</Text>
                    <Text style={[
                      styles.relationshipLabel,
                      profile.relationshipType === type.key && styles.relationshipLabelSelected
                    ]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.relationshipDisplay}>
                <Text style={styles.relationshipEmoji}>
                  {relationshipTypes.find(t => t.key === profile.relationshipType)?.emoji}
                </Text>
                <Text style={styles.fieldValue}>
                  {relationshipTypes.find(t => t.key === profile.relationshipType)?.label}
                </Text>
              </View>
            )}
          </View>

          {editing && (
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.actionItem}>
            <Settings color={COLORS.gray[600]} size={24} />
            <Text style={styles.actionText}>Settings & Privacy</Text>
          </TouchableOpacity>
          
          {/* Temporary debug button for testing */}
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => {
              completeOnboarding();
              Alert.alert('Debug', 'Onboarding marked as complete');
            }}
          >
            <Settings color={COLORS.secondary} size={24} />
            <Text style={[styles.actionText, { color: COLORS.secondary }]}>Complete Onboarding (Debug)</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionItem}
            onPress={handleSignOut}
          >
            <LogOut color="#ef4444" size={24} />
            <Text style={[styles.actionText, styles.signOutText]}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.gray[800],
  },
  profileImageSection: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: 'rgba(249, 250, 251, 0.8)',
    backdropFilter: 'blur(10px)',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  photoUploadButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  photoCaption: {
    fontSize: 12,
    color: COLORS.gray[600],
    marginTop: 8,
    textAlign: 'center',
    maxWidth: 200,
  },
  formSection: {
    paddingHorizontal: 20,
  },
  fieldGroup: {
    marginBottom: 24,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray[800],
    marginBottom: 8,
  },
  fieldValue: {
    fontSize: 16,
    color: COLORS.gray[600],
    lineHeight: 24,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.gray[100],
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: COLORS.gray[50],
  },
  bioInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray[100],
    backgroundColor: COLORS.gray[50],
    marginBottom: 8,
  },
  interestChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  interestChipDisabled: {
    opacity: 0.6,
  },
  interestText: {
    fontSize: 12,
    color: COLORS.gray[600],
    marginLeft: 6,
    fontWeight: '500',
  },
  interestTextSelected: {
    color: COLORS.white,
  },
  relationshipOptions: {
    gap: 8,
  },
  relationshipOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray[100],
    backgroundColor: COLORS.gray[50],
  },
  relationshipOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  relationshipEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  relationshipLabel: {
    fontSize: 16,
    color: COLORS.gray[600],
  },
  relationshipLabelSelected: {
    color: COLORS.white,
    fontWeight: '500',
  },
  relationshipDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  actionsSection: {
    borderTopWidth: 1,
    borderTopColor: COLORS.gray[100],
    paddingTop: 24,
    paddingHorizontal: 20,
    marginTop: 32,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  actionText: {
    fontSize: 16,
    color: COLORS.gray[600],
    marginLeft: 12,
  },
  signOutText: {
    color: '#ef4444',
  },
  bottomSpacer: {
    height: 32,
  },
});