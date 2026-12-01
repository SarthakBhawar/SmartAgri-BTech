const advisor = require("../services/cropAdvisor");
const CropAdvice = require("../models/CropAdvice");

exports.getRecommendation = async (req, res) => {
  try {
    const profile = req.body || {};
    const weather = profile.weather && typeof profile.weather === "object" && !Array.isArray(profile.weather) ? profile.weather : {};
    const advice = {
      success: true,
      method: "transparent-rule-based",
      recommendations: advisor.getRecommendations({ ...profile, weather }),
      weatherAdvisories: advisor.getWeatherAdvisories(weather),
      irrigation: advisor.getIrrigationAdvice({ weather }),
      growthCalendar: advisor.getStageGuidance(profile.selectedCrop, profile.growthStage),
      disclaimer: "Suitability scores are rule-based guidance, not probabilities or guaranteed predictions. Confirm decisions with local agricultural experts."
    };
    const input = {
      soilType: profile.soilType || "",
      season: profile.season || "",
      irrigationAvailability: profile.irrigationAvailability || "",
      selectedCrop: profile.selectedCrop || "",
      growthStage: profile.growthStage || "",
      location: profile.location || "",
      state: profile.state || "",
      weather
    };
    const savedAdvice = await CropAdvice.findOneAndUpdate(
      { farmer: req.user._id },
      { $set: { input, advice } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.json({ ...advice, historyId: savedAdvice._id, generatedAt: savedAdvice.updatedAt });
  } catch (err) {
    console.error("getRecommendation error:", err.message);
    res.status(500).json({ success: false, message: "Unable to generate crop advice." });
  }
};

exports.getLatestRecommendation = async (req, res) => {
  try {
    const history = await CropAdvice.findOne({ farmer: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({
      success: true,
      history: history ? {
        input: history.input,
        advice: history.advice,
        generatedAt: history.updatedAt || history.createdAt,
      } : null,
    });
  } catch (err) {
    console.error("getLatestRecommendation error:", err.message);
    return res.status(500).json({ success: false, message: "Unable to load saved crop advice." });
  }
};
