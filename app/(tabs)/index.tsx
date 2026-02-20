import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, FlatList, Platform, Alert, Linking, TouchableWithoutFeedback, StatusBar, BackHandler } from 'react-native';
import * as Location from 'expo-location';
import { Menu, ChevronDown, MapPin, Search, ChevronRight, ChevronLeft, Calendar, User } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Sidebar } from '@/components/Sidebar';
import axios from 'axios';
import { WebView } from 'react-native-webview';
import NewsScreen from './news';
import { PanGestureHandler, State } from 'react-native-gesture-handler';

interface Location {
  id: string;
  name: string;
  description?: string;
  googlePlaceName?: string;
  imageURLs: string[];
  address?: string;
  latitude?: number;
  longitude?: number;
}

interface SuperCategory {
  _id: string;
  categoryName: string;
  description?: string;
  imageURL?: string;
  imageFilename?: string;
  redirectionText: string;
  redirectionURL: string;
}

interface SubCategory {
  _id: string;
  subCategoryName: string;
  description?: string;
  categoryId: string;
  imageFilename?: string;
  isActive: boolean;
  createdBy?: string;
  createdDate?: string;
  modifiedDate?: string;
  imageURL?: string;
  category: {
    _id: string;
    categoryName: string;
    isActive: boolean;
    imageURL?: string | null;
    id: string;
  };
  id: string;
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
}

export default function HomeScreen() {
  const { colors, isDarkMode } = useTheme();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<'home' | 'category' | 'locations' | 'detail'>('home');
  const [selectedItem, setSelectedItem] = useState<Location | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [categories, setCategories] = useState<SuperCategory[]>([]);
  const [allSubCategories, setAllSubCategories] = useState<SubCategory[]>([]);
  const [filteredSubCategories, setFilteredSubCategories] = useState<SubCategory[]>([]);
  const [selectedSection, setSelectedSection] = useState<{ title: string; categoryItem: SuperCategory; data: SubCategory[] } | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<SubCategory | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCategories, setFilteredCategories] = useState<SuperCategory[]>([]);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);
  const [sortOption, setSortOption] = useState<'default' | 'distance' | 'title'>('default');
  const [userLocation, setUserLocation] = useState('Fetching location...');
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number }>({ latitude: 36.1598, longitude: -80.1448 });
  const [currentLocationName, setCurrentLocationName] = useState('NewYork, USA');
  const [newsData, setNewsData] = useState<NewsItem[]>([]);

  const API_BASE = "http://182.184.116.215:9003";
  const api = axios.create({
    baseURL: API_BASE,
    headers: {
      "X-API-Key": "ws_api_key_2024_secure_random_string_abcdefghijklmnopqrstuvwxyz_12345",
    },
  });
  useEffect(() => {
  if (Platform.OS === 'android') {
    StatusBar.setTranslucent(true);
    StatusBar.setBackgroundColor('transparent');
  }
}, []);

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
      return Array.isArray(fetchedData) ? fetchedData : [];
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      return [];
    }
  };

  const getLocations = async (subcategoryId: string) => {
    try {
      const response = await api.get(`/api/products/subcategory/${subcategoryId}`);
      const fetchedData = response.data.data || response.data || [];
      return Array.isArray(fetchedData) ? fetchedData : [];
    } catch (error) {
      console.error("Error fetching locations:", error);
      return [];
    }
  };

  const getNewsData = async () => {
    try {
      const possibleEndpoints = ['/api/news', '/api/articles', '/api/posts', '/api/announcements'];
      for (const endpoint of possibleEndpoints) {
        try {
          const response = await api.get(endpoint);
          if (response.data && response.data.data) {
            const filteredNews = response.data.data.filter(
              (item: NewsItem) =>
                item.isActive &&
                ['Cloud', 'Program', 'Activities'].includes(item.category || '')
            );
            setNewsData(filteredNews);
            return;
          }
        } catch (endpointError) {
          console.log(`Endpoint ${endpoint} not found, trying next...`);
          continue;
        }
      }
      setNewsData([]);
    } catch (error) {
      console.error("Error fetching news:", error);
      setNewsData([]);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        return;
      }
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      setUserCoords({ latitude, longitude });
      const reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (reverseGeocode.length > 0) {
        const address = reverseGeocode[0];
        const city = address.city || address.subregion || address.region;
        const country = address.country;
        if (city && country) {
          setCurrentLocationName(`${city}, ${country}`);
        } else if (city) {
          setCurrentLocationName(city);
        } else if (country) {
          setCurrentLocationName(country);
        }
      }
    } catch (error) {
      console.log('Error getting location:', error);
    }
  };

  const handleSettingsSelect = (option: 'default' | 'distance' | 'title') => {
    setSortOption(option);
    setShowSettingsDropdown(false);
    if (currentScreen === 'locations' && locations.length > 0) {
      let sortedLocations = [...locations];
      switch (option) {
        case 'distance':
          sortedLocations.sort((a, b) => {
            if (!a.latitude || !a.longitude) return 1;
            if (!b.latitude || !b.longitude) return -1;
            const distA = calculateDistance(userCoords.latitude, userCoords.longitude, a.latitude, a.longitude);
            const distB = calculateDistance(userCoords.latitude, userCoords.longitude, b.latitude, b.longitude);
            return distA - distB;
          });
          break;
        case 'title':
          sortedLocations.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'default':
        default:
          break;
      }
      setLocations(sortedLocations);
    } else if (currentScreen === 'category' && selectedSection?.data) {
      let sortedSubCategories = [...selectedSection.data];
      switch (option) {
        case 'title':
          sortedSubCategories.sort((a, b) => a.subCategoryName.localeCompare(b.subCategoryName));
          break;
        case 'default':
        default:
          break;
      }
      setSelectedSection(prev => prev ? { ...prev, data: sortedSubCategories } : null);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoriesData = await getCategories();
        setCategories(categoriesData);
        setFilteredCategories(categoriesData);

        const subPromises = categoriesData.map((cat: SuperCategory) => getSubCategories(cat._id));
        const subsArrays = await Promise.all(subPromises);
        setAllSubCategories(subsArrays.flat());

        await getNewsData();
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
    getCurrentLocation();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedSubcategory) return;
      try {
        setLocations([]);
        const data = await getLocations(selectedSubcategory._id);
        setLocations(data);
      } catch (error) {
        console.error("Error fetching locations:", error);
      }
    };
    fetchData();
  }, [selectedSubcategory]);

  useEffect(() => {
    const backAction = () => {
      if (currentScreen === 'home') {
        return false;
      } else {
        goBack();
        return true;
      }
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [currentScreen]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredCategories(categories);
      setFilteredSubCategories([]);
    } else {
      const lowerText = text.toLowerCase();
      const filteredCats = categories.filter((category) =>
        category.categoryName.toLowerCase().includes(lowerText)
      );
      const filteredSubs = allSubCategories.filter((sub) =>
        sub.subCategoryName.toLowerCase().includes(lowerText)
      );
      setFilteredCategories(filteredCats);
      setFilteredSubCategories(filteredSubs);
    }
  };

  const styles = createStyles(colors);

  const handleSeeAll = async (category: SuperCategory) => {
    try {
      const data = await getSubCategories(category._id);
      setSelectedSection({ title: category.categoryName, categoryItem: category, data });
      setCurrentScreen("category");
      setViewMode("grid");
    } catch (error) {
      console.error("Error fetching subcategories:", error);
    }
  };

  const handleCategoryPress = (subcategory: SubCategory) => {
    if (!subcategory?.subCategoryName || subcategory.subCategoryName.trim() === '') {
      return;
    }
    setSelectedSubcategory(subcategory);
    setCurrentScreen("locations");
    setViewMode("list");
  };

  const handleItemPress = (item: Location) => {
    setSelectedItem(item);
    setCurrentImageIndex(0);
    setCurrentScreen('detail');
  };

  const handleNewsPress = (newsItem: NewsItem) => {
  };

  const goBack = () => {
    setShowSettingsDropdown(false);
    if (currentScreen === 'detail') {
      setCurrentScreen('locations');
    } else if (currentScreen === 'locations') {
      setCurrentScreen('category');
    } else if (currentScreen === 'category') {
      setCurrentScreen('home');
    }
  };

  const renderSettingsButton = () => (
    <View style={styles.settingsContainer}>
      <TouchableOpacity style={styles.settingsButton} onPress={() => setShowSettingsDropdown(!showSettingsDropdown)}>
        <Image source={require('@/assets/images/filter.png')} style={styles.settingsImage} resizeMode="contain" />
      </TouchableOpacity>
      {showSettingsDropdown && (
        <View style={styles.dropdown}>
          <TouchableOpacity style={[styles.dropdownItem, sortOption === 'default' && styles.selectedDropdownItem]} onPress={() => handleSettingsSelect('default')}>
            <Text style={[styles.dropdownText, sortOption === 'default' && styles.selectedDropdownText]}>Default</Text>
          </TouchableOpacity>
          {currentScreen === 'locations' && (
            <TouchableOpacity style={[styles.dropdownItem, sortOption === 'distance' && styles.selectedDropdownItem]} onPress={() => handleSettingsSelect('distance')}>
              <Text style={[styles.dropdownText, sortOption === 'distance' && styles.selectedDropdownText]}>Sort by Distance</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.dropdownItem, styles.lastDropdownItem, sortOption === 'title' && styles.selectedDropdownItem]} onPress={() => handleSettingsSelect('title')}>
            <Text style={[styles.dropdownText, sortOption === 'title' && styles.selectedDropdownText]}>Sort by Title</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderCategoryGrid = () => {
    const data = selectedSection?.data || [];
    const redirectionText = selectedSection?.categoryItem?.redirectionText;
    const redirectionURL = selectedSection?.categoryItem?.redirectionURL;

    const handlePress = async () => {
      if (redirectionText && redirectionURL) {
        const supported = await Linking.canOpenURL(redirectionURL);
        if (supported) await Linking.openURL(redirectionURL);
        else Alert.alert("Invalid URL", `Can't open this URL: ${redirectionURL}`);
      }
    };

    if (data.length === 0) {
      return (
        <View style={{ flex: 1, alignItems: "center", padding: 20, backgroundColor: colors.background }}>
         
          <View style={{ width: '100%', height: 200, borderRadius: 12, overflow: 'hidden', marginBottom: 20, position: 'relative' }}>
            <Image source={{ uri: selectedSection?.categoryItem?.imageURL }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
            <View style={{ position: 'absolute', bottom: 20, left: 20, right: 20 }}>
              <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>{selectedSection?.title}</Text>
              <Text style={{ color: 'white', fontSize: 14 }}>{selectedSection?.categoryItem?.description}</Text>
            </View>
          </View>
          {redirectionText && (
            <TouchableOpacity onPress={handlePress} style={{ backgroundColor: "#4164D4", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 25, alignItems: "center", width: '80%' }}>
              <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>{redirectionText}</Text>
            </TouchableOpacity>
          )}
        </View>
      );
    }
    return (
  <FlatList<SubCategory>
    data={data}
    numColumns={selectedSection?.categoryItem?.categoryName === "News" ? 1 : 2}
    keyExtractor={(item) => item?._id.toString()}
    contentContainerStyle={styles.gridContainer}
    ListHeaderComponent={() => {
      if (selectedSection?.categoryItem?.categoryName === "News") { 
        return (
          <View style={styles.logoSection}>
            <Image
              source={isDarkMode 
                ? require('@/assets/images/logo_white.png') 
                : require('@/assets/images/logo.png')}
              style={styles.logoImage}
            />
          </View>
        );
      }
      return null;
    }}
    renderItem={({ item }) => (
      <TouchableOpacity style={styles.gridItem} onPress={() => handleCategoryPress(item)}>
        {item?.imageURL && <Image source={{ uri: item.imageURL }} style={styles.gridImage} />}
        {selectedSection?.categoryItem?.categoryName === "News" || selectedSection?.categoryItem?.categoryName === "Programs & Activities" ? (
          <View style={styles.newsOverlay}>
            <Text style={styles.newsTitle}>{item?.subCategoryName || item?.description}</Text>
            <Text style={styles.newsSubtitle}>
              {item?.description || item?.description || ""}
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.gridTitle}>{item?.subCategoryName}</Text>
            <Text style={styles.gridSubtitle}>{item?.description}</Text>
          </>
        )}
      </TouchableOpacity>
    )}
    ListFooterComponent={redirectionText ? (
      <View style={{ marginTop: 20, marginBottom: 40, alignItems: "center" }}>
        <TouchableOpacity onPress={handlePress} style={{ backgroundColor: "rgba(65, 100, 212, 1)", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8, alignItems: "center", width: "100%" }}>
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>{redirectionText}</Text>
        </TouchableOpacity>
      </View>
    ) : null}
  />
);
  };

  const renderLocationList = () => {
    const data = locations || [];
    if (data.length === 0) {
      return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
          <Text style={{ fontSize: 16, color: "#666", textAlign: "center" }}>No data Found</Text>
        </View>
      );
    }
    return (
      <FlatList
        data={locations}
        keyExtractor={(item) => item?.id.toString()}
        contentContainerStyle={styles.verticalListContainer}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.verticalListItem} onPress={() => handleItemPress(item)}>
            <Image source={{ uri: item?.imageURLs[0] }} style={styles.verticalListImage} />
            <Text style={styles.verticalListTitle}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    );
  };

  const renderMapView = () => {
    const data = locations || [];
    if (data.length === 0) {
      return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
          <Text style={{ fontSize: 16, color: "#666", textAlign: "center" }}>No data Found</Text>
        </View>
      );
    }

    let markersScript = '';
    let markerVars: string[] = [];
    locations.forEach((loc, index) => {
      if (loc.latitude && loc.longitude) {
        const escapedName = String(loc.name).replace(/\\/g, '\\\\').replace(/\$/g, '\\$');
        const markerNumber = index + 1;
        markersScript += `
          var marker${index} = L.marker([${loc.latitude}, ${loc.longitude}], {icon: createNumberedMarker(${markerNumber})})
            .addTo(map)
            .bindPopup(\`<div style="text-align:center;"><h3 style="margin:0 0 10px; color:#333; font-size:16px; font-weight:600;">${escapedName}</h3><p style="margin:5px 0; color:#666; font-size:14px;">Location #${markerNumber}</p><p style="margin:5px 0; color:#999; font-size:12px;">Tap to open in device maps</p></div>\`)
            .on('click', function() { openLocation(${loc.latitude}, ${loc.longitude}); });
        `;
        markerVars.push(`marker${index}`);
      }
    });

    let fitBoundsScript = markerVars.length > 0
      ? `var markersGroup = L.featureGroup([${markerVars.join(', ')}]); map.fitBounds(markersGroup.getBounds(), { padding: [50, 50], maxZoom: 17 });`
      : `map.setView([${userCoords.latitude}, ${userCoords.longitude}], 15);`;

    const htmlMap = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=10.0, user-scalable=yes">
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
          <style>
            html, body, #map { 
              margin: 0; 
              padding: 0; 
              width: 100%; 
              height: 100%; 
              font-family: 'Arial', sans-serif; 
              overflow: hidden; 
            }
            .leaflet-container { 
              background: #2c2c2c; 
            }
            .leaflet-popup-content-wrapper { 
              background: rgba(255, 255, 255, 0.95); 
              backdrop-filter: blur(10px); 
              border-radius: 12px; 
              box-shadow: 0 8px 25px rgba(0,0,0,0.3); 
              border: 1px solid rgba(255, 255, 255, 0.2);
            }
            .leaflet-popup-content { 
              margin: 15px; 
              font-weight: 500; 
              color: #333; 
              text-align: center;
            }
            .leaflet-popup-tip { 
              background: rgba(255, 255, 255, 0.95); 
              backdrop-filter: blur(10px); 
            }
            .leaflet-control-layers { 
              background: rgba(0, 0, 0, 0.8); 
              backdrop-filter: blur(10px); 
              border-radius: 8px; 
              box-shadow: 0 4px 15px rgba(0,0,0,0.3); 
              border: 1px solid rgba(255, 255, 255, 0.1);
            }
            .leaflet-control-layers-toggle {
              background: rgba(0, 0, 0, 0.8);
              border: 1px solid rgba(255, 255, 255, 0.2);
            }
            .leaflet-control-zoom {
              background: rgba(0, 0, 0, 0.8);
              border-radius: 8px;
              box-shadow: 0 4px 15px rgba(0,0,0,0.3);
              border: 1px solid rgba(255, 255, 255, 0.1);
            }
            .leaflet-control-zoom a {
              background: rgba(0, 0, 0, 0.8);
              color: white;
              border: none;
            }
            .leaflet-control-zoom a:hover {
              background: rgba(255, 255, 255, 0.1);
            }
            .custom-marker {
              position: relative;
              width: 30px;
              height: 40px;
            }
            .custom-marker::before {
              content: '';
              position: absolute;
              top: 0;
              left: 50%;
              transform: translateX(-50%);
              width: 0;
              height: 0;
              border-left: 15px solid transparent;
              border-right: 15px solid transparent;
              border-top: 20px solid #4164D4;
            }
            .custom-marker::after {
              content: attr(data-number);
              position: absolute;
              top: 2px;
              left: 50%;
              transform: translateX(-50%);
              width: 26px;
              height: 16px;
              background: #4164D4;
              border-radius: 13px 13px 0 0;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              font-size: 12px;
              color: white;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            }
          </style>
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""/>
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
        </head>
        <body>
          <div id="map"></div>
          <script>
            var map = L.map('map', { 
              center: [${userCoords.latitude}, ${userCoords.longitude}], 
              zoom: 15, 
              zoomControl: true, 
              dragging: true, 
              touchZoom: 'center', 
              scrollWheelZoom: true, 
              doubleClickZoom: true, 
              boxZoom: true, 
              tap: true,
              attributionControl: false
            });
            var satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { 
              maxZoom: 19, 
              attribution: '&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community' 
            });
            var streets = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { 
              maxZoom: 19, 
              attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' 
            });
            var dark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { 
              maxZoom: 19, 
              attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>' 
            });
            var terrain = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { 
              maxZoom: 17, 
              attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="https://opentopomap.org">OpenTopoMap</a>' 
            });
            dark.addTo(map);
            var baseLayers = { 
              "🛰 Satellite": satellite, 
              "🗺 Streets": streets, 
              "🌙 Dark": dark, 
              "🏔 Terrain": terrain 
            };
            L.control.layers(baseLayers).addTo(map);
            function createNumberedMarker(number) {
              var markerHtml = '<div class="custom-marker" data-number="' + number + '"></div>';
              return L.divIcon({
                html: markerHtml,
                className: 'custom-div-icon',
                iconSize: [30, 40],
                iconAnchor: [15, 40],
                popupAnchor: [0, -40]
              });
            }
            function openLocation(lat, lng) { 
              var urls = [
                'maps://maps.google.com/maps?q=' + lat + ',' + lng,
                'comgooglemaps://?q=' + lat + ',' + lng,
                'https://www.google.com/maps?q=' + lat + ',' + lng
              ];
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'openLocation',
                urls: urls,
                lat: lat,
                lng: lng
              }));
            }
            ${markersScript}
            ${fitBoundsScript}
          </script>
        </body>
      </html>
    `;

    return (
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder}>
          <WebView
            originWhitelist={['*']}
            source={{ html: htmlMap }}
            style={{ flex: 1 }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            scrollEnabled={true}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            scalesPageToFit={true}
            nestedScrollEnabled={true}
            onMessage={(event) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);
                if (data.type === 'openLocation') {
                  const openNativeMaps = async () => {
                    for (const url of data.urls) {
                      try {
                        const canOpen = await Linking.canOpenURL(url);
                        if (canOpen) {
                          await Linking.openURL(url);
                          return;
                        }
                      } catch (error) {
                        console.log('Cannot open URL:', url);
                      }
                    }
                    await Linking.openURL(data.urls[data.urls.length - 1]);
                  };
                  openNativeMaps();
                }
              } catch (error) {
                console.log('Error parsing WebView message:', error);
              }
            }}
          />
        </View>
        {selectedSubcategory && (
          <View style={[styles.mapBottomCard, styles.enhancedCard]}>
            <Image source={{ uri: selectedSubcategory?.imageURL }} style={styles.mapCardImage} />
          </View>
        )}
      </View>
    );
  };

  const renderDetailScreen = () => {
    if (!selectedItem) return null;
    const images = selectedItem?.imageURLs ?? [];
    if (images.length === 0) return null;
    const imageSources = images.map((img) => ({ uri: img }));

    const nextImage = () => setCurrentImageIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
    const prevImage = () => setCurrentImageIndex((prevIndex) => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));

    return (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={true}
        bounces={true}
      >
        <View style={styles.detailImageContainer}>
          <PanGestureHandler
            onHandlerStateChange={({ nativeEvent }) => {
              if (nativeEvent.state === State.END) {
                if (nativeEvent.translationX > 50) {
                  // Swipe right - go to previous image
                  prevImage();
                } else if (nativeEvent.translationX < -50) {
                  // Swipe left - go to next image
                  nextImage();
                }
              }
            }}
          >
            <View>
              <Image source={imageSources[currentImageIndex]} style={styles.detailImage} />
            </View>
          </PanGestureHandler>
          <View style={styles.imageNavigation}>
            <TouchableOpacity style={styles.navButton} onPress={prevImage}>
              <ChevronLeft size={20} color="#4164D4" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.navButton} onPress={nextImage}>
              <ChevronRight size={20} color="#4164D4" />
            </TouchableOpacity>
          </View>
          <View style={styles.imageDots}>
            {images.map((_, index) => (
              <TouchableOpacity key={index} onPress={() => setCurrentImageIndex(index)}>
                <View style={[styles.dot, index === currentImageIndex && styles.activeDot]} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.detailContent}>
          <View style={styles.locationInfo}>
            <Image source={require('@/assets/images/location.png')} style={styles.pinLocationIcon} />
            <Text style={styles.locationInfoText}>{selectedItem.googlePlaceName || "Montana, USA"}</Text>
          </View>
          <Text style={styles.detailTitle}>{selectedItem.name}</Text>
          <Text style={styles.detailSectionTitle}>Description</Text>
          <Text style={styles.detailDescription}>
            {selectedItem.description || "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed dignissim justo at elit bibendum blandit. Suspendisse rhoncus est auctor eu hendrerit. Integer eget dolor. Cras sit amet nibh sapien. Aliquam nisl mauris tincidunt vitae vivamus ac non mattis. Sed accumsan ipsum accumsan."}
          </Text>
        </View>
      </ScrollView>
    );
  };

  const renderCategoryScreen = () => (
    <TouchableWithoutFeedback onPress={() => setShowSettingsDropdown(false)}>
      <View style={styles.container}>
        <StatusBar backgroundColor="#4164D4" barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={goBack}>
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{selectedSection?.title || 'Categories'}</Text>
          {renderSettingsButton()}
        </View>
        <View style={styles.categoryContent}>
          {renderCategoryGrid()}
        </View>
      </View>
    </TouchableWithoutFeedback>
  );

  const renderLocationsScreen = () => (
    <TouchableWithoutFeedback onPress={() => setShowSettingsDropdown(false)}>
      <View style={styles.container}>
        <StatusBar backgroundColor="#4164D4" barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={goBack}>
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{selectedSubcategory?.subCategoryName || 'Locations'}</Text>
          {renderSettingsButton()}
        </View>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              viewMode === 'list' ? styles.activeTabButton : styles.inactiveTabButton,
            ]}
            onPress={() => setViewMode('list')}
          >
            <Text
              style={[
                styles.tabButtonText,
                viewMode === 'list' ? styles.activeTabButtonText : styles.inactiveTabButtonText,
              ]}
            >
              List
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tabButton,
              viewMode === 'map' ? styles.activeTabButton : styles.inactiveTabButton,
            ]}
            onPress={() => setViewMode('map')}
          >
            <Text
              style={[
                styles.tabButtonText,
                viewMode === 'map' ? styles.activeTabButtonText : styles.inactiveTabButtonText,
              ]}
            >
              Map
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.categoryContent}>
          {viewMode === 'map' ? renderMapView() : renderLocationList()}
        </View>
      </View>
    </TouchableWithoutFeedback>
  );

if (currentScreen === 'detail') {
  return (
    <View style={styles.container}>
      <StatusBar 
        backgroundColor="transparent" 
        translucent={true}
        barStyle={colors.background === '#000' || colors.background === '#1a1a1a' || colors.background === '#121212' ? 'light-content' : 'dark-content'} 
      />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={goBack}>
          <ChevronLeft size={24} color="white"/>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{selectedItem?.name}</Text>
        <View style={styles.placeholder} />
      </View>
      {renderDetailScreen()}
    </View>
  );
}

  if (currentScreen === 'locations') {
    return renderLocationsScreen();
  }

  if (currentScreen === 'category') {
    return renderCategoryScreen();
  }

  return (
    <TouchableWithoutFeedback onPress={() => setShowSettingsDropdown(false)}>
      <View style={styles.container}>
        <StatusBar backgroundColor="#4164D4" barStyle="light-content" />
        <View style={styles.iosHomeHeaderContainer}>
          <View style={styles.topRoww}>
            <TouchableOpacity style={styles.menuButton} onPress={() => setSidebarVisible(true)}>
              <Menu size={24} color="white" />
            </TouchableOpacity>
            <View style={styles.locationSection}>
              <Text style={styles.locationLabel}>Location</Text>
              <View style={styles.locationContainer}>
                <Image source={require('@/assets/images/location_icon_home.png')} style={styles.locationIcon} />
                <Text style={styles.locationText}>{currentLocationName}</Text>
                <ChevronDown size={16} color="white" />
              </View>
            </View>
            <View style={styles.logoContainer}>
              <Image source={require('@/assets/images/white logo.png')}
                style={styles.logoimage} resizeMode="contain" />
            </View>
          </View>
          <View style={styles.searchInputContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={handleSearch}
            />
            <Search size={20} color="#999" style={styles.searchIcon} />
          </View>
        </View>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Winston - Salem{'\n'}Recreation & Parks</Text>
          {searchQuery ? (
            <>
              {filteredCategories.map((item: SuperCategory, index) => (
                <View style={styles.section} key={index}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{item?.categoryName}</Text>
                    <TouchableOpacity onPress={() => handleSeeAll(item)}>
                      <Text style={styles.seeAll}>See All</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.sectionSubtitle}>{item?.description}</Text>
                  <TouchableOpacity onPress={() => handleSeeAll(item)}>
                    <Image source={{ uri: item?.imageURL }} style={styles.sectionImage} />
                  </TouchableOpacity>
                </View>
              ))}
              {filteredSubCategories.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Matching Subcategories</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {filteredSubCategories.map((sub: SubCategory, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.subCard}
                        onPress={() => handleCategoryPress(sub)}
                      >
                        {sub?.imageURL && <Image source={{ uri: sub.imageURL }} style={styles.subImage} />}
                        <Text style={styles.subTitle}>{sub.subCategoryName}</Text>
                        <Text style={styles.subDesc}>{sub.description}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
              {filteredCategories.length === 0 && filteredSubCategories.length === 0 && (
                <Text style={styles.noResults}>No suggestions found</Text>
              )}
            </>
          ) : (
            filteredCategories.map((item: SuperCategory, index) => (
              <View style={styles.section} key={index}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{item?.categoryName}</Text>
                  <TouchableOpacity onPress={() => handleSeeAll(item)}>
                    <Text style={styles.seeAll}>See All</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.sectionSubtitle}>{item?.description}</Text>
                <TouchableOpacity onPress={() => handleSeeAll(item)}>
                  <Image source={{ uri: item?.imageURL }} style={styles.sectionImage} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>
        <Sidebar visible={sidebarVisible} onClose={() => setSidebarVisible(false)} />
      </View>
    </TouchableWithoutFeedback>
  );
}

function createStyles(colors: any) {
  const isDark = colors?.background === '#000' || colors?.background === '#1a1a1a' || colors?.background === '#121212';
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    backButton: {
      padding: 4,
    },
    headerTitle: {
      color: 'white',
      fontSize: Platform.OS === 'ios' ? 18 : 17,
      fontWeight: '500',
      textAlign: 'center',
      flex: 1,
    },
    placeholder: {
      width: 32,
    },
    iosHomeHeaderContainer: {
      backgroundColor: colors?.primary || 'rgb(65, 100, 212)',
      paddingTop: Platform.OS === 'ios' ? 44 : 20,
      paddingHorizontal: 16,
      paddingBottom: 20,
      borderBottomLeftRadius: 25,
      borderBottomRightRadius: 25,
    },
    logoSection: {
      alignItems: 'center',
      paddingVertical: 24,
      paddingHorizontal: 16,
      backgroundColor: colors.background,
    },
    logoimage: {
      width: 50.1,
      height: 50.7,
    },
    logoImage: {
      width: 150,
      height: 150,
      borderRadius: 10,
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
    headerCenter: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: 8,
    },
    topRoww: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
      paddingTop: Platform.OS === 'ios' ? 20 : 35,
    },
    headerr: {
      backgroundColor: colors?.primary || 'rgb(65, 100, 212)',
      paddingHorizontal: 16,
      paddingTop: Platform.OS === 'ios' ? 44 : 20,
      paddingBottom: 20,
      borderBottomLeftRadius: 25,
      borderBottomRightRadius: 25,
    },
    menuButton: {
      padding: 4,
      width: 32,
      backgroundColor: '#4164D4',
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.18,
      shadowRadius: 4,
      elevation: 5,
    },
    tabContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginHorizontal: 16,
      marginTop: 16,
      borderRadius: 12,
      padding: 1,
      backgroundColor: 'transparent',
    },
    tabButton: {
      flex: 1,
      paddingVertical: 0,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 20,
      marginHorizontal: 4,
      borderWidth: 2,
      borderColor: 'transparent',
      backgroundColor: 'transparent',
    },
    activeTabButton: {
      backgroundColor: '#4164D4',
      borderColor: '#4164D4',
    },
    inactiveTabButton: {
      backgroundColor: 'transparent',
      borderColor: '#BDBDBD',
    },
    tabButtonText: {
      fontSize: 18,
      fontWeight: '600',
      fontFamily: 'Poppins',
      color: '#BDBDBD',
    },
    activeTabButtonText: {
      color: '#fff',
    },
    inactiveTabButtonText: {
      color: '#BDBDBD',
    },
    settingsContainer: {
      position: 'relative',
      width: 32,
    },
    settingsButton: {
      padding: 4,
    },
    settingsImage: {
      width: 24,
      height: 24,
      tintColor: 'white',
    },
    dropdown: {
      position: 'absolute',
      top: 40,
      right: 0,
      backgroundColor: 'white',
      borderRadius: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
      minWidth: 160,
      zIndex: 1000,
    },
    dropdownItem: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#f0f0f0',
    },
    lastDropdownItem: {
      borderBottomWidth: 0,
    },
    selectedDropdownItem: {
      backgroundColor: '#f0f4ff',
    },
    dropdownText: {
      fontSize: 16,
      color: '#333',
      fontWeight: '400',
      fontFamily: 'Poppins',
    },
    selectedDropdownText: {
      color: '#4164D4',
      fontWeight: '500',
      fontFamily: 'Poppins',
    },
    locationSection: {
      flex: 1,
      paddingLeft: 16,
    },
    locationLabel: {
      color: '#FFFFFF',
      fontSize: 14,
      fontFamily: 'Lato',
      fontWeight: 'light',
      marginBottom: 2,
      opacity: 0.9,
    },
    locationContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    locationText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontFamily: 'Lato',
      fontWeight: 'semibold',
    },
    locationIcon: {
      width: 9,
      height: 12,
      tintColor: 'white',
    },
    logoContainer: {
      width: 50.7,
      height: 50.7,
    },
    searchInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'white',
      borderRadius: 10,
      paddingHorizontal: 16,
      paddingVertical: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    searchIcon: {
      marginLeft: 8,
    },
    searchInput: {
      flex: 1,
      paddingVertical: 12,
      fontSize: 16,
      color: '#333',
      borderWidth: 0,
      fontFamily: 'Poppins',
    },
    content: {
      flex: 1,
      backgroundColor: colors?.background || '#f5f5f5',
    },
    title: {
      fontFamily: 'Poppins',
      fontSize: Platform.OS === 'ios' ? 28 : 20,
      fontWeight: isDark ? '600' : 'bold',
      color: colors?.text || (isDark ? '#ffffff' : '#333'),
      padding: 16,
      paddingBottom: 8,
    },
    section: {
      paddingHorizontal: 16,
      marginBottom: 24,
      paddingTop: 20,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    sectionTitle: {
      fontSize: Platform.OS === 'ios' ? 28 : 20,
      fontWeight: isDark ? '500' : '500',
      color: colors?.text || (isDark ? '#ffffff' : '#333'),
      fontFamily: 'Poppins',
    },
    seeAll: {
      fontSize: 16,
      color: colors?.primary || 'rgba(65, 100, 212, 1)',
      fontWeight: isDark ? '300' : '500',
      fontFamily: 'Poppins',
    },
    sectionSubtitle: {
      fontSize: Platform.OS === 'ios' ? 12 : 12,
      color: colors?.textSecondary || (isDark ? '#cccccc' : '#666'),
      fontWeight: isDark ? '400' : '400',
      marginBottom: 12,
      fontFamily: 'Poppins',
    },
    sectionImage: {
      width: '100%',
      height: 210,
      borderRadius: 12,
      resizeMode: 'cover',
    },
    headerRight: {
      width: 32,
    },
    categoryContent: {
      flex: 1,
      marginTop: 16,
      backgroundColor: colors.background,
    },
    gridContainer: {
      paddingHorizontal: 16,
      backgroundColor: colors.background,
    },
    gridItem: {
      flex: 1,
      margin: 8,
      borderRadius: 10,
      overflow: 'hidden',
    },
    gridImage: {
      width: '100%',
      height: 240,
      resizeMode: 'cover',
      borderRadius: 10,
    },
    gridTitle: {
      fontSize: 15,
      fontWeight: 'bold',
      color: colors.text,
      padding: 10,
      paddingBottom: 4,
      fontFamily: 'Poppins',
    },
    gridSubtitle: {
      fontSize: 18,
      color: colors.textSecondary,
      fontWeight: '500',
      paddingHorizontal: 10,
      paddingBottom: 12,
      fontFamily: 'Poppins',
    },
    verticalListContainer: {
      paddingHorizontal: 16,
      paddingTop: 16,
    },
    verticalListItem: {
      marginBottom: 16,
      borderRadius: 10,
      overflow: 'hidden',
    },
    verticalListImage: {
      width: '100%',
      height: 281,
      resizeMode: 'cover',
      borderRadius: 10,
    },
    verticalListTitle: {
      fontSize: 18,
      fontWeight: 'medium',
      color: colors.text,
      padding: 16,
      paddingBottom: 16,
      fontFamily: 'Poppins',
    },
    mapContainer: {
      flex: 1,
      paddingHorizontal: 16,
      backgroundColor: colors.background,
    },
    mapPlaceholder: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 12,
      overflow: 'hidden',
      position: 'relative',
    },
    mapBottomCard: {
      marginTop: 16,
      backgroundColor: colors.surface,
      borderRadius: 12,
      overflow: 'hidden',
      shadowColor: '#000',
    },
    mapCardImage: {
      width: '100%',
      height: 290,
      resizeMode: 'cover',
    },
    detailContainer: {
      flex: 1,
    },
    scrollContainer: {
      flex: 1,
    },
    detailImageContainer: {
      height: Platform.OS === 'android' ? '45%' : 435,
      maxHeight: Platform.OS === 'android' ? 400 : 435,
      position: 'relative',
      backgroundColor: colors?.background || (isDark ? '#000' : '#f5f5f5'),
      paddingHorizontal: 16,
      paddingTop: 16,
    },
    detailImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
      borderRadius: 10,
    },
    imageNavigation: {
      position: 'absolute',
      top: '50%',
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      marginTop: -20,
    },
    navButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      marginHorizontal: 8,
    },
    imageDots: {
      position: 'absolute',
      bottom: 20,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 6,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: 'rgba(232, 202, 202, 0.4)',
    },
    activeDot: {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
    },
    detailContent: {
      padding: 20,
      paddingBottom: 100,
    },
    locationInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 12,
    },
    locationInfoText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '400',
      fontFamily: 'Lato',
    },
    pinLocationIcon: {
      width: 13,
      height: 17,
      tintColor: 'rgba(65, 100, 212, 1)',
    },
    detailTitle: {
      fontSize: 28,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 24,
      fontFamily: 'Poppins',
    },
    detailSectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 12,
      fontFamily: 'Poppins',
    },
    detailDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      fontWeight: '400',
      lineHeight: 22,
      fontFamily: 'Lato',
    },
    enhancedCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderRadius: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    },
    headerImageContainer: {
      marginHorizontal: 16,
      marginBottom: 20,
      borderRadius: 12,
      overflow: 'hidden',
      height: 200,
    },
    headerImage: {
      width: '100%',
      height: '100%',
    },
    headerImageOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    headerImageTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#fff',
      textAlign: 'center',
      marginBottom: 8,
    },
    headerImageSubtitle: {
      fontSize: 14,
      color: '#fff',
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 20,
      opacity: 0.9,
    },
    headerImageButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    headerImageButtonText: {
      color: '#fff',
      fontSize: 14,
      fontWeight: '500',
    },
    newsItem: {
      borderRadius: 12,
      marginRight: 16,
      width: 280,
      height: 200,
      overflow: 'hidden',
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    newsItemImageContainer: {
      width: '100%',
      height: '100%',
      position: 'relative',
    },
    newsItemImage: {
      width: '100%',
      height: '100%',
    },
    newsItemOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      padding: 12,
    },
    newsItemTitle: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 4,
    },
    newsItemPreview: {
      color: 'white',
      fontSize: 14,
      opacity: 0.9,
    },
    newsItemMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    metaText: {
      fontSize: 10,
      color: '#fff',
      opacity: 0.8,
    },
    newsSection: {
      position: 'relative',
      marginHorizontal: 16,
      marginTop: 8,
      marginBottom: 16,
      borderRadius: 10,
      overflow: 'hidden',
      elevation: 3,
    },
    newsImage: {
      width: '100%',
      height: 270,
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
      fontWeight: '500',
      marginBottom: 8,
    },
    newsSubtitle: {
      color: 'white',
      fontSize: 14,
      lineHeight: 20,
      opacity: 0.9,
    },
    // New styles for search suggestions
    subCard: {
      width: 150,
      height: 200,
      margin: 10,
      backgroundColor: colors.card || colors.background,
      borderRadius: 8,
      padding: 10,
      alignItems: 'center',
    },
    subImage: {
      width: '100%',
      height: 100,
      borderRadius: 8,
      resizeMode: 'cover',
    },
    subTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.text,
      marginTop: 5,
      fontFamily: 'Poppins',
    },
    subDesc: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: 'center',
      fontFamily: 'Lato',
    },
    noResults: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      padding: 20,
      fontFamily: 'Poppins',
    },
  });
}