const User = require('../models/User');
const Scheme = require('../models/Scheme');
const MandiPrice = require('../models/MandiPrice');

// GET /api/admin/dashboard - High level system statistics
exports.getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const farmerUsers = await User.countDocuments({ role: 'farmer' });
    const adminUsers = await User.countDocuments({ role: 'admin' });
    const totalSchemes = await Scheme.countDocuments();
    const centralSchemes = await Scheme.countDocuments({ governmentLevel: 'Central' });
    const stateSchemes = await Scheme.countDocuments({ governmentLevel: 'State' });
    const totalMandiPrices = await MandiPrice.countDocuments();

    res.json({
      success: true,
      metrics: {
        totalUsers,
        farmerUsers,
        adminUsers,
        totalSchemes,
        centralSchemes,
        stateSchemes,
        totalMandiPrices,
        systemStatus: 'Operational',
        database: 'MongoDB Live Feed'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/users - User management list
exports.getAdminUsers = async (req, res) => {
  try {
    const users = await User.find({}, 'name mobileNumber role preferredLanguage district state createdAt').lean();
    res.json({
      success: true,
      total: users.length,
      users
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/schemes - Admin schemes list
exports.getAdminSchemes = async (req, res) => {
  try {
    const schemes = await Scheme.find({}).lean();
    res.json({
      success: true,
      total: schemes.length,
      schemes
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/schemes - Admin creates scheme in MongoDB
exports.createAdminScheme = async (req, res) => {
  try {
    const schemeController = require('./schemeController');
    return schemeController.createScheme(req, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/schemes/:id - Admin updates scheme in MongoDB
exports.updateAdminScheme = async (req, res) => {
  try {
    const schemeController = require('./schemeController');
    return schemeController.updateScheme(req, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/admin/schemes/:id - Admin deletes scheme from MongoDB
exports.deleteAdminScheme = async (req, res) => {
  try {
    const schemeController = require('./schemeController');
    return schemeController.deleteScheme(req, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/mandi-prices - Admin views stored Mandi prices in MongoDB
exports.getAdminMandiPrices = async (req, res) => {
  try {
    const prices = await MandiPrice.find({}).sort({ updatedAt: -1 }).limit(200).lean();
    const count = await MandiPrice.countDocuments();
    res.json({
      success: true,
      total: count,
      prices
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/admin/mandi-upload - Admin imports daily Mandi prices JSON into MongoDB database
exports.uploadMandiPricesJSON = async (req, res) => {
  try {
    const rawData = req.body.mandiData || req.body;
    let items = Array.isArray(rawData) ? rawData : (rawData.data || rawData.records || rawData.prices || []);

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON. Please provide an array of daily mandi price objects."
      });
    }

    const operations = items.map((item) => {
      const state = (item.state || "Maharashtra").trim();
      const district = (item.district || "Latur").trim();
      const market = (item.market || item.mandi || "APMC Market").trim();
      const crop = (item.crop || item.commodity || "Soybean").trim();
      const commodity = crop;
      const variety = (item.variety || "Local").trim();
      const modal_price = Number(item.modal_price || item.modalPrice || item.price || 0);
      const min_price = item.min_price !== undefined ? item.min_price : Math.round(modal_price * 0.95);
      const max_price = item.max_price !== undefined ? item.max_price : Math.round(modal_price * 1.05);
      const arrival_date = item.arrival_date || item.arrivalDate || new Date().toISOString().split('T')[0];

      return {
        updateOne: {
          filter: { state, district, market, commodity, variety, arrival_date },
          update: {
            $set: {
              state,
              district,
              market,
              mandi: market,
              crop,
              commodity,
              variety,
              min_price,
              max_price,
              modal_price,
              unit: item.unit || "Quintal",
              arrival_quantity: item.arrival_quantity || item.arrivalQuantity || null,
              arrival_unit: item.arrival_unit || "Tonnes",
              category: item.category || "General Crop",
              arrival_date,
              source: item.source || "AGMARKNET / Admin JSON Upload",
              source_type: "Admin uploaded daily market data"
            }
          },
          upsert: true
        }
      };
    });

    const result = await MandiPrice.bulkWrite(operations);

    console.log(`[ADMIN MANDI UPLOAD] Processed ${items.length} records into MongoDB database.`);

    return res.json({
      success: true,
      message: `Successfully processed and stored ${items.length} daily mandi price records in MongoDB mandiprices collection!`,
      details: {
        totalRecords: items.length,
        upsertedCount: result.upsertedCount || 0,
        modifiedCount: result.modifiedCount || 0,
        matchedCount: result.matchedCount || 0
      }
    });
  } catch (err) {
    console.error("uploadMandiPricesJSON error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to store mandi prices in database: " + err.message
    });
  }
};
