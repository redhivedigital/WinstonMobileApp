import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { ChevronLeft } from 'lucide-react-native';

export default function AboutScreen() {
  const { colors, isDarkMode } = useTheme();
  const styles = createAboutStyles(colors);

  const handleImagePress = (type: string) => {
    router.push(`/about-detail?type=${type}`);
  };

  const handleBackPress = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#4164D4" barStyle="light-content" />
      <View style={styles.iosHeaderContainer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About the App</Text>
        <View style={styles.placeholder} />
      </View>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Logo and Version */}
        <View style={styles.logoSection}>
          <Image
            source={isDarkMode 
              ? require('@/assets/images/logo_white.png') 
              : require('@/assets/images/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.version}>Version: 1.2.1</Text>
        </View>

        {/* Main Header Image */}
        <TouchableOpacity
          style={styles.imageSection}
          onPress={() => handleImagePress('main')}
          activeOpacity={0.7}
        >
          <Image
            source={require('@/assets/images/about1.jpg')}
            style={styles.mainImage}
          />
          <View style={styles.overlay}>
            <Text style={styles.overlayTitle}>Winston-Salem{'\n'}Recreation & Parks</Text>
            <TouchableOpacity
              style={styles.readMoreButton}
              onPress={() => handleImagePress('main')}
            >
              <Text style={styles.readMoreText}>Read More</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        {/* Info Grid */}
        <View style={styles.infoGrid}>
          {/* Access and use Constraints */}
          <TouchableOpacity
            style={styles.infoCard}
            onPress={() => handleImagePress('constraints')}
          >
            <Image
              source={require('@/assets/images/about2.jpg')}
              style={styles.cardImage}
            />
            <View style={styles.cardOverlay}>
              <Text style={styles.cardOverlayText}>Access & Use Constraints</Text>
            </View>
          </TouchableOpacity>

          {/* Credits */}
          <TouchableOpacity
            style={styles.infoCard}
            onPress={() => handleImagePress('credits')}
          >
            <Image
              source={require('@/assets/images/about3.jpg')}
              style={styles.cardImage}
            />
            <View style={styles.cardOverlay}>
              <Text style={styles.cardOverlayText}>Credits</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function createAboutStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    iosHeaderContainer: {
      backgroundColor: colors.primary,
      paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 0) + 4,
      paddingBottom: 12, // Changed from 24 to 12
      paddingHorizontal: 16,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    backButton: {
      padding: 4,
    },
    headerTitle: {
      color: 'white',
      fontSize: 18, // Changed from 18 to 21
      fontWeight: '500', 
      textAlign: 'center',
      flex: 1,
    },
    placeholder: {
      width: 32,
    },
    content: {
      flex: 1,
    },
     logoSection: {
      alignItems: 'center',
      paddingVertical: 10,
    },
    logoImage: {
      width: 200,
      height: 180,
    },
    version: {
      fontSize: 19,
      color: colors.textSecondary,
    },
    imageSection: {
      position: 'relative',
      marginHorizontal: 16,
      marginBottom: 24,
    },
    mainImage: {
      width: '100%',
      height: 250,
      borderRadius: 10,
      resizeMode: 'cover',
    },
    overlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 16,
      borderBottomLeftRadius: 12,
      borderBottomRightRadius: 12,
    },
    overlayTitle: {
      color: 'white',
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 8,
    },
    readMoreButton: {
      alignSelf: 'flex-start',
    },
    readMoreText: {
      color: 'white',
      fontSize: 14,
      fontWeight: '500',
    },
    infoGrid: {
      flexDirection: 'row',
      paddingHorizontal: 13,
      gap: 10,
      marginBottom: 24,
    },
    infoCard: {
      flex: 1,
      borderRadius: 10,
      overflow: 'hidden',
      backgroundColor: colors.surface,
    },
    cardImage: {
      width: '100%',
      height: 180,
      resizeMode: 'cover',
    },
    cardOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 8,
    },
    cardOverlayText: {
      color: 'white',
      fontSize: 18,
      fontWeight: '700',
      fontFamily:'Lato',
    },
  });
}