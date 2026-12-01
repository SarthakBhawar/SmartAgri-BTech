module.exports = {
  weather: {
    highTemperatureC: 35,
    strongWindMetersPerSecond: 8,
    rainProbabilityPercent: 60
  },
  irrigation: {
    urgentTemperatureC: 38,
    highTemperatureC: 34,
    lowRainProbabilityPercent: 30
  },
  scoreWeights: {
    base: 50,
    soilMatch: 20,
    soilMismatch: -10,
    seasonMatch: 15,
    seasonMismatch: -15,
    phMatch: 10,
    phMismatch: -10,
    lowWaterCropWithLimitedIrrigation: 8,
    highWaterCropWithIrrigation: 8,
    highTemperature: -5,
    maharashtraProfile: 2
  },
  crops: [
    { name: "Soybean", soilTypes: ["Black Soil", "Red / Loamy Soil"], seasons: ["Kharif"], irrigation: "moderate", icon: "🫘" },
    { name: "Cotton", soilTypes: ["Black Soil"], seasons: ["Kharif"], irrigation: "moderate", icon: "🌱" },
    { name: "Maize", soilTypes: ["Alluvial Soil", "Red / Loamy Soil"], seasons: ["Kharif", "Rabi"], irrigation: "high", icon: "🌽" },
    { name: "Pigeonpea", soilTypes: ["Black Soil", "Red / Loamy Soil"], seasons: ["Kharif"], irrigation: "low", icon: "🫘" },
    { name: "Chickpea", soilTypes: ["Black Soil", "Alluvial Soil"], seasons: ["Rabi"], irrigation: "low", icon: "🌾" },
    { name: "Wheat", soilTypes: ["Alluvial Soil", "Black Soil"], seasons: ["Rabi"], irrigation: "moderate", icon: "🌾" },
    { name: "Sorghum (Jowar)", soilTypes: ["Black Soil", "Red / Loamy Soil"], seasons: ["Kharif", "Rabi"], irrigation: "low", icon: "🌾" }
  ],
  growthStages: ["Seedling", "Vegetative", "Flowering", "Fruiting/Pod Formation", "Maturity", "Harvest"],
  cropCalendars: {
    Soybean: ["Sowing", "Seedling", "Vegetative", "Flowering", "Pod Formation", "Maturity", "Harvest"],
    Cotton: ["Sowing", "Seedling", "Vegetative", "Flowering", "Fruiting", "Boll Development", "Maturity", "Harvest"],
    Maize: ["Sowing", "Seedling", "Vegetative", "Tasseling / Silking", "Grain Filling", "Maturity", "Harvest"],
    Pigeonpea: ["Sowing", "Seedling", "Vegetative", "Flowering", "Pod Formation", "Maturity", "Harvest"],
    Chickpea: ["Sowing", "Seedling", "Vegetative", "Flowering", "Pod Formation", "Maturity", "Harvest"],
    Wheat: ["Sowing", "Germination", "Tillering", "Stem Elongation", "Flowering", "Grain Filling", "Maturity", "Harvest"],
    "Sorghum (Jowar)": ["Sowing", "Seedling", "Vegetative", "Flowering", "Grain Filling", "Maturity", "Harvest"]
  }
};
