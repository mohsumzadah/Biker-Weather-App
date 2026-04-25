import React from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { getWindColor } from "../utils/weatherUtils";

const translations = {
  az: {
    weeklyForecast: "Həftəlik proqnoz",
    back: "Geri",
    max: "Maks",
    min: "Min",
    precip: "Yağış eht.",
    wind: "Külək",
  },
  en: {
    weeklyForecast: "Weekly Forecast",
    back: "Back",
    max: "Max",
    min: "Min",
    precip: "Precip.",
    wind: "Wind",
  },
  ru: {
    weeklyForecast: "Прогноз на неделю",
    back: "Назад",
    max: "Макс",
    min: "Мин",
    precip: "Осадки",
    wind: "Ветер",
  }
};

const getWeatherInfo = (code: number) => {
  let info = { icon: "weather-cloudy", az: "Buludlu", en: "Cloudy", color: "#3B82F6" };

  if (code === 0) {
    info = { ...info, icon: "weather-sunny", az: "Açıq hava", en: "Clear Sky", color: "#FFB300" };
  } else if (code >= 1 && code <= 3) {
    info = { ...info, icon: "weather-partly-cloudy", az: "Az buludlu", en: "Partly Cloudy", color: "#3B82F6" };
  } else if (code >= 45 && code <= 48) {
    info = { ...info, icon: "weather-fog", az: "Dumanlı", en: "Foggy", color: "#94A3B8" };
  } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    info = { ...info, icon: "weather-rainy", az: "Yağışlı", en: "Rainy", color: "#3B82F6" };
  } else if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    info = { ...info, icon: "weather-snowy", az: "Qarlı", en: "Snowy", color: "#0EA5E9" };
  }
  return info;
};

const getDayName = (dateStr: string, lang: string) => {
  const date = new Date(dateStr);
  const days = {
    az: ["Bazar", "B.ertəsi", "Ç.axşamı", "Çərşənbə", "C.axşamı", "Cümə", "Şənbə"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    ru: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"]
  };
  return days[(lang as "az" | "en" | "ru") || "az"][date.getDay()];
};

export default function Forecast() {
  const router = useRouter();
  const { data, lang, theme } = useLocalSearchParams<{ data: string, lang: string, theme: string }>();
  const dailyData = data ? JSON.parse(data) : null;
  const isDark = theme === "dark";
  const t = translations[(lang as "az" | "en" | "ru") || "az"] || translations.az;

  const colors = {
    bg: isDark ? "#0F172A" : "#F1F5F9",
    card: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#1E293B",
    subText: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#334155" : "#E2E8F0",
    accent: "#3B82F6",
    activeRow: isDark ? "rgba(59, 130, 246, 0.15)" : "#EFF6FF",
  };

  if (!dailyData) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
          <Text style={[styles.backText, { color: colors.text }]}>{t.back}</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>{t.weeklyForecast}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {dailyData.time.map((time: string, index: number) => {
          const info = getWeatherInfo(dailyData.weather_code[index]);
          const isToday = index === 0;

          return (
            <View key={index} style={[
              styles.dayRow, 
              { backgroundColor: colors.card },
              isToday && { borderColor: colors.accent, borderWidth: 2, backgroundColor: colors.activeRow }
            ]}>
              <View style={styles.dayInfo}>
                <Text 
                  numberOfLines={1} 
                  adjustsFontSizeToFit 
                  style={[styles.dayName, { color: colors.text }]}
                >
                  {getDayName(time, lang || "az")}
                </Text>
                <Text style={[styles.dateText, { color: colors.subText }]}>{time.split("-").reverse().slice(0, 2).join(".")}</Text>
              </View>

              <View style={styles.weatherInfo}>
                <MaterialCommunityIcons name={info.icon as any} size={28} color={info.color} />
                <Text 
                  numberOfLines={1} 
                  adjustsFontSizeToFit 
                  style={[styles.conditionText, { color: colors.subText }]}
                >
                  {lang === "az" ? info.az : info.en}
                </Text>
              </View>

              <View style={styles.tempInfo}>
                <View style={styles.tempItem}>
                  <Text style={styles.tempLabel}>{t.max}</Text>
                  <Text style={[styles.maxTemp, { color: colors.text }]}>{Math.round(dailyData.temperature_2m_max[index])}°</Text>
                </View>
                <View style={styles.tempItem}>
                  <Text style={styles.tempLabel}>{t.min}</Text>
                  <Text style={[styles.minTemp, { color: colors.subText }]}>{Math.round(dailyData.temperature_2m_min[index])}°</Text>
                </View>
              </View>

              <View style={styles.precipInfo}>
                <Ionicons name="umbrella-outline" size={14} color={colors.subText} />
                <Text style={styles.precipText}>{dailyData.precipitation_probability_max[index]}%</Text>
              </View>

              <View style={styles.windInfo}>
                <Ionicons name="leaf-outline" size={14} color={getWindColor(dailyData.wind_speed_10m_max[index])} />
                <Text style={[styles.windText, { color: getWindColor(dailyData.wind_speed_10m_max[index]) }]}>
                  {Math.round(dailyData.wind_speed_10m_max[index])}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 20,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    width: 60,
  },
  backText: {
    fontSize: 16,
    fontWeight: "700",
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
  },
  list: {
    flex: 1,
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  dayInfo: {
    width: 75,
  },
  dayName: {
    fontSize: 16,
    fontWeight: "800",
  },
  dateText: {
    fontSize: 12,
    fontWeight: "600",
  },
  weatherInfo: {
    flex: 1,
    alignItems: "center",
  },
  conditionText: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
    textAlign: "center",
  },
  tempInfo: {
    flexDirection: "row",
    width: 75,
    justifyContent: "space-between",
    marginHorizontal: 5,
  },
  tempItem: {
    alignItems: "center",
  },
  tempLabel: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "700",
    textTransform: "uppercase",
  },
  maxTemp: {
    fontSize: 18,
    fontWeight: "900",
  },
  minTemp: {
    fontSize: 18,
    fontWeight: "700",
  },
  precipInfo: {
    width: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  precipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#3B82F6",
    marginTop: 2,
  },
  windInfo: {
    width: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  windText: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 2,
  },
});
