const path = require("path");
const fs = require("fs");
const MandiPrice = require("../models/MandiPrice");

const categorizeCommodity = (name = "") => {
  const c = name.toLowerCase();
  if (["banana", "apple", "mango", "grapes", "pomegranate", "orange", "lemon", "papaya", "fruit"].some(f => c.includes(f))) return "Fruits";
  if (["tomato", "potato", "onion", "carrot", "cabbage", "cauliflower", "brinjal", "chilli", "garlic", "vegetable"].some(v => c.includes(v))) return "Vegetables";
  if (["wheat", "rice", "paddy", "maize", "barley", "bajra", "jowar"].some(g => c.includes(g))) return "Cereals";
  if (["soybean", "soyabean", "groundnut", "mustard", "sunflower", "sesamum"].some(o => c.includes(o))) return "Oilseeds";
  if (["cotton", "jute"].some(f => c.includes(f))) return "Commercial Crops";
  if (["arhar", "tur", "urad", "gram", "moong", "chana", "masur", "pulse"].some(p => c.includes(p))) return "Pulses";
  return "General Crop";
};

// Helper to read local JSON seed file directly
const readSeedJson = () => {
  try {
    const jsonPath = path.join(__dirname, "..", "data", "mandiPrices.json");
    if (fs.existsSync(jsonPath)) {
      const content = fs.readFileSync(jsonPath, "utf-8");
      return JSON.parse(content);
    }
  } catch (err) {
    console.error("Error reading mandiPrices.json:", err.message);
  }
  return { records: [] };
};

// Auto-seed database from JSON if MandiPrice collection is empty
const ensureDatabaseSeeded = async () => {
  try {
    const count = await MandiPrice.countDocuments();
    if (count === 0) {
      console.log("MandiPrice collection is empty. Auto-seeding from mandiPrices.json...");
      const seedData = readSeedJson();
      const records = seedData.records || [];
      if (records.length > 0) {
        const docs = records.map(r => {
          const modalP = Number(r.modal_price) || 0;
          const minP = r.min_price != null ? Number(r.min_price) : null;
          const maxP = r.max_price != null ? Number(r.max_price) : null;
          return {
            state: r.state || "Maharashtra",
            district: r.district || "Unknown",
            market: r.market || "Unknown APMC",
            mandi: r.market || "Unknown APMC",
            crop: r.commodity || "Crop",
            commodity: r.commodity || "Crop",
            variety: r.variety || "Local",
            min_price: minP,
            max_price: maxP,
            modal_price: modalP,
            price: `₹${modalP.toLocaleString('en-IN')}`,
            unit: r.unit || "Quintal",
            arrival_quantity: r.arrival_quantity != null ? Number(r.arrival_quantity) : null,
            arrival_unit: r.arrival_unit || null,
            category: categorizeCommodity(r.commodity || ""),
            arrival_date: r.arrival_date || "2026-10-07",
            source: seedData.source || "AGMARKNET / data.gov.in",
            source_type: seedData.source_type || "Government of India agricultural market data"
          };
        });
        await MandiPrice.insertMany(docs);
        console.log(`✅ Auto-seeded ${docs.length} records into MandiPrice database.`);
      }
    }
  } catch (err) {
    console.log("Notice during ensureDatabaseSeeded:", err.message);
  }
};

// Run seed check immediately in background
ensureDatabaseSeeded();

// Standardize record format for frontend consumers
const normalizeRecord = (r) => {
  const minP = r.min_price !== null && r.min_price !== undefined && r.min_price !== "N/A"
    ? Number(String(r.min_price).replace(/[^0-9.]/g, ''))
    : null;
  const maxP = r.max_price !== null && r.max_price !== undefined && r.max_price !== "N/A"
    ? Number(String(r.max_price).replace(/[^0-9.]/g, ''))
    : null;
  const modalP = Number(r.modal_price || r.modalPrice) || 0;
  const dateStr = r.arrival_date || r.date || "2026-10-07";

  return {
    commodity: r.commodity || r.crop || "N/A",
    variety: r.variety || "Local",
    state: r.state || "N/A",
    district: r.district || "N/A",
    market: r.market || r.mandi || "N/A",
    minPrice: minP,
    maxPrice: maxP,
    modalPrice: modalP,
    unit: r.unit || "Quintal",
    arrival_quantity: r.arrival_quantity ?? null,
    arrival_unit: r.arrival_unit ?? null,
    date: dateStr,
    source: r.source || "AGMARKNET / data.gov.in (JSON Stored in Database)",
    
    // UI compatibility aliases for React components
    crop: r.commodity || r.crop || "N/A",
    mandi: r.market || r.mandi || "N/A",
    price: `₹${modalP.toLocaleString('en-IN')}`,
    min_price: minP !== null && !isNaN(minP) ? `₹${minP.toLocaleString('en-IN')}` : "N/A",
    max_price: maxP !== null && !isNaN(maxP) ? `₹${maxP.toLocaleString('en-IN')}` : "N/A",
    modal_price: modalP,
    arrival_date: dateStr,
    category: r.category || categorizeCommodity(r.commodity || r.crop)
  };
};

exports.getMarketPrices = async (req, res) => {
  try {
    const {
      state,
      district,
      market,
      mandi,
      commodity,
      crop,
      search,
      category,
      fvOnly
    } = req.query;

    await ensureDatabaseSeeded();

    const queryFilter = {};

    if (state && state.trim() && state.trim().toLowerCase() !== "all") {
      queryFilter.state = new RegExp(`^${state.trim()}$`, "i");
    }

    if (district && district.trim() && district.trim().toLowerCase() !== "all") {
      // Loose or exact regex match for district (e.g. handle Ahilyanagar / Ahmednagar)
      const dist = district.trim();
      if (dist.toLowerCase() === "ahmednagar" || dist.toLowerCase() === "ahilyanagar") {
        queryFilter.district = new RegExp("^(Ahilyanagar|Ahmednagar)$", "i");
      } else {
        queryFilter.district = new RegExp(`^${dist}$`, "i");
      }
    }

    const targetMarket = market || mandi;
    if (targetMarket && targetMarket.trim() && targetMarket.trim().toLowerCase() !== "all") {
      queryFilter.market = new RegExp(`^${targetMarket.trim()}$`, "i");
    }

    const targetCommodity = commodity || crop;
    if (targetCommodity && targetCommodity.trim() && targetCommodity !== "All") {
      queryFilter.commodity = new RegExp(`^${targetCommodity.trim()}$`, "i");
    }

    if (category && category.trim() && category.trim().toLowerCase() !== "all") {
      queryFilter.category = new RegExp(`^${category.trim()}$`, "i");
    }

    let records = [];

    // Query MongoDB (newest updates first so admin uploads immediately appear at the top)
    try {
      records = await MandiPrice.find(queryFilter).sort({ updatedAt: -1, createdAt: -1 }).lean();
    } catch (dbErr) {
      console.log("MongoDB query error, falling back to local JSON:", dbErr.message);
    }

    // Fallback directly to JSON seed file if database returned empty or was offline
    if (!records || records.length === 0) {
      const seedData = readSeedJson();
      let fileRecords = seedData.records || [];

      if (state && state.trim() && state.trim().toLowerCase() !== "all") {
        fileRecords = fileRecords.filter(r => (r.state || "").toLowerCase() === state.trim().toLowerCase());
      }
      if (district && district.trim() && district.trim().toLowerCase() !== "all") {
        const d = district.trim().toLowerCase();
        fileRecords = fileRecords.filter(r => {
          const rd = (r.district || "").toLowerCase();
          if ((d === "ahmednagar" || d === "ahilyanagar") && (rd === "ahmednagar" || rd === "ahilyanagar")) return true;
          return rd === d;
        });
      }
      if (targetMarket && targetMarket.trim() && targetMarket.trim().toLowerCase() !== "all") {
        fileRecords = fileRecords.filter(r => (r.market || "").toLowerCase() === targetMarket.trim().toLowerCase());
      }
      if (targetCommodity && targetCommodity.trim() && targetCommodity !== "All") {
        fileRecords = fileRecords.filter(r => (r.commodity || "").toLowerCase() === targetCommodity.trim().toLowerCase());
      }

      records = fileRecords.map(r => ({
        ...r,
        crop: r.commodity,
        mandi: r.market,
        category: categorizeCommodity(r.commodity)
      }));
    }

    // Apply Client-side search & filters
    let filtered = records;

    if (fvOnly === "true" || fvOnly === true) {
      const keywords = ["fruit", "banana", "apple", "mango", "vegetable", "tomato", "potato", "onion", "carrot"];
      filtered = filtered.filter(p => keywords.some(w => (p.commodity || p.crop || "").toLowerCase().includes(w)));
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(item =>
        (item.commodity || item.crop || "").toLowerCase().includes(q) ||
        (item.market || item.mandi || "").toLowerCase().includes(q) ||
        (item.district || "").toLowerCase().includes(q) ||
        (item.state || "").toLowerCase().includes(q) ||
        (item.variety || "").toLowerCase().includes(q)
      );
    }

    const normalizedData = filtered.map(normalizeRecord);

    // Get available mandis in the matched set or for the selected district/state
    let availableMandis = [...new Set(records.map(r => r.market || r.mandi).filter(Boolean))];

    // If records are empty for this specific district/state, gather what's available
    if (availableMandis.length === 0 && state && state.trim()) {
      try {
        const stateRecords = await MandiPrice.find({ state: new RegExp(`^${state.trim()}$`, "i") }, "market mandi").lean();
        availableMandis = [...new Set(stateRecords.map(r => r.market || r.mandi).filter(Boolean))];
      } catch (err) {
        // ignore
      }
    }

    // Fetch list of available districts for helper feedback
    let availableDistricts = [];
    try {
      const distinctDistricts = await MandiPrice.distinct("district", state ? { state: new RegExp(`^${state.trim()}$`, "i") } : {});
      availableDistricts = distinctDistricts.filter(d => d && d !== "Unknown");
    } catch {
      availableDistricts = [];
    }

    return res.json({
      success: true,
      source: "Mandi Prices Database (Seeded from JSON)",
      selectedState: state || "All",
      selectedDistrict: district || "All",
      selectedMarket: targetMarket || "All",
      availableMandis,
      availableDistricts,
      count: normalizedData.length,
      data: normalizedData,
      message: normalizedData.length === 0 ? "No mandi price data found for the selected filters." : undefined
    });

  } catch (err) {
    console.error("getMarketPrices unexpected error:", err.message);
    res.status(500).json({
      success: false,
      source: "Mandi Prices Database",
      message: "Unable to retrieve mandi prices from database.",
      error: err.message,
      data: []
    });
  }
};