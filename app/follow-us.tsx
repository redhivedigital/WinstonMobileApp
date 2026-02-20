import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Linking,
  Image,
  Platform,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Instagram } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { CurvedHeader } from '@/components/CurvedHeader';

export default function FollowUsScreen() {
  const { colors, isDarkMode } = useTheme();
  const styles = createStyles(colors);

  const socialLinks = [
    {
      name: 'Instagram',
      handle: '@weplay',
      icon: Instagram,
      iconAsset: isDarkMode 
        ? require('@/assets/images/instagram_icon_white.png')
        : require('@/assets/images/instagram_icon.png'),
      color: 'rgba(65, 100, 212, 1)',
      url: 'https://www.instagram.com/ws_recreationparks?igsh=MTV0d2pidDBneXR6dA==',
    },
    {
      name: 'Facebook',
      handle: 'Facebook',
      icon: 'custom',
      iconAsset: isDarkMode 
        ? require('@/assets/images/facebook_icon_white.png')
        : require('@/assets/images/facebook_icon.png'),
      color: 'rgba(65, 100, 212, 1)',
      url: 'https://www.facebook.com/share/1CbqLdshLm/?mibextid=wwXIfr',
    },
    {
      name: 'Instagram',
      handle: '@teenevents',
      icon: Instagram,
      iconAsset: isDarkMode 
        ? require('@/assets/images/instagram_icon_white.png')
        : require('@/assets/images/instagram_icon.png'),
      color: 'rgba(65, 100, 212, 1)',
      url: 'https://www.instagram.com/weplayteenevents?igsh=MTJ5dTNhYnM1Y3V6dg==',
    },
    {
      name: 'YouTube',
      handle: 'YouTube',
      icon: 'custom',
      iconAsset: isDarkMode 
        ? require('@/assets/images/youtube_icon_white.png')
        : require('@/assets/images/youtube_icon.png'),
      color: 'rgba(65, 100, 212, 1)',
      url: 'https://youtube.com/playlist?list=PLrCzyhsoAW_AlyIHZfSTl4VWddm8h0r-f&si=Ny5-w638agP2e6kd',
    },
  ];

  const handleSocialPress = (url: string) => {
    Linking.openURL(url);
  };

  const handleBackPress = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#4164D4" barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Follow Us!</Text>
        <View style={styles.placeholder} />
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title}>Follow Us</Text>
        <Text style={styles.subtitle}>
          Want to know the best way to keep up with what we're up to? Follow us on social media!
        </Text>

        <View style={styles.socialGrid}>
          {socialLinks.map((social, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.socialButton,
                social.name === 'Instagram' ? styles.instagramButton : styles.otherButton
              ]}
              onPress={() => handleSocialPress(social.url)}
            >
              <Image 
                source={social.iconAsset} 
                style={styles.socialIcon} 
                resizeMode="contain"
              />
              <Text style={styles.socialHandle}>{social.handle}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      backgroundColor: colors.primary,
      paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 0) + 4,
      paddingBottom: 12,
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
      fontSize: 18,
      fontWeight: '500',
      textAlign: 'center',
      flex: 1,
    },
    placeholder: {
      width: 32,
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 24,
    },
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
      fontFamily:'Lato',
    },
    subtitle: {
      fontSize: 12,
      fontFamily:'Lato',
      fontWeight:400,
      color: colors.textSecondary,
      lineHeight: 24,
      marginBottom: 32,
    },
    socialGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 15,
    },
    socialButton: {
      width: '45%',
      alignItems: 'center',
      paddingVertical: 20,
      backgroundColor: colors.surface,
      marginBottom: 20,
    },
    instagramButton: {
      borderRadius: 15,
    },
    otherButton: {
      borderRadius: 10,
    },
    iconContainer: {
      width: 50,
      height: 50,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
    },
    instagramIconContainer: {
      borderRadius: 20,
    },
    youtubeIconContainer: {
      borderRadius: 10,
    },
    otherIconContainer: {
      borderRadius: 10,
    },
    customIcon: {
      width: 50,
      height: 50,
    },
    youtubeIcon: {
      width: 50,
      height: 50,
      marginBottom: 8,
    },
    socialIcon: {
      width: 50,
      height: 50,
      marginBottom: 8,
    },
    socialHandle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },
  });
}