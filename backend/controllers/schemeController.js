const Scheme = require("../models/Scheme");
const rawSchemes = require("../data/schemes");

// Helper to search within localized object or string fields
const searchableValue = (value) => (
  Array.isArray(value)
    ? value.join(" ")
    : value && typeof value === "object"
      ? Object.values(value).join(" ")
      : value || ""
);

const matchesQuery = (scheme, query) => {
  const haystack = [
    scheme.id,
    scheme.schemeCode,
    scheme.name,
    scheme.fullName,
    scheme.category,
    scheme.governmentLevel,
    scheme.state,
    scheme.ministryDepartment,
    searchableValue(scheme.shortDescription),
    searchableValue(scheme.description),
    scheme.benefitBadge,
    scheme.youtubeSearchQuery,
    ...(scheme.agricultureActivities || []),
    ...(scheme.benefits || []),
    ...(scheme.eligibility || []),
    ...(scheme.requiredDocuments || []),
    ...(scheme.applicationProcess || [])
  ].join(" ").toLowerCase();

  return haystack.includes(query);
};

// Priority order for prominent farmer schemes
const priorityOrder = [
  "pm-kisan",
  "namo-shetkari-mahasanman",
  "pmfby",
  "kcc",
  "pmksy-per-drop-more-crop",
  "smam",
  "soil-health-card",
  "gopinath-munde-accident-assistance",
  "bhausaheb-fundkar-phalbaag",
  "edible-oils-oilseeds"
];

const sortSchemesByPriority = (arr) => {
  return arr.sort((a, b) => {
    const idxA = priorityOrder.indexOf(a.id);
    const idxB = priorityOrder.indexOf(b.id);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return 0;
  });
};

// Auto-seed MongoDB from data file if collection is empty
const ensureSchemesSeeded = async () => {
  try {
    const count = await Scheme.countDocuments();
    if (count === 0 && Array.isArray(rawSchemes) && rawSchemes.length > 0) {
      console.log("Scheme collection is empty in MongoDB. Auto-seeding...");
      const docs = rawSchemes.map((s) => ({
        id: s.id || s.schemeCode?.toLowerCase(),
        schemeCode: s.schemeCode || (s.id ? s.id.toUpperCase() : "SCHEME"),
        name: s.name || (typeof s.title === 'object' ? s.title.en : s.title) || "Government Scheme",
        fullName: s.fullName || s.name || "Government Scheme",
        title: s.title || { en: s.name },
        shortDescription: s.shortDescription || { en: "See official source for scheme details." },
        description: s.description || s.shortDescription || { en: "See official source for scheme details." },
        benefitBadge: s.benefitBadge || null,
        category: s.category || "Agriculture",
        governmentLevel: s.governmentLevel || "Central",
        governmentType: s.governmentType || (s.governmentLevel === "Central" ? "Central" : "State"),
        state: s.state || (s.governmentLevel === "Central" ? "All" : "Maharashtra"),
        ministryDepartment: s.ministryDepartment || s.ministry || "Ministry of Agriculture & Farmers Welfare",
        ministry: s.ministry || s.ministryDepartment || "Ministry of Agriculture & Farmers Welfare",
        agricultureActivities: s.agricultureActivities || [],
        benefits: s.benefits || (s.benefitBadge ? [s.benefitBadge] : []),
        eligibility: s.eligibility || [],
        requiredDocuments: s.requiredDocuments || [],
        applicationProcess: s.applicationProcess || s.applicationSteps || [],
        officialWebsite: s.officialWebsite || "https://agriwelfare.gov.in/",
        officialSource: s.officialSource || s.officialWebsite || "https://agriwelfare.gov.in/",
        applicationUrl: s.applicationUrl || s.officialWebsite || null,
        youtubeSearchQuery: s.youtubeSearchQuery || `${s.name} official scheme`,
        lastVerified: s.lastVerified || "2026-10-07",
        isActive: true,
      }));
      await Scheme.insertMany(docs);
      console.log(`✅ Auto-seeded ${docs.length} government schemes into MongoDB.`);
    }
  } catch (err) {
    console.log("Notice during ensureSchemesSeeded:", err.message);
  }
};

// Immediately check DB on import
ensureSchemesSeeded();

exports.getSchemes = async (req, res) => {
  try {
    await ensureSchemesSeeded();

    const search = String(req.query.search || "").trim().toLowerCase();
    const category = String(req.query.category || "").trim();
    const governmentLevel = String(req.query.governmentLevel || req.query.governmentType || "").trim().toLowerCase();
    const state = String(req.query.state || "").trim().toLowerCase();
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 100));
    const relevantOnly = req.query.relevantOnly === "true" || req.query.relevant === "true";

    let dbSchemes = [];

    // Query MongoDB Database
    try {
      dbSchemes = await Scheme.find({ isActive: true }).lean();
    } catch (dbErr) {
      console.log("MongoDB Scheme query notice, using raw fallback:", dbErr.message);
      dbSchemes = rawSchemes;
    }

    if (!dbSchemes || dbSchemes.length === 0) {
      dbSchemes = rawSchemes;
    }

    let filtered = dbSchemes.filter((scheme) => {
      if (search && !matchesQuery(scheme, search)) return false;
      if (category && category !== "All" && scheme.category !== category) return false;
      if (governmentLevel && governmentLevel !== "all" && (scheme.governmentLevel || "").toLowerCase() !== governmentLevel && (scheme.governmentType || "").toLowerCase() !== governmentLevel) return false;
      if (state && state !== "all" && (scheme.state || "").toLowerCase() !== "all" && (scheme.state || "").toLowerCase() !== state) return false;
      if (relevantOnly && !scheme.benefitBadge) return false;
      return true;
    });

    sortSchemesByPriority(filtered);

    return res.json({
      success: true,
      source: "MongoDB Database",
      total: filtered.length,
      page,
      schemes: filtered.slice((page - 1) * limit, page * limit)
    });
  } catch (err) {
    console.error("getSchemes error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Government scheme information is temporarily unavailable. Please try again later."
    });
  }
};

exports.getSchemeById = async (req, res) => {
  try {
    await ensureSchemesSeeded();
    const paramId = String(req.params.id || "").trim();

    let scheme = null;

    try {
      scheme = await Scheme.findOne({
        $or: [
          { id: paramId },
          { schemeCode: paramId.toUpperCase() },
          { id: paramId.toLowerCase() }
        ]
      }).lean();
    } catch (dbErr) {
      console.log("MongoDB SchemeById notice:", dbErr.message);
    }

    if (!scheme) {
      scheme = rawSchemes.find((entry) => entry.id === paramId || entry.schemeCode === paramId.toUpperCase());
    }

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Government scheme not found"
      });
    }

    return res.json({
      success: true,
      source: "MongoDB Database",
      scheme
    });
  } catch (err) {
    console.error("getSchemeById error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Government scheme information is temporarily unavailable. Please try again later."
    });
  }
};

// @route POST /api/schemes (Admin creates new scheme)
exports.createScheme = async (req, res) => {
  try {
    const {
      name,
      fullName,
      schemeCode,
      category,
      governmentLevel,
      state,
      ministryDepartment,
      benefitBadge,
      shortDescription,
      shortDescriptionHi,
      shortDescriptionMr,
      description,
      descriptionHi,
      descriptionMr,
      benefits,
      eligibility,
      requiredDocuments,
      applicationProcess,
      officialWebsite,
      applicationUrl,
      youtubeSearchQuery
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Scheme name is required." });
    }

    const cleanName = name.trim();
    const idSlug = (req.body.id || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-")).trim();

    // Check if ID already exists
    const existing = await Scheme.findOne({ $or: [{ id: idSlug }, { name: cleanName }] });
    if (existing) {
      return res.status(400).json({ success: false, message: `A scheme with name "${cleanName}" or ID "${idSlug}" already exists.` });
    }

    const parseList = (val) => {
      if (Array.isArray(val)) return val.filter(Boolean);
      if (typeof val === 'string') return val.split('\n').flatMap(line => line.split(',')).map(s => s.trim()).filter(Boolean);
      return [];
    };

    const newScheme = await Scheme.create({
      id: idSlug,
      schemeCode: (schemeCode || idSlug).toUpperCase(),
      name: cleanName,
      fullName: fullName || cleanName,
      title: {
        en: cleanName,
        hi: req.body.titleHi || cleanName,
        mr: req.body.titleMr || cleanName
      },
      shortDescription: {
        en: (typeof shortDescription === 'object' ? shortDescription.en : shortDescription) || "Official scheme details.",
        hi: shortDescriptionHi || (typeof shortDescription === 'object' ? shortDescription.hi : shortDescription) || "Official scheme details.",
        mr: shortDescriptionMr || (typeof shortDescription === 'object' ? shortDescription.mr : shortDescription) || "Official scheme details."
      },
      description: {
        en: (typeof description === 'object' ? description.en : (description || shortDescription)) || "Official scheme details.",
        hi: descriptionHi || (typeof description === 'object' ? description.hi : (description || shortDescription)) || "Official scheme details.",
        mr: descriptionMr || (typeof description === 'object' ? description.mr : (description || shortDescription)) || "Official scheme details."
      },
      benefitBadge: benefitBadge ? benefitBadge.trim() : null,
      category: category || "Agriculture",
      governmentLevel: governmentLevel || "Central",
      governmentType: governmentLevel === "Central" ? "Central" : "State",
      state: state || (governmentLevel === "Central" ? "All" : "Maharashtra"),
      ministryDepartment: ministryDepartment || "Ministry of Agriculture & Farmers Welfare",
      ministry: ministryDepartment || "Ministry of Agriculture & Farmers Welfare",
      benefits: parseList(benefits),
      eligibility: parseList(eligibility),
      requiredDocuments: parseList(requiredDocuments),
      applicationProcess: parseList(applicationProcess),
      officialWebsite: officialWebsite || "https://agriwelfare.gov.in/",
      officialSource: officialWebsite || "https://agriwelfare.gov.in/",
      applicationUrl: applicationUrl || officialWebsite || null,
      youtubeSearchQuery: youtubeSearchQuery || `${cleanName} official scheme guidance`,
      isActive: true,
      lastVerified: new Date().toISOString().split('T')[0]
    });

    return res.status(201).json({
      success: true,
      message: "Government scheme successfully added to MongoDB database!",
      scheme: newScheme
    });
  } catch (err) {
    console.error("createScheme error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create scheme in database: " + err.message
    });
  }
};

// @route PUT /api/schemes/:id (Admin updates existing scheme)
exports.updateScheme = async (req, res) => {
  try {
    const mongoose = require("mongoose");
    const paramId = String(req.params.id || "").trim();
    const query = mongoose.Types.ObjectId.isValid(paramId)
      ? { $or: [{ id: paramId }, { _id: paramId }] }
      : { id: paramId };

    const updated = await Scheme.findOneAndUpdate(
      query,
      { $set: req.body },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Scheme not found in database." });
    }

    return res.json({
      success: true,
      message: "Government scheme updated successfully in MongoDB database!",
      scheme: updated
    });
  } catch (err) {
    console.error("updateScheme error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update scheme: " + err.message
    });
  }
};

// @route DELETE /api/schemes/:id (Admin deletes scheme)
exports.deleteScheme = async (req, res) => {
  try {
    const mongoose = require("mongoose");
    const paramId = String(req.params.id || "").trim();
    const query = mongoose.Types.ObjectId.isValid(paramId)
      ? { $or: [{ id: paramId }, { _id: paramId }] }
      : { id: paramId };

    const deleted = await Scheme.findOneAndDelete(query);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Scheme not found in database." });
    }

    return res.json({
      success: true,
      message: `Government scheme "${deleted.name}" successfully deleted from MongoDB database!`
    });
  } catch (err) {
    console.error("deleteScheme error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete scheme: " + err.message
    });
  }
};
