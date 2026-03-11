import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  Alert,
  Platform,
  Linking,
  Animated,
  Easing, // Added for smoother animation
} from 'react-native';
import { router } from 'expo-router';
import * as MailComposer from 'expo-mail-composer';
import { useTheme } from '@/contexts/ThemeContext';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import * as Localization from 'expo-localization';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Moon, Sun } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// Custom Theme Toggle Component
const toggleStyles = StyleSheet.create({
  toggleContainer: {
    width: 60,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    position: 'relative',
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

const CustomThemeToggle = ({ isDarkMode, onToggle }: { isDarkMode: boolean; onToggle: () => void }) => {
  const animatedValue = React.useRef(new Animated.Value(isDarkMode ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isDarkMode ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isDarkMode]);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 32], // Adjust based on your toggle size
  });

  return (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.8}>
      <LinearGradient
        colors={['#4A6CF7', '#667EEA']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={toggleStyles.toggleContainer}
      >
        {/* Sun icon on the left */}
        <View style={{ position: 'absolute', left: 6, top: 7 }}>
          <Sun size={16} color={isDarkMode ? '#fff' : '#4A6CF7'} strokeWidth={2} />
        </View>
        {/* Moon icon on the right */}
        <View style={{ position: 'absolute', right: 6, top: 7 }}>
          <Moon size={16} color={isDarkMode ? '#4A6CF7' : '#fff'} strokeWidth={2} />
        </View>
        <Animated.View
          style={[
            toggleStyles.toggleThumb,
            {
              transform: [{ translateX }],
            },
          ]}
        >
          {isDarkMode ? (
            <Moon size={16} color="#4A6CF7" strokeWidth={2} />
          ) : (
            <Sun size={16} color="#000000ff" strokeWidth={2} />
          )}
        </Animated.View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

interface SidebarProps {
  visible: boolean;
  onClose: () => void;
}

export function Sidebar({ visible, onClose }: SidebarProps) {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors, insets);

  const menuItems = [
    {
      image: require('../assets/images/home.png'),
      label: 'Home',
      route: '/',
    },
    {
      image: require('../assets/images/Vector (1).png'),
      label: 'Program & Activities',
      route: '/programs',
    },
    {
      image: require('../assets/images/bell.png'),
      label: 'New & Update',
      route: '/news',
    },
    {
      image: require('../assets/images/bookmark.png'),
      label: 'Follow us!',
      route: '/follow-us',
    },
    {
      image: require('../assets/images/Layer 2.png'),
      label: 'About The App',
      route: '/about',
    },
    {
      image: require('../assets/images/Vector (1).png'),
      label: 'Send Feedback',
      route: '/feedback',
    },
  ];

  const [sendingFeedback, setSendingFeedback] = React.useState(false);

  const sendFeedbackEmail = async () => {
    if (sendingFeedback) return;
    setSendingFeedback(true);

    try {
      const isAvailable = await MailComposer.isAvailableAsync();

      if (!isAvailable) {
        Alert.alert(
          'Mail Not Available',
          'No mail account is set up on this device. Please configure a mail account in the Mail app or use another mail client.',
          [
            {
              text: 'Open Settings',
              onPress: () => Linking.openURL('app-settings:'),
            },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
        return;
      }

      const locales = Localization.getLocales();
      const deviceLocale = locales && locales.length > 0 ? locales[0].languageTag : 'Unknown';

      const deviceInfo = `
Device OS: ${Device.osName} (${Device.osVersion})
Device Locale: ${deviceLocale}
App Version: ${Constants.expoConfig?.version || '1.2.1'}
AppStudio Version: 5.5.180`;

      const result = await MailComposer.composeAsync({
        recipients: ['joshuabi@cityofws.org'],
        ccRecipients: ['m.ammarwaheed@icloud.com'],
        subject: 'Feedback for Winston-Salem Recreation & Parks',
        body: deviceInfo,
        isHtml: false,
      });

      if (result.status === 'sent') {
        Alert.alert('Success', 'Feedback sent successfully!');
      } else if (result.status === 'cancelled') {
        Alert.alert('Cancelled', 'Feedback email was cancelled.');
      }
    } catch (error) {
      console.error('Error sending feedback:', error);
      Alert.alert(
        'Error',
        'Failed to open mail composer. Please ensure a mail account is set up or try again later.',
        [
          {
            text: 'Open Settings',
            onPress: () => Linking.openURL('app-settings:'),
          },
          { text: 'OK', style: 'cancel' },
        ]
      );
    } finally {
      setSendingFeedback(false);
    }
  };

  const handleNavigation = async (route: string) => {
    if (route === '/feedback') {
      if (sendingFeedback) return;
      onClose();
      setTimeout(() => {
        sendFeedbackEmail();
      }, Platform.OS === 'ios' ? 300 : 0);
    } else {
      onClose();
      if (route === '/follow-us') {
        router.push('/follow-us');
      } else if (route === '/about') {
        router.push('/about');
      } else if (route === '/programs') {
        router.push('/(tabs)/programs');
      } else if (route === '/news') {
        router.push('/(tabs)/news');
      }
    }
  };

  // Animation for sliding sidebar
  const slideAnim = React.useRef(new Animated.Value(-width * 0.75)).current;

  React.useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 0 : -width * 0.75,
      duration: 400, // Increased duration for smoother effect
      easing: Easing.out(Easing.ease), // Added easing for natural motion
      useNativeDriver: true,
    }).start();
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none" // Use custom animation
      onRequestClose={onClose}
      presentationStyle={Platform.OS === 'ios' ? 'overFullScreen' : 'fullScreen'}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.sidebar3646,
            {
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <View style={styles.safeAreaTop} />

          <View style={styles.profileSection}>
            <View style={styles.profileImageRow}>
              <Image
                source={require('../assets/images/profile sidebar.jpg')}
                style={styles.profileImage}
              />
            </View>

            <View style={styles.profileInfoRow}>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>Sophia Rose</Text>
                <Text style={styles.profileSubtitle}>Local Residential</Text>
              </View>

              <View style={styles.switchContainer}>
                <CustomThemeToggle isDarkMode={isDarkMode} onToggle={toggleTheme} />
              </View>
            </View>
          </View>

          <View style={styles.menuContainer}>
            {menuItems.map((item, index) => (
              <View key={index}>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => handleNavigation(item.route)}
                  activeOpacity={0.7}
                  disabled={item.route === '/feedback' && sendingFeedback}
                >
                  <View style={styles.menuIconContainer}>
                    <Image
                      source={item.image}
                      style={styles.menuImage}
                    />
                  </View>
                  <Text style={styles.menuItemText}>{item.label}</Text>
                </TouchableOpacity>
                {index < menuItems.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </View>
          
          <View style={styles.safeAreaBottom} />
        </Animated.View>
        
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
      </View>
    </Modal>
  );
}

function createStyles(colors: any, insets: any) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      flexDirection: 'row',
    },
    sidebar3646: {
      width: width * 0.75,
      height: height,
      backgroundColor: colors.background || '#ffffff',
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 2, height: 0 },
      shadowOpacity: 0.25,
      shadowRadius: 5,
    },
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    safeAreaTop: {
      height: Math.max(insets.top, Platform.OS === 'ios' ? 20 : 0),
      backgroundColor: colors.background || '#ffffff',
    },
    safeAreaBottom: {
      height: Math.max(insets.bottom, 0),
      backgroundColor: colors.background || '#ffffff',
      flex: 1,
    },
    profileSection: {
      paddingHorizontal: 20,
      paddingVertical: Platform.OS === 'ios' ? 25 : 20,
      backgroundColor: colors.background || '#ffffff',
      borderBottomWidth: 1,
      borderBottomColor: colors.border || '#e0e0e0',
    },
    profileImageRow: {
      alignItems: 'flex-start',
      marginBottom: Platform.OS === 'ios' ? 16 : 12,
    },
    profileInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    profileImage: {
      width: Platform.OS === 'ios' ? 90 : 100,
      height: Platform.OS === 'ios' ? 90 : 100,
      borderRadius: Platform.OS === 'ios' ? 45 : 50,
    },
    profileInfo: {
      flex: 1,
    },
    profileName: {
      fontSize: Platform.OS === 'ios' ? 17 : 18,
      fontWeight: '700',
      color: colors.text || '#000000',
      lineHeight: Platform.OS === 'ios' ? 20 : 16,
      marginBottom: Platform.OS === 'ios' ? 8 : 12,
      fontFamily: 'Poppins',
    },
    profileSubtitle: {
      fontSize: Platform.OS === 'ios' ? 15 : 16,
      color: colors.textSecondary || '#a7a7a7ff',
      fontWeight: '400',
      lineHeight: Platform.OS === 'ios' ? 18 : 16,
      fontFamily: 'Poppins',
    },
    switchContainer: {
      alignItems: 'flex-end',
    },
    menuContainer: {
      paddingTop: Platform.OS === 'ios' ? 12 : 8,
      backgroundColor: colors.background || '#ffffff',
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: Platform.OS === 'ios' ? 16 : 14,
      backgroundColor: colors.background || '#ffffff',
    },
    menuIconContainer: {
      width: 28,
      alignItems: 'center',
      marginRight: Platform.OS === 'ios' ? 16 : 12,
    },
    menuImage: {
      width: 20,
      height: 20,
      resizeMode: 'contain',
    },
    menuItemText: {
      fontSize: Platform.OS === 'ios' ? 15 : 16,
      color: colors.text || '#000000',
      fontWeight: '500',
      fontFamily: 'Poppins',
      flex: 1,
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border || '#e0e0e0',
      marginLeft: Platform.OS === 'ios' ? 64 : 56,
      opacity: Platform.OS === 'ios' ? 0.5 : 0.3,
    },
  });
}
