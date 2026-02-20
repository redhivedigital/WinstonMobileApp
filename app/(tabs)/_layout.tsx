import { Tabs } from 'expo-router';
import { Linking, Alert, Image, Platform, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const { colors, isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();

  const handleProfilePress = async () => {
    const url = 'https://app.amilia.com/en/Login?ReturnUrl=https%3A//www.amilia.com/store/en/city-of-winston-salem/shop/facilitybookings?orgId=15607';

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Unable to open the link');
      }
    } catch (error) {
      console.error('Error opening URL:', error);
      Alert.alert('Error', 'Failed to open the link');
    }
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: '#4164D4',
          borderTopWidth: 1,
          borderTopLeftRadius: 2,
          borderTopRightRadius: 2,
          height: Platform.OS === 'ios' ? 60 + insets.bottom : 60 + insets.bottom,
          paddingBottom: Platform.OS === 'ios' ? 20 + insets.bottom : 29 + insets.bottom,
          // height: Platform.OS === 'ios' ? 90 : 100,
          // paddingBottom: Platform.OS === 'ios' ? 29 : 29,
        
          paddingTop: 6,
        },
        tabBarActiveTintColor: isDarkMode ? '#ffffff' : colors.primary,
        tabBarInactiveTintColor: '#787879',
        tabBarButton: (props) => {
          // Filter out null values and fix type issues
          const cleanProps = Object.fromEntries(
            Object.entries(props).map(([key, value]) => [
              key,
              value === null ? undefined : value
            ])
          );
          return (
            <TouchableOpacity
              {...cleanProps}
              activeOpacity={1}
            />
          );
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused, size }) => (
            <Image
              source={require('@/assets/images/home.png')}
              style={{
                width: 20,
                height: 20,
                tintColor: focused ? (isDarkMode ? '#ffffff' : colors.primary) : color,
                opacity: focused ? 1 : 0.6,
              }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="news"
        options={{
          title: 'News',
          tabBarIcon: ({ color, focused, size }) => (
            <Image
              source={require('@/assets/images/bell.png')}
              style={{
                width: 20,
                height: 20,
                tintColor: focused ? (isDarkMode ? '#ffffff' : colors.primary) : color,
                opacity: focused ? 1 : 0.6,
              }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, focused, size }) => (
            <Image
              source={require('@/assets/images/explore.png')}
              style={{
                width: 20,
                height: 20,
                tintColor: focused ? (isDarkMode ? '#ffffff' : colors.primary) : color,
                opacity: focused ? 1 : 0.6,
              }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="programs"
        options={{
          title: 'Programs',
          tabBarIcon: ({ color, focused, size }) => (
            <Image
              source={require('@/assets/images/program_icon.png')}
              style={{
                width: 21,
                height: 20,
                tintColor: focused ? (isDarkMode ? '#ffffff' : colors.primary) : color,
                opacity: focused ? 1 : 0.6,
              }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused, size }) => (
            <View style={{ 
              width: 20, 
              height: 20, 
              justifyContent: 'center', 
              alignItems: 'center' 
            }}>
              <Image
                source={require('@/assets/images/profile.png')}
                style={{
                  
                  width: 19,
                  height: 21,
                  tintColor: focused ? (isDarkMode ? '#ffffff' : colors.primary) : color,
                  opacity: focused ? 1 : 0.6,
                }}
              />
            </View>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            // Prevent default navigation
            e.preventDefault();
            // Open external URL instead
            handleProfilePress();
          },
        }}
      />
    </Tabs>
  );
}