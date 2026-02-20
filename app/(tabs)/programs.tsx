import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Platform, StatusBar, Linking, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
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

interface ProgramsItem {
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

export default function ProgramsScreen() {
  const { colors } = useTheme();
  const styles = createProgramsStyles(colors);
  const [programsData, setProgramsData] = useState<ProgramsItem[]>([]);
  const [categories, setCategories] = useState<SuperCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleBackPress = () => {
    router.back();
  };

  const API_BASE = "http://182.184.116.215:9003";
  const api = axios.create({
    baseURL: API_BASE,
    headers: {
      "X-API-Key": "ws_api_key_2024_secure_random_string_abcdefghijklmnopqrstuvwxyz_12345",
    },
  });

  const getCategories = async () => {
    try {
      const response = await api.get("/api/categories");
      const fetchedData = response.data.data || response.data || [];
      return Array.isArray(fetchedData) ? fetchedData : [];
    } catch (error) {
      console.error("Error fetching categories:", error);
      return [];
    }
  };

  const getSubCategories = async (categoryId: string) => {
    try {
      const response = await api.get(`/api/subcategories/category/${categoryId}`);
      const fetchedData = response.data.data || response.data || [];
      console.log("Extracted subcategories:", fetchedData);
      return Array.isArray(fetchedData) ? fetchedData : [];
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      return [];
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        const [categoriesData, programsFetchedData] = await Promise.all([
          getCategories(), 
          getSubCategories('68ac5567a62778cb6f427d9e'),
          // Add minimum loading time for better UX
          new Promise(resolve => setTimeout(resolve, 800))
        ]);
        
        setProgramsData(programsFetchedData);

        const filteredCategory = categoriesData.find(
          (cat: SuperCategory) => cat._id === "68ac5567a62778cb6f427d9e"
        );

        setCategories(filteredCategory ? [filteredCategory] : []);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleProgramPress = (item: ProgramsItem) => {
    // Handle navigation to program detail
    console.log('Program pressed:', item);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#4164D4" />
          <Text style={styles.loadingText}>Loading programs...</Text>
        </View>
      );
    }

    if (programsData.length === 0) {
      return (
        <View style={styles.centeredContainer}>
          <Text style={styles.subtitle}>
            No data found
          </Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.programsGrid}>
          {programsData?.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.programCard}
              onPress={() => handleProgramPress(item)}
            >
              <Image 
                source={{ uri: item?.imageURL }} 
                style={styles.programImage} 
              />
              <View style={styles.programOverlay}>
                <Text style={styles.programTitle}>{item?.subCategoryName}</Text>
                <Text style={styles.programSubtitle} numberOfLines={2}>
                  {item?.description}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#4164D4" barStyle="light-content" />
      <View style={styles.iosHeaderContainer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Program & Activities</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        {renderContent()}
      </View>

      {!isLoading && categories[0]?.redirectionText && (
        <TouchableOpacity
          style={styles.tapButton}
          onPress={() => Linking.openURL(categories[0].redirectionURL)}
        >
          <Text style={styles.tapButtonText}>
            {categories[0].redirectionText}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function createProgramsStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    iosHeaderContainer: {
      backgroundColor: colors.primary,
      paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 0) + 4,
      paddingBottom: 12,
      paddingHorizontal: 16,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: Platform.OS === 'ios' ? 100 : 80,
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
      paddingBottom: Platform.OS === 'android' ? 20 : 0,
    },
    loaderContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    loadingText: {
      marginTop: 16,
      fontSize: 16,
      color: colors.textSecondary,
      fontFamily: 'Poppins',
      textAlign: 'center',
    },
    centeredContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      lineHeight: 24,
      textAlign: 'center',
    },
    programsGrid: {
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: Platform.OS === 'android' ? 20 : 0,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    programCard: {
      width: '48%',
      marginBottom: 16,
      borderRadius: 12,
      overflow: 'hidden',
      position: 'relative',
      elevation: 3,
    },
    programImage: {
      width: '100%',
      height: 240,
      resizeMode: 'cover',
    },
    programOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 12,
      paddingVertical: 16,
    },
    programTitle: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 4,
      fontFamily: 'Poppins',
    },
    programSubtitle: {
      color: 'rgba(255, 255, 255, 0.9)',
      fontSize: 12,
      fontFamily: 'Poppins',
      lineHeight: 16,
    },
    tapButton: {
      backgroundColor: colors.primary,
      marginHorizontal: 16,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginBottom: Platform.OS === 'android' ? 20 : 32,
      marginTop: 16,
    },
    tapButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: '600',
    },
  });
}