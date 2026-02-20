import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, Platform, StatusBar, Linking, ActivityIndicator } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';

interface SuperCategory {
  _id: string;
  categoryName: string;
  description?: string;
  imageURL?: string;
  imageFilename?: string;
  redirectionText: string;
  redirectionURL: string;
}

interface NewsItem {
  _id: string;
  title: string;
  content: string;
  author?: string;
  publishedDate?: string;
  imageURL?: string;
  category?: string;
  isActive: boolean;
  subCategoryName: string;
  description?: string;
}

export default function NewsScreen() {
  const { colors, isDarkMode } = useTheme();
  const navigation = useNavigation();
  const styles = createStyles(colors);
  const { width } = Dimensions.get('window');
  const [newsData, setNewsData] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<SuperCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const API_BASE = "http://182.184.116.215:9003";
  const api = axios.create({
    baseURL: API_BASE,
    headers: {
      "X-API-Key": "ws_api_key_2024_secure_random_string_abcdefghijklmnopqrstuvwxyz_12345",
    },
  });

  // Fetch categories and news
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, news] = await Promise.all([
          api.get("/api/categories").then(res => res.data.data || res.data || []),
          api.get("/api/subcategories/category/68ac54aca62778cb6f427d94").then(res => res.data.data || res.data || []),
        ]);
        setNewsData(news);
        const filteredCategory = categoriesData.find(
          (cat: SuperCategory) => cat._id === "68ac54aca62778cb6f427d94"
        );
        setCategories(filteredCategory ? [filteredCategory] : []);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <View style={styles.container}>
           <StatusBar backgroundColor="#4164D4" barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>News & Update</Text>
        <View style={styles.placeholder} />
      </View>


      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <Image
            source={isDarkMode 
              ? require('@/assets/images/logo_white.png') 
              : require('@/assets/images/logo.png')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
       
        {/* Loading indicator */}
        {loading && (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
        )}

        {/* News Cards */}
        {!loading && newsData.length === 0 && (
          <Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 24 }}>
            No news available.
          </Text>
        )}

        {/* Fixed news mapping - key should be on the outermost component */}
        {newsData.map((item, index) => (
          <View key={item._id || index} style={styles.newsSection}>
            <Image
              source={item.imageURL ? { uri: item.imageURL } : require('@/assets/images/news.jpg')}
              style={styles.newsImage}
            />
            <View style={styles.newsOverlay}>
              <Text style={styles.newsTitle}>{item.subCategoryName || item.title}</Text>
              <Text style={styles.newsSubtitle}>
                {item.description || item.content || ""}
              </Text>
            </View>
          </View>
        ))}

        {/* Tap for Latest News Button */}
        {categories[0]?.redirectionText ? (
          <TouchableOpacity
            style={styles.tapButton}
            onPress={() => Linking.openURL(categories[0].redirectionURL)}
          >
            <Text style={styles.tapButtonText}>
              {categories[0].redirectionText}
            </Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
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
      paddingBottom: 12, // Changed from 16 to 12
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
    },
    logoSection: {
       alignItems: 'center',
      paddingVertical: 24,
      paddingHorizontal: 16,
      backgroundColor: colors.background,
      
    },
    logoImage: {
      width: 150,
      height: 150,
      borderRadius: 10,
    },
    newsSection: {
      position: 'relative',
      marginHorizontal: 25, // Increased from 17 to 20
      marginTop: 8, // Increased from 3 to 8
      marginBottom: 16, // Increased from 10 to 16
      borderRadius: 10,
      overflow: 'hidden',
      elevation: 3,
    },
    newsImage: {
      width: '100%',
      height: 240,
      resizeMode: 'cover',
    },
    newsOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 16,
      paddingVertical: 16,
    },
    newsTitle: {
      color: 'white',
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 8,
    },
    newsSubtitle: {
      color: 'white',
      fontSize: 14,
      lineHeight: 20,
      opacity: 0.9,
    },
    tapButton: {
      backgroundColor: colors.primary,
      marginHorizontal: 16, // Increased from 16 to 20 to match news sections
      marginTop: 24, // Added top margin for space between last news item and button
      paddingVertical: 13,
      borderRadius: 10,
      alignItems: 'center',
      marginBottom: 40, // Increased from 30 to 40 for more bottom space
    },
    tapButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: '600',
    },
  });
}