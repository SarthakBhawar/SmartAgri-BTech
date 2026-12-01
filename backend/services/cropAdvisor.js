const thresholds = require("../config/advisorThresholds");
const toFiniteNumber = (value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value))
  ? Number(value)
  : NaN;

const getRecommendations = ({ soilType, season, irrigationAvailability, weather = {}, location: profileLocation, state }) => {
  const hasInputs = Boolean(
    soilType || season || irrigationAvailability
  );
  if (!hasInputs) return [];

  return thresholds.crops.map((crop) => {
    const weights = thresholds.scoreWeights;
    let score = weights.base;
    const reasons = [];
    const seasonKey = String(season || "").split(/[ (]/)[0];
    const irrigation = String(irrigationAvailability || "").toLowerCase();

    if (crop.soilTypes.includes(soilType)) {
      score += weights.soilMatch;
      reasons.push({ code: "soilMatch", values: { soilType } });
    } else if (soilType) {
      score += weights.soilMismatch;
    }
    if (crop.seasons.includes(seasonKey)) {
      score += weights.seasonMatch;
      reasons.push({ code: "seasonMatch", values: { season: seasonKey } });
    } else if (seasonKey) {
      score += weights.seasonMismatch;
    }

    if (irrigation) {
      if (crop.irrigation === "low" && /no|rainfed|limited/.test(irrigation)) {
        score += weights.lowWaterCropWithLimitedIrrigation;
        reasons.push({ code: "lowerIrrigation" });
      } else if (crop.irrigation === "high" && /yes|available|good/.test(irrigation)) {
        score += weights.highWaterCropWithIrrigation;
        reasons.push({ code: "irrigationAvailable" });
      }
    }

    const temperature = toFiniteNumber(weather.temperatureC);
    if (Number.isFinite(temperature) && temperature >= thresholds.weather.highTemperatureC) {
      score += weights.highTemperature;
      reasons.push({ code: "highTemperature" });
    }
    const location = `${profileLocation || ""} ${state || ""}`.toLowerCase();
    if (location.includes("maharashtra")) {
      score += weights.maharashtraProfile;
      reasons.push({ code: "maharashtraProfile" });
    }

    if (!reasons.length) reasons.push({ code: "limitedInputs" });
    return {
      name: crop.name,
      score: Math.max(0, Math.min(100, Math.round(score))),
      icon: crop.icon,
      reasons
    };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
};

const getWeatherAdvisories = (weather = {}) => {
  const advisories = [];
  const rain = toFiniteNumber(weather.rainProbabilityPercent);
  const temperature = toFiniteNumber(weather.temperatureC);
  const wind = toFiniteNumber(weather.windMetersPerSecond);
  const rainfall = toFiniteNumber(weather.rainfallMm);

  if (Number.isFinite(rain) && rain >= thresholds.weather.rainProbabilityPercent) {
    advisories.push("rainForecast");
  }
  if (Number.isFinite(temperature) && temperature >= thresholds.weather.highTemperatureC) {
    advisories.push("highTemperature");
  }
  if (Number.isFinite(wind) && wind >= thresholds.weather.strongWindMetersPerSecond) {
    advisories.push("strongWind");
  }
  if (Number.isFinite(rainfall) && rainfall > 0) {
    advisories.push("rainfallReported");
  }
  return advisories;
};

const getIrrigationAdvice = ({ weather = {} }) => {
  const temperature = toFiniteNumber(weather.temperatureC);
  const rain = toFiniteNumber(weather.rainProbabilityPercent);
  const available = Boolean(weather.dataAvailable);

  if (!available) {
    return { status: "unavailable", reasonCode: "weatherUnavailable" };
  }
  if (Number.isFinite(rain) && rain >= thresholds.irrigation.lowRainProbabilityPercent) {
    return { status: "not-required", reasonCode: "rainForecast" };
  }
  if (toFiniteNumber(weather.rainfallMm) > 0) {
    return { status: "not-required", reasonCode: "rainfallReported" };
  }
  if (Number.isFinite(temperature) && temperature >= thresholds.irrigation.urgentTemperatureC) {
    return { status: "urgent", reasonCode: "urgentHeat" };
  }
  if (Number.isFinite(temperature) && temperature >= thresholds.irrigation.highTemperatureC && Number.isFinite(rain)) {
    return { status: "recommended", reasonCode: "hotLowRain" };
  }
  return { status: "monitor", reasonCode: "monitor" };
};

const getStageGuidance = (crop, stage) => ({
  stages: thresholds.cropCalendars[crop] || ["Sowing", ...thresholds.growthStages],
  current: stage || "",
  guidance: {
    activities: "activities",
    water: "water",
    pest: "pest",
    disease: "disease",
    management: "management",
    avoid: "avoid"
  }
});

module.exports = { getRecommendations, getWeatherAdvisories, getIrrigationAdvice, getStageGuidance };
