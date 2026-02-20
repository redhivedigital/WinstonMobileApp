import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { CurvedHeader } from '@/components/CurvedHeader';
import {
  
  TouchableOpacity,
  
} from 'react-native';
import { Platform, StatusBar } from 'react-native'
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';


export default function AboutDetailScreen() {
  const { colors } = useTheme();
  const { type } = useLocalSearchParams();
  const styles = createStyles(colors);
 const handleBackPress = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      {/* <CurvedHeader title="About The App" /> */}
<View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About the App</Text>
        <View style={styles.placeholder} />
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.imageSection}>
          <Image
            source={require('@/assets/images/about1.jpg')} style={styles.mainImage}
          />
        </View>

        <View style={styles.textSection}>
          <Text style={styles.title}>Winston-salem{'\n'}Reacreation & Parks</Text>
          <Text style={styles.description}>
            The Winston-Salem Recreation and Parks Department provides activities for people of all ages through recreation centers, parks, greenways, pools, historical sites, golf courses and other facilities. Included in our park system are 82 parks, 26 miles of greenways, 2 lakes, and over 3,800 acres of managed park land. Guided by the City's Strategic Plan, our goal is to create, manage, and maintain unique recreational park spaces where citizens can live, work, and play!
          </Text>
        </View>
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
  paddingTop: Platform.OS === 'ios' ? 55 : (StatusBar.currentHeight ? StatusBar.currentHeight + 12 : 17),
  paddingBottom: 24,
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
      fontSize: 21,
      fontWeight: '600',
      textAlign: 'center',
      flex: 1,
    },
    placeholder: {
      width: 32,
    },
    content: {
      flex: 1,
    },
    imageSection: {
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 24,
    },
    mainImage: {
      width: '100%',
      height: 260,
      borderRadius: 12,
      resizeMode: 'cover',
    },
    textSection: {
      paddingHorizontal: 16,
      paddingBottom: 32,
    },
    title: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 16,
      fontFamily:'Lato',
    },
    description: {
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 24,
      fontWeight:400,
    },
  });
}