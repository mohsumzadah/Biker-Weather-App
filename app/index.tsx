import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as NavigationBar from 'expo-navigation-bar';
import { useRouter } from "expo-router";
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  Easing 
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

// Constants and Utils
import { translations } from "../constants/translations";
import { getWeatherInfo, getWindColor } from "../utils/weatherUtils";

export default function Index() {
  const [lang, setLang] = useState<"az" | "en" | "ru" | null>(null);
  const [themeMode, setThemeMode] = useState<"auto" | "light" | "dark">("auto");
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [testMode, setTestMode] = useState(false);
  const [mockData, setMockData] = useState<any>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [supportVisible, setSupportVisible] = useState(false);
  
  // Animation for status stickers
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withRepeat(
      withTiming(-12, { 
        duration: 3000, 
        easing: Easing.inOut(Easing.sin) 
      }),
      -1,
      true
    );
  }, []);

  const animatedStickerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Set to true to see Test Mode in settings
  const SHOW_DEV_SETTINGS = false;

  const statusImages: Record<string, any> = {
    cool: require("../assets/status/cool.png"),
    excited: require("../assets/status/excited.png"),
    thinking: require("../assets/status/thinking.png"),
    annoyed: require("../assets/status/annoyed.png"),
    angry: require("../assets/status/angry.png"),
    dizzy: require("../assets/status/dizzy.png"),
    surprised: require("../assets/status/surprised.png"),
    cry: require("../assets/status/cry.png"),
  };

  const activeLang = lang || "az";
  const t = translations[activeLang];

  const saveLanguage = async (selectedLang: "az" | "en" | "ru") => {
    try {
      await AsyncStorage.setItem('userLanguage', selectedLang);
      setLang(selectedLang);
    } catch (e) {
      console.error("Failed to save language", e);
    }
  };

  const loadLanguage = async () => {
    try {
      const savedLang = await AsyncStorage.getItem('userLanguage');
      if (savedLang) {
        setLang(savedLang as any);
      }
    } catch (e) {
      console.error("Failed to load language", e);
    }
  };

  // Automatic Night Detection (20:00 - 06:00)
  const isNightTime = () => {
    const hour = new Date().getHours();
    return hour >= 20 || hour <= 6;
  };

  const isDark = themeMode === "auto" ? isNightTime() : themeMode === "dark";

  // Dynamic Color Palette
  const colors = {
    bg: isDark ? "#0F172A" : "#F1F5F9",
    card: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#1E293B",
    subText: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#334155" : "#E2E8F0",
    accent: "#3B82F6",
    activeRow: isDark ? "rgba(59, 130, 246, 0.15)" : "#EFF6FF",
  };

  useEffect(() => {
    loadLanguage();
    fetchWeather();
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden');
      NavigationBar.setBehaviorAsync('inset-touch');
    }
  }, []);

  const fetchWeather = async () => {
    try {
      const response = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=40.4093&longitude=49.8671&current=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,weather_code,relative_humidity_2m&hourly=temperature_2m,precipitation_probability,weather_code,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=7"
      );
      const data = await response.json();
      setWeatherData(data);
    } catch (error) {
      console.error("Weather fetch failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateRandomTest = () => {
    const codes = [0, 1, 3, 45, 51, 61, 71, 80];
    const randomCode = codes[Math.floor(Math.random() * codes.length)];

    let randomTemp: number;
    if (randomCode >= 71) randomTemp = Math.floor(Math.random() * 10) - 10;
    else if (randomCode >= 51) randomTemp = Math.floor(Math.random() * 20) + 5;
    else if (randomCode === 0) randomTemp = Math.floor(Math.random() * 25) + 15;
    else randomTemp = Math.floor(Math.random() * 30) + 5;

    const randomWind = Math.floor(Math.random() * 60);
    const randomPrecip = randomCode >= 51 ? Math.floor(Math.random() * 50) + 50 : Math.floor(Math.random() * 30);

    setMockData({
      weather_code: randomCode,
      temperature_2m: randomTemp,
      apparent_temperature: randomTemp - 2,
      wind_speed_10m: randomWind,
      wind_gusts_10m: randomWind * 1.4,
      relative_humidity_2m: Math.floor(Math.random() * 100),
      precip: randomPrecip
    });
    setTestMode(true);
    setSettingsVisible(false);
  };

  const handleSupport = () => {
    setSupportVisible(true);
  };

  const goToCoffeeSite = () => {
    setSupportVisible(false);
    WebBrowser.openBrowserAsync('https://buymeacoffee.com/zadadev');
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.bg }]}>
        <View style={[styles.loadingContent, { backgroundColor: colors.card }]}>
          <MaterialCommunityIcons name="motorbike" size={80} color={colors.accent} style={styles.loadingIcon} />
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.text }]}>{t.loading}</Text>
        </View>
      </View>
    );
  }

  const router = useRouter();
  const hourly = weatherData?.hourly;
  const now = new Date();
  const currentHourStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T${String(now.getHours()).padStart(2, '0')}:00`;

  const startIndex = hourly?.time.findIndex((t: string) => t >= currentHourStr);
  const safeStartIndex = startIndex !== -1 ? startIndex : 0;

  const currentPrecip = testMode && mockData
    ? mockData.precip
    : weatherData?.hourly?.precipitation_probability[safeStartIndex] || 0;

  const current = testMode && mockData ? mockData : { ...weatherData?.current };

  const weatherInfo = getWeatherInfo(
    current?.weather_code,
    current?.temperature_2m,
    current?.relative_humidity_2m,
    current?.wind_speed_10m,
    activeLang
  );

  const calculateRideQuality = () => {
    let score = 10;
    const temp = current?.temperature_2m || 0;
    const wind = current?.wind_speed_10m || 0;
    const precip = currentPrecip || 0;
    const gusts = current?.wind_gusts_10m || wind * 1.5;

    if (precip > 20) score -= (precip / 10);
    if (wind > 20) score -= (wind - 20) / 5;
    if (gusts > 35) score -= 3;
    if (temp < 10) score -= (10 - temp) / 2;
    if (temp > 33) score -= (temp - 33) / 2;
    if (current?.weather_code >= 71) score = 0;

    return Math.max(0, Math.min(10, Math.round(score * 10) / 10));
  };

  const rideScore = calculateRideQuality();
  const rideColor = rideScore > 7 ? "#22C55E" : rideScore > 4 ? "#F59E0B" : "#EF4444";

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowMidnightStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}T00:00`;

  const endIndex = hourly?.time.findIndex((t: string) => t === tomorrowMidnightStr);
  const dayEndIndex = endIndex !== -1 ? endIndex + 1 : safeStartIndex + 24;
  // Ensure we show at least 6 hours even if it's late at night (e.g. 23:00 -> 04:00)
  const safeEndIndex = Math.max(dayEndIndex, safeStartIndex + 6);

  const formattedForecast = hourly?.time.slice(safeStartIndex, safeEndIndex).map((time: string, index: number) => {
    const actualIndex = safeStartIndex + index;
    const hour = time.split("T")[1];
    return {
      time: hour,
      isNow: index === 0,
      humidity: index === 0 && testMode && mockData
        ? `${mockData.precip}%`
        : `${hourly.precipitation_probability[actualIndex]}%`,
      windSpeed: index === 0 && testMode && mockData
        ? Math.round(mockData.wind_speed_10m)
        : Math.round(hourly.wind_speed_10m[actualIndex]),
      temp: `${Math.round(hourly.temperature_2m[actualIndex])}°`,
      icon: getWeatherInfo(hourly.weather_code[actualIndex]).icon,
      weatherCode: hourly.weather_code[actualIndex],
    };
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Header Section */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.location, { color: colors.text }]}>Baku</Text>
          <Text style={[styles.date, { color: colors.subText }]}>{t.date}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity onPress={handleSupport} style={styles.coffeeBtn}>
            <MaterialCommunityIcons name="coffee" size={22} color="#D97706" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSettingsVisible(true)} style={[styles.langToggle, { backgroundColor: colors.card }]}>
            <Ionicons name="person-circle-outline" size={24} color={colors.text} />
            <Text style={[styles.langText, { color: colors.text }]}>{t.settings}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Settings Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={settingsVisible}
        onRequestClose={() => setSettingsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{t.settings}</Text>
              <TouchableOpacity onPress={() => setSettingsVisible(false)}>
                <Ionicons name="close" size={24} color={colors.subText} />
              </TouchableOpacity>
            </View>

            {/* Language Selection */}
            <View style={styles.settingGroup}>
              <Text style={[styles.settingLabel, { color: colors.subText }]}>{activeLang === "az" ? "Dil" : activeLang === "ru" ? "Язык" : "Language"}</Text>
              <View style={styles.optionRow}>
                {[
                  { id: "az", flag: "🇦🇿", label: "AZ" },
                  { id: "en", flag: "🇬🇧", label: "EN" },
                  { id: "ru", flag: "🇷🇺", label: "RU" }
                ].map((item: any) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => saveLanguage(item.id)}
                    style={[styles.optionBtn, activeLang === item.id && styles.optionBtnActive, { backgroundColor: activeLang === item.id ? colors.accent : colors.bg, borderColor: colors.border }]}
                  >
                    <Text style={{ fontSize: 18 }}>{item.flag}</Text>
                    <Text style={[styles.optionText, activeLang === item.id && styles.optionTextActive, { color: activeLang === item.id ? "#FFF" : colors.subText }]}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Theme Selection */}
            <View style={styles.settingGroup}>
              <Text style={[styles.settingLabel, { color: colors.subText }]}>{activeLang === "az" ? "Mövzu" : activeLang === "ru" ? "Тема" : "Theme"}</Text>
              <View style={styles.optionRow}>
                {[
                  { id: "auto", icon: "time-outline", label: activeLang === "az" ? "Avto" : "Auto" },
                  { id: "light", icon: "sunny-outline", label: activeLang === "az" ? "Açıq" : "Light" },
                  { id: "dark", icon: "moon-outline", label: activeLang === "az" ? "Tünd" : "Dark" }
                ].map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => setThemeMode(item.id as any)}
                    style={[styles.optionBtn, themeMode === item.id && styles.optionBtnActive, { backgroundColor: themeMode === item.id ? colors.accent : colors.bg, borderColor: colors.border }]}
                  >
                    <Ionicons name={item.icon as any} size={18} color={themeMode === item.id ? "#FFF" : colors.subText} />
                    <Text style={[styles.optionText, themeMode === item.id && styles.optionTextActive, { color: themeMode === item.id ? "#FFF" : colors.subText }]}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Test Mode Section (Hidden by default) */}
            {SHOW_DEV_SETTINGS && (
              <View style={[styles.settingGroup, { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }]}>
                <Text style={[styles.settingLabel, { color: colors.subText }]}>
                  {activeLang === "az" ? "Test Rejimi" : activeLang === "ru" ? "Тестовый режим" : "Test Mode"}
                </Text>
                <View style={styles.testModeRow}>
                  <TouchableOpacity
                    style={[styles.testBtn, !testMode && styles.testBtnActive, { backgroundColor: !testMode ? colors.text : colors.bg, borderColor: colors.border }]}
                    onPress={() => { setTestMode(false); setSettingsVisible(false); }}
                  >
                    <Text style={[styles.testBtnText, !testMode && styles.testBtnTextActive, { color: !testMode ? colors.card : colors.subText }]}>
                      {activeLang === "az" ? "Real" : "Real"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.testBtn, testMode && styles.testBtnActive, { backgroundColor: testMode ? colors.accent : colors.bg, borderColor: colors.border }]}
                    onPress={generateRandomTest}
                  >
                    <Text style={[styles.testBtnText, testMode && styles.testBtnTextActive, { color: testMode ? "#FFF" : colors.subText }]}>
                      {activeLang === "az" ? "Random Hava" : "Random Weather"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: colors.accent }]}
              onPress={() => setSettingsVisible(false)}
            >
              <Text style={styles.closeBtnText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Support Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={supportVisible}
        onRequestClose={() => setSupportVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, paddingBottom: 30 }]}>
            <View style={styles.supportPopupHeader}>
              <View style={[styles.coffeeCircle, { borderColor: colors.card }]}>
                <MaterialCommunityIcons name="coffee" size={32} color="#D97706" />
              </View>
              <TouchableOpacity onPress={() => setSupportVisible(false)} style={styles.closePopup}>
                <Ionicons name="close" size={24} color={colors.subText} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.supportPopupTitle, { color: colors.text }]}>{t.supportProject}</Text>
            <Text style={[styles.supportPopupDesc, { color: colors.subText }]}>{t.supportDesc}</Text>

            <TouchableOpacity
              style={[styles.donateBtn, { backgroundColor: '#FFDD00' }]}
              onPress={goToCoffeeSite}
            >
              <MaterialCommunityIcons name="coffee" size={20} color="#000" />
              <Text style={styles.donateBtnText}>{t.supportProject}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Main Weather Card */}
      <View style={[styles.mainCard, { backgroundColor: colors.card }, weatherInfo.isDangerous && styles.mainCardDanger]}>
        <View style={styles.topInfoRow}>
          <View style={[styles.rideQualityBadge, { backgroundColor: colors.bg, borderColor: colors.border }]}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.rideQualityLabel, { color: colors.subText }]}>
              {activeLang === "az" ? "Sürüş Reytinqi" : activeLang === "ru" ? "Рейтинг поездки" : "Ride Quality"}
            </Text>
            <Text style={[styles.rideQualityValue, { color: rideColor }]}>{rideScore}/10</Text>
          </View>
          <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.conditionText, { color: colors.text }]}>
            {weatherInfo[activeLang as keyof typeof weatherInfo]}
          </Text>
        </View>

        <Text style={[styles.funMessage, weatherInfo.isDangerous && styles.dangerMessage]}>
          {weatherInfo[`msg${activeLang.charAt(0).toUpperCase() + activeLang.slice(1)}` as keyof typeof weatherInfo]}
        </Text>

        <View style={styles.tempRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.mainTemp, { color: colors.text }]}>{Math.round(current?.temperature_2m)}°</Text>
            <Text style={[styles.feelsLike, { color: colors.subText }]}>{t.feels} {Math.round(current?.apparent_temperature)}°</Text>
          </View>
          <Animated.View style={[styles.statusImageContainer, animatedStickerStyle]}>
            <Image
              source={statusImages[weatherInfo.statusType] || statusImages.cool}
              style={styles.statusImage}
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        <View style={[styles.detailsRow, { borderTopColor: colors.bg }]}>
          <View style={styles.detailItem}>
            <Ionicons name="umbrella-outline" size={18} color="#3B82F6" />
            <View style={styles.detailCol}>
              <Text style={[styles.detailValue, { color: colors.text }]}>{currentPrecip}%</Text>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.detailLabel, { color: colors.subText }]}>
                {activeLang === "az" ? "Yağıntı" : activeLang === "ru" ? "Осадки" : "Precip"}
              </Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <Ionicons name="leaf-outline" size={18} color={getWindColor(current?.wind_speed_10m)} />
            <View style={styles.detailCol}>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {Math.round(current?.wind_speed_10m)} <Text style={styles.unit}>km/h</Text>
              </Text>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.detailLabel, { color: colors.subText }]}>
                {activeLang === "az" ? "Külək" : activeLang === "ru" ? "Ветер" : "Wind"}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.detailItem}
            onPress={() => Alert.alert(
              activeLang === "az" ? "Ani Külək (Gust)" : activeLang === "ru" ? "Порывы ветра" : "Wind Gusts",
              activeLang === "az"
                ? "Külək sürətinin qəfildən, qısa müddətli kəskin artımıdır. Sürüş zamanı motonun tarazlığını poza biləcəyi üçün ən təhlükəli külək növüdür."
                : activeLang === "ru"
                  ? "Внезапное кратковременное резкое усиление ветра. Самый опасный вид ветра для езды, так как он может нарушить ваш баланс."
                  : "A sudden, brief increase in wind speed. It is the most dangerous type of wind for riding as it can disrupt your balance."
            )}
          >
            <MaterialCommunityIcons name="wind-power" size={18} color={getWindColor(current?.wind_gusts_10m || 0)} />
            <View style={styles.detailCol}>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {Math.round(current?.wind_gusts_10m || 0)} <Text style={styles.unit}>km/h</Text>
              </Text>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.detailLabel, { color: colors.subText }]}>
                {activeLang === "az" ? "Ani Külək" : activeLang === "ru" ? "Порывы" : "Gusts"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.forecastSection}>
        <View style={styles.forecastHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t.hourlyForecast}</Text>
          <TouchableOpacity
            onPress={() => router.push({
              pathname: "/forecast",
              params: { data: JSON.stringify(weatherData?.daily), lang: activeLang, theme: isDark ? "dark" : "light" }
            })}
            style={styles.weeklyBtn}
          >
            <Text style={styles.weeklyBtnText}>{t.weeklyForecast}</Text>
            <Ionicons name="chevron-forward" size={16} color="#3B82F6" />
          </TouchableOpacity>
        </View>
        <View style={[styles.forecastContainerBox, { backgroundColor: colors.card }]}>
          <ScrollView style={styles.forecastList} showsVerticalScrollIndicator={false}>
            {formattedForecast.map((item: any, idx: number) => (
              <View key={idx} style={[styles.forecastRow, item.isNow && { backgroundColor: colors.activeRow, borderRadius: 12 }]}>
                <Text style={[styles.timeText, { color: item.isNow ? colors.accent : colors.text }]}>{item.time}</Text>
                <View style={styles.humidityInfo}>
                  <Ionicons name="umbrella-outline" size={14} color={item.isNow ? colors.accent : colors.subText} />
                  <Text style={[styles.humidityText, { color: item.isNow ? colors.accent : colors.subText }]}>{item.humidity}</Text>
                </View>
                <View style={styles.windInfo}>
                  <Ionicons name="leaf-outline" size={14} color={item.isNow ? colors.accent : getWindColor(item.windSpeed)} />
                  <Text style={[styles.windText, { color: item.isNow ? colors.accent : colors.subText }]}>{item.windSpeed}</Text>
                </View>
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={26}
                  color={item.isNow ? colors.accent : item.weatherCode === 0 ? "#FFB300" : item.weatherCode >= 51 ? colors.accent : colors.subText}
                />
                <Text style={[styles.rowTemp, { color: item.isNow ? colors.accent : colors.text }]}>{item.temp}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Onboarding Language Selection */}
      <Modal visible={lang === null} animationType="fade" transparent={true}>
        <View style={[styles.modalOverlay, { backgroundColor: "rgba(15, 23, 42, 0.98)" }]}>
          <View style={[styles.modalContent, { backgroundColor: "#1E293B", paddingVertical: 40, borderTopLeftRadius: 32, borderTopRightRadius: 32 }]}>
            <Text style={{ color: "#FFF", fontSize: 24, fontWeight: "900", textAlign: "center", marginBottom: 10 }}>BikerWeather</Text>
            <Text style={{ color: "#94A3B8", fontSize: 16, textAlign: "center", marginBottom: 30 }}>Dili seçin / Choose language</Text>

            <View style={{ gap: 15 }}>
              {[
                { id: "az", flag: "🇦🇿", label: "Azərbaycan dili" },
                { id: "en", flag: "🇬🇧", label: "English" },
                { id: "ru", flag: "🇷🇺", label: "Русский" }
              ].map((item: any) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => saveLanguage(item.id)}
                  style={{
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                    borderWidth: 1,
                    borderColor: "rgba(59, 130, 246, 0.3)",
                    padding: 20,
                    borderRadius: 20,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 15
                  }}
                >
                  <Text style={{ fontSize: 28 }}>{item.flag}</Text>
                  <Text style={{ color: "#FFF", fontSize: 18, fontWeight: "700" }}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContent: {
    alignItems: "center",
    padding: 40,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  loadingIcon: { marginBottom: 20 },
  loadingText: { marginTop: 15, fontSize: 16, fontWeight: "700" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  location: { fontSize: 28, fontWeight: "900" },
  date: { fontSize: 14, fontWeight: "500" },
  langToggle: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    elevation: 2,
    gap: 6,
  },
  langText: { fontSize: 14, fontWeight: "800" },
  mainCard: {
    borderRadius: 32,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 20,
  },
  mainCardDanger: { borderColor: "#FECACA", borderWidth: 1 },
  topInfoRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15 },
  rideQualityBadge: { padding: 8, borderRadius: 12, borderWidth: 1, width: 100 },
  rideQualityLabel: { fontSize: 10, fontWeight: "700", textTransform: "uppercase" },
  rideQualityValue: { fontSize: 16, fontWeight: "900" },
  funMessage: { fontSize: 15, fontWeight: "700", color: "#3B82F6", backgroundColor: "#EFF6FF", padding: 16, borderRadius: 20, lineHeight: 22, marginBottom: 20 },
  dangerMessage: { backgroundColor: "#FEE2E2", color: "#EF4444" },
  tempRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 25 },
  mainTemp: { fontSize: 72, fontWeight: "900", letterSpacing: -2 },
  feelsLike: { fontSize: 16, fontWeight: "600", marginTop: -5 },
  conditionText: { fontSize: 18, fontWeight: "800", flex: 1, textAlign: 'right' },
  detailsRow: { flexDirection: "row", justifyContent: "space-between", paddingTop: 20, borderTopWidth: 1 },
  detailItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  detailCol: { marginLeft: 4 },
  detailValue: { fontSize: 15, fontWeight: "800" },
  detailLabel: { fontSize: 10, fontWeight: "700", textTransform: "uppercase" },
  unit: { fontSize: 10, fontWeight: "600", color: "#64748B" },
  forecastSection: { flex: 1 },
  forecastHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "800" },
  weeklyBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EFF6FF', padding: 8, borderRadius: 10 },
  weeklyBtnText: { fontSize: 13, fontWeight: '700', color: '#3B82F6', marginRight: 4 },
  forecastContainerBox: { flex: 1, borderRadius: 20, overflow: "hidden" },
  forecastList: { padding: 10 },
  forecastRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 12 },
  timeText: { fontSize: 14, fontWeight: "700", width: 50 },
  humidityInfo: { flexDirection: "row", alignItems: "center", width: 42 },
  humidityText: { marginLeft: 4, fontSize: 11, fontWeight: "600" },
  windInfo: { flexDirection: "row", alignItems: "center", width: 42 },
  windText: { marginLeft: 4, fontSize: 11, fontWeight: "600" },
  rowTemp: { fontSize: 16, fontWeight: "800", width: 35, textAlign: "right" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 22, fontWeight: "900" },
  settingGroup: { marginBottom: 25 },
  settingLabel: { fontSize: 14, fontWeight: "700", marginBottom: 12, textTransform: "uppercase" },
  optionRow: { flexDirection: "row", gap: 10 },
  optionBtn: { flex: 1, padding: 15, borderRadius: 15, alignItems: "center", borderWidth: 1, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  optionBtnActive: {},
  optionText: { fontSize: 14, fontWeight: "700" },
  optionTextActive: {},
  testModeRow: { flexDirection: 'row', gap: 10 },
  testBtn: { flex: 1, padding: 15, borderRadius: 15, alignItems: "center", borderWidth: 1 },
  testBtnActive: {},
  testBtnText: { fontSize: 14, fontWeight: "700" },
  testBtnTextActive: {},
  closeBtn: { padding: 18, borderRadius: 15, alignItems: "center", marginTop: 10 },
  closeBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  coffeeBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  supportPopupHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
    width: '100%',
  },
  coffeeCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -50,
    borderWidth: 5,
    borderColor: '#1E293B', // This will need to be dynamic or use a solid card color
  },
  closePopup: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  supportPopupTitle: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 10,
  },
  supportPopupDesc: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  donateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 15,
    gap: 10,
  },
  donateBtnText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "800",
  },
  statusImageContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusImage: {
    width: 110,
    height: 110,
  },
});
