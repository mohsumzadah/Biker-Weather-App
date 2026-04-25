export const getRandomMessage = (type: string, lang: "az" | "en" | "ru") => {
  const messages: Record<string, { az: string[]; en: string[]; ru: string[] }> = {
    sunny: {
      az: ["Hava açıqdır, asfaltın tutuşu idealdır. Sürüş üçün əla şərait."],
      en: ["Clear skies, ideal asphalt grip. Great conditions for a ride."],
      ru: ["Ясное небо, идеальное сцепление с асфальтом. Отличные условия для поездки."]
    },
    night: {
      az: ["Gecə sürüşüdür. Görünürlük azalıb, uzaq işıqlara və çuxurlara diqqət."],
      en: ["Night ride. Reduced visibility, mind the high beams and potholes."],
      ru: ["Ночная поездка. Видимость снижена, следите за дальним светом и ямами."]
    },
    cloudy: {
      az: ["Hava buludludur, temperatur sabitdir. Rahat sürüş şəraiti."],
      en: ["Cloudy skies, stable temperature. Comfortable riding conditions."],
      ru: ["Облачно, стабильная температура. Комфортные условия для езды."]
    },
    rainy: {
      az: ["Yağışlı hava. Yol sürüşkəndir, tormoz məsafəsini artırın və kəskin manevrlərdən qaçın."],
      en: ["Rainy weather. Road is slippery, increase braking distance and avoid sharp maneuvers."],
      ru: ["Дождливая погода. Дорога скользкая, увеличьте дистанцию торможения и избегайте резких маневров."]
    },
    snowy: {
      az: ["Qarlı hava və buzlanma riski. İki təkərli nəqliyyatdan istifadə etməməyiniz şiddətlə tövsiyə olunur."],
      en: ["Snowy weather and risk of icing. It is strongly recommended not to use two-wheeled vehicles."],
      ru: ["Снежная погода и риск обледенения. Настоятельно рекомендуется не использовать двухколесный транспорт."]
    },
    windy: {
      az: ["Güclü külək. Yan küləklər motonun tarazlığına təsir edə bilər, sükanı möhkəm tutun."],
      en: ["Strong wind. Crosswinds may affect bike balance, keep a firm grip on handlebars."],
      ru: ["Сильный ветер. Боковой ветер может повлиять на баланс мотоцикла, крепко держите руль."]
    },
    hot: {
      az: ["Həddindən artıq isti. Mühərrikin soyutma sisteminə və öz su təminatınıza diqqət edin."],
      en: ["Extreme heat. Monitor engine cooling and stay hydrated."],
      ru: ["Сильная жара. Следите за системой охлаждения двигателя и пейте больше воды."]
    },
    cold: {
      az: ["Hava soyuqdur. Təkərlər gec qızır və tutuş zəif olur, ilk kilometrlərdə ehtiyatlı olun."],
      en: ["Cold weather. Tires take longer to warm up and grip is low, be cautious in the first kilometers."],
      ru: ["Холодная погода. Шины прогреваются дольше, сцепление слабое, будьте осторожны на первых километрах."]
    },
    extreme_cold: {
      az: ["Hava həddindən artıq soyuqdur. Buzlanma riski yüksəkdir, sürüşdən qaçınmaq məsləhətdir."],
      en: ["Weather is extremely cold. High risk of icing, it is advisable to avoid riding."],
      ru: ["Очень холодная погода. Высокий риск обледенения, рекомендуется воздержаться от поездки."]
    },
    hot_windy: {
      az: ["Həm isti, həm də güclü külək. Mühərrikin temperaturuna və yan küləklərə qarşı ayıq olun."],
      en: ["Both hot and windy. Watch engine temperature and stay alert for crosswinds."],
      ru: ["Жара и сильный ветер. Следите за температурой двигателя и будьте готовы к боковым порывам."]
    },
    cold_windy: {
      az: ["Soyuq və güclü külək. Bədən istiliyi tez düşə bilər, aerodinamik qorunmanı artırın."],
      en: ["Cold and windy. Body heat drops fast, increase aerodynamic protection."],
      ru: ["Холод и сильный ветер. Температура тела может быстро упасть, усильте аэродинамическую защиту."]
    },
    rainy_windy: {
      az: ["Yağış və güclü külək. Ən təhlükəli şəraitlərdən biridir, sürüşü təxirə salmaq tövsiyə olunur."],
      en: ["Rain and wind. One of the most dangerous conditions, consider postponing your ride."],
      ru: ["Дождь и сильный ветер. Одно из самых опасных условий, рекомендуется отложить поездку."]
    }
  };

  const list = messages[type] ? messages[type][lang] : [lang === "az" ? "Hava məlumatı yenilənir..." : lang === "ru" ? "Обновление данных..." : "Weather data updating..."];
  const index = new Date().getMinutes() % list.length;
  return list[index];
};

export const getWeatherInfo = (
  code: number, 
  temp?: number, 
  humidity?: number, 
  wind?: number,
  lang: "az" | "en" | "ru" = "az"
) => {
  const hour = new Date().getHours();
  const isNight = hour >= 20 || hour <= 6;
  const isRainy = (code >= 51 && code <= 67) || (code >= 80 && code <= 82);
  const isSnowy = (code >= 71 && code <= 77) || (code >= 85 && code <= 86);
  const isCold = temp !== undefined && temp <= 8;
  const isHot = temp !== undefined && temp >= 33;
  const isWindy = wind !== undefined && wind > 25;
  const isDangerWind = wind !== undefined && wind > 45;
  const isExtremeWind = wind !== undefined && wind > 60;

  let info = { 
    icon: "weather-cloudy", 
    az: "Buludlu", 
    en: "Cloudy", 
    ru: "Облачно",
    bikerColor: "#3B82F6",
    msgAz: "",
    msgEn: "",
    msgRu: "",
    isDangerous: false,
    statusType: "cool"
  };

  if (code === 0) {
    info.icon = isNight ? "weather-night" : "weather-sunny";
    info.az = isNight ? "Sakit gecə" : "Açıq hava";
    info.en = isNight ? "Clear Night" : "Clear Sky";
    info.ru = isNight ? "Ясная ночь" : "Ясно";
    info.bikerColor = isNight ? "#6366F1" : "#FFB300";
    info.statusType = isNight ? "thinking" : "cool";
  } else if (code >= 1 && code <= 3) {
    info.icon = isNight ? "weather-night-partly-cloudy" : "weather-partly-cloudy";
    info.az = "Az buludlu";
    info.en = "Partly Cloudy";
    info.ru = "Переменная облачность";
    info.statusType = "excited";
  } else if (code >= 45 && code <= 48) {
    info.icon = "weather-fog";
    info.az = "Dumanlı";
    info.en = "Foggy";
    info.ru = "Туман";
    info.bikerColor = "#94A3B8";
    info.statusType = "thinking";
  } else if (isRainy) {
    info.icon = "weather-rainy";
    info.az = "Yağışlı";
    info.en = "Rainy";
    info.ru = "Дождь";
    info.statusType = "angry";
  } else if (isSnowy) {
    info.icon = "weather-snowy";
    info.az = "Qarlı";
    info.en = "Snowy";
    info.ru = "Снег";
    info.bikerColor = "#0EA5E9";
    info.statusType = "cry";
  }

  // Determine Message Type based on severity
  let msgType = "sunny";
  if (isNight) msgType = "night";
  if (code >= 1 && code <= 3) msgType = "cloudy";
  if (isRainy) msgType = "rainy";
  if (isSnowy) msgType = "snowy";
  
  if (isRainy && isWindy) msgType = "rainy_windy";
  else if (isSnowy && isWindy) msgType = "snowy"; 
  else if (isHot && isWindy) msgType = "hot_windy";
  else if (isCold && isWindy) msgType = "cold_windy";
  else if (isHot) msgType = "hot";
  else if (temp !== undefined && temp < 2) msgType = "extreme_cold";
  else if (isCold) msgType = "cold";
  else if (isWindy) msgType = "windy";

  // Refine Status Image (Icon) based on biker experience
  if (isWindy && !isRainy && !isSnowy) {
    if (isExtremeWind) info.statusType = "surprised";
    else if (isDangerWind) info.statusType = "dizzy";
    else info.statusType = "annoyed";
  }

  if (isHot && !isRainy && !isWindy) info.statusType = "annoyed";
  if (temp !== undefined && temp < 5 && temp >= 0) info.statusType = "thinking";
  if (temp !== undefined && temp < 0) info.statusType = "cry";

  info.msgAz = getRandomMessage(msgType, "az");
  info.msgEn = getRandomMessage(msgType, "en");
  info.msgRu = getRandomMessage(msgType, "ru");

  // Danger Flags
  if (isRainy || isSnowy || isDangerWind || (temp !== undefined && temp < 2) || isHot) {
    info.isDangerous = true;
    
    // Final check for the most relevant icon in danger
    if (isExtremeWind) info.statusType = "surprised";
    else if (isSnowy || (temp !== undefined && temp < 0)) info.statusType = "cry";
    else if (isRainy && isDangerWind) info.statusType = "dizzy";
  }

  if (isSnowy || isCold) {
    if (!isSnowy) info.bikerColor = "#0EA5E9";
  } else if (isRainy) {
    // No image
  } else if (isWindy) {
    // No image
  } else {
    if (temp !== undefined && temp >= 30) {
      info.bikerColor = "#F43F5E";
    }
  }

  return info;
};

export const getWindColor = (speed: number) => {
  if (speed < 15) return "#64748B"; 
  if (speed < 30) return "#F59E0B"; 
  return "#EF4444"; 
};
