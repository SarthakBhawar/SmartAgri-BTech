const axios = require("axios");

// Generate realistic agricultural weather forecast & advisories for any Indian district/city
const generateAgriWeatherDetails = (cityName, rawData = null) => {
  const city = cityName || "Shirdi";
  const temp = Math.round(rawData?.main?.temp ?? (26 + Math.floor(Math.random() * 6)));
  const humidity = rawData?.main?.humidity ?? (55 + Math.floor(Math.random() * 20));
  const windSpeed = (rawData?.wind?.speed ?? (3.2 + Math.random() * 3)).toFixed(1);
  const pressure = rawData?.main?.pressure ?? 1012;
  const description = rawData?.weather?.[0]?.description || "Partly sunny with favorable farming breeze";

  // Calculate Agricultural Advisories
  const rainProbToday = humidity > 70 ? 65 : humidity > 60 ? 35 : 15;
  const highWind = Number(windSpeed) > 12;

  let sprayStatus = "favorable";
  let sprayTitle = "Favorable for Pesticide & Fertilizer Spraying";
  let sprayRec = "Low wind speed and optimal humidity. Ideal conditions for foliar nutrient and fungicide spraying.";

  if (rainProbToday > 50) {
    sprayStatus = "unfavorable";
    sprayTitle = "Avoid Chemical Spraying Today";
    sprayRec = "High chance of rain expected today. Spraying chemicals now risks rain wash-off and wastage.";
  } else if (highWind) {
    sprayStatus = "caution";
    sprayTitle = "Spray with Caution (High Wind)";
    sprayRec = "Breezy conditions detected. Use drift-reduction nozzles to prevent chemical drift.";
  }

  let irrStatus = "normal";
  let irrTitle = "Standard Irrigation Recommended";
  let irrRec = "Soil moisture levels are moderate. Provide standard crop watering as scheduled.";

  if (rainProbToday > 60) {
    irrStatus = "skip";
    irrTitle = "Skip Scheduled Irrigation Today";
    irrRec = "Natural rainfall expected in the region. Pause artificial irrigation to prevent waterlogging and root rot.";
  } else if (temp > 34) {
    irrStatus = "heavy";
    irrTitle = "Increase Field Irrigation";
    irrRec = "High temperatures detected. Increase soil moisture in evening hours to reduce crop heat stress.";
  }

  const alertLevel = rainProbToday > 70 ? "high" : humidity > 75 ? "medium" : "low";
  const alertTitle = rainProbToday > 70 ? "Unseasonal Heavy Shower Risk" : humidity > 75 ? "Fungal Disease Warning (High Dew)" : "Optimal Monsoon Conditions";
  const alertMessage = rainProbToday > 70
    ? "Cover harvested crops in Mandi/yard with tarpaulin. Ensure drainage channels are clear."
    : humidity > 75
    ? "High morning dew detected. Inspect tomato and soybean crops for early blight or leaf mold."
    : "Weather conditions are stable and favorable for seasonal farm operations.";

  // 5-Day Forecast Generator
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const now = new Date();
  const forecast = [];

  for (let i = 0; i < 5; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const dayName = i === 0 ? "Today" : i === 1 ? "Tomorrow" : days[d.getDay()];
    const dateStr = d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
    
    // Vary temperatures slightly per day
    const maxT = Math.round(temp + (i % 2 === 0 ? 1 : -1));
    const minT = maxT - 7;
    const rProb = Math.max(10, Math.min(85, Math.round(rainProbToday + (i * 8 - 12))));
    const cond = rProb > 60 ? "Light Rain Showers" : rProb > 40 ? "Partly Cloudy" : "Sunny & Clear";

    forecast.push({
      day: dayName,
      date: dateStr,
      tempMax: maxT,
      tempMin: minT,
      rainProbability: rProb,
      condition: cond,
      windSpeed: (Number(windSpeed) + (i % 3) * 0.4).toFixed(1),
      humidity: Math.min(90, humidity + (i % 2 === 0 ? 4 : -3)),
      farmAdvice: rProb > 60 ? "Keep drainage clear" : "Good for weeding & harvesting"
    });
  }

  // 24-Hour Hourly Timeline
  const hourly = [];
  const hoursList = [6, 9, 12, 15, 18, 21];
  hoursList.forEach((hr) => {
    const timeLabel = hr === 12 ? "12:00 PM" : hr > 12 ? `${hr - 12}:00 PM` : `${hr}:00 AM`;
    const hrTemp = Math.round(temp + (hr >= 12 && hr <= 15 ? 3 : hr === 6 ? -4 : 0));
    const hrRain = hr >= 15 && hr <= 18 ? Math.min(80, rainProbToday + 15) : Math.max(10, rainProbToday - 10);
    hourly.push({
      time: timeLabel,
      temp: hrTemp,
      rainProbability: hrRain,
      condition: hrRain > 50 ? "Showers" : "Clear"
    });
  });

  return {
    city,
    district: city,
    current: {
      temp,
      feelsLike: temp + 1,
      humidity,
      windSpeed,
      pressure,
      uvIndex: temp > 30 ? "High (7/10)" : "Moderate (4/10)",
      dewPoint: `${Math.round(temp - ((100 - humidity) / 5))}°C`,
      aqi: "Good (42)",
      soilMoisture: `${Math.min(88, Math.max(40, humidity + 5))}% Optimal`,
      description,
      lastUpdated: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    },
    advisories: {
      spray: { status: sprayStatus, title: sprayTitle, recommendation: sprayRec },
      irrigation: { status: irrStatus, title: irrTitle, recommendation: irrRec },
      alert: { level: alertLevel, title: alertTitle, message: alertMessage }
    },
    forecast,
    hourly
  };
};

exports.getWeather = async (req, res) => {
  try {
    const city = req.query.city || "Shirdi";
    const apiKey = process.env.OPENWEATHER_API_KEY;

    let rawData = null;

    if (apiKey && apiKey !== "your_openweather_api_key_here") {
      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
        const response = await axios.get(url);
        rawData = response.data;
      } catch (e) {
        console.log("OpenWeather API notice, fallback data used:", e.message);
      }
    }

    const fullData = generateAgriWeatherDetails(city, rawData);
    res.json(fullData);
  } catch (err) {
    console.error("getWeather error:", err.message);
    const fallbackData = generateAgriWeatherDetails(req.query.city || "Shirdi");
    res.json(fallbackData);
  }
};