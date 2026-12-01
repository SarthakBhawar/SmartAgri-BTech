const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'mySuperSecretKey123', { expiresIn: '7d' });
};

// Auto-create default admin account in MongoDB if not exists
const ensureAdminUser = async () => {
  try {
    const adminMobile = '9999999999';
    let admin = await User.findOne({ mobileNumber: adminMobile });
    if (!admin) {
      console.log('[SEED] Creating default Admin user in MongoDB (Mobile: 9999999999)...');
      admin = await User.create({
        mobileNumber: adminMobile,
        password: 'admin123',
        name: 'System Administrator',
        role: 'admin',
        preferredLanguage: 'en',
      });
      console.log('[SEED] ✅ Default Admin user created successfully.');
    }
  } catch (err) {
    console.log('Notice during ensureAdminUser:', err.message);
  }
};

ensureAdminUser();

// @route POST /api/auth/register
// Public farmer registration ONLY
const registerUser = async (req, res) => {
  try {
    const { mobileNumber, password, name, preferredLanguage } = req.body;

    if (!mobileNumber || !password) {
      return res.status(400).json({ success: false, message: 'Mobile number and password are required' });
    }

    const userExists = await User.findOne({ mobileNumber });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already registered with this mobile number' });
    }

    // STRICT SECURITY: Public signups MUST ALWAYS have role = 'farmer'
    // Mass assignment prevention: ignore any client-supplied role or isAdmin field
    const user = await User.create({
      mobileNumber,
      password,
      name: name ? name.trim() : 'Farmer User',
      role: 'farmer', // Force role to farmer
      preferredLanguage: preferredLanguage || 'en',
    });

    console.log(`[AUTH] New Farmer Registered | ID: ${user._id} | Mobile: ${user.mobileNumber} | Role: farmer`);

    res.status(201).json({
      success: true,
      _id: user._id,
      mobileNumber: user.mobileNumber,
      name: user.name,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/auth/login
// Standard login for farmers
const loginUser = async (req, res) => {
  try {
    const { mobileNumber, password } = req.body;

    if (!mobileNumber || !password) {
      return res.status(400).json({ success: false, message: 'Mobile number and password are required.' });
    }

    const user = await User.findOne({ mobileNumber });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid mobile number or password' });
    }

    console.log(`[AUTH] Farmer Logged In | ID: ${user._id} | Mobile: ${user.mobileNumber} | Role: ${user.role}`);

    res.json({
      success: true,
      _id: user._id,
      mobileNumber: user.mobileNumber,
      name: user.name,
      role: user.role,
      preferredLanguage: user.preferredLanguage,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/auth/admin-login
// Dedicated admin login endpoint
const adminLogin = async (req, res) => {
  try {
    await ensureAdminUser();
    const { mobileNumber, password } = req.body;
    const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    if (!mobileNumber || !password) {
      return res.status(400).json({ success: false, message: 'Mobile number and password are required.' });
    }

    const user = await User.findOne({ mobileNumber });

    if (!user || !(await user.matchPassword(password))) {
      console.warn(`[SECURITY AUDIT] 🚨 FAILED ADMIN LOGIN ATTEMPT | Mobile: ${mobileNumber} | IP: ${clientIp} | Time: ${new Date().toISOString()}`);
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    // Verify role is strictly 'admin'
    if (user.role !== 'admin' && user.role !== 'Admin') {
      console.warn(`[SECURITY AUDIT] 🚨 DENIED ADMIN LOGIN (Non-admin User) | ID: ${user._id} | Mobile: ${user.mobileNumber} | Role: ${user.role} | IP: ${clientIp} | Time: ${new Date().toISOString()}`);
      return res.status(403).json({ success: false, message: 'Access denied. Account is not an administrator.' });
    }

    console.log(`[SECURITY AUDIT] ✅ SUCCESSFUL ADMIN LOGIN | ID: ${user._id} | Mobile: ${user.mobileNumber} | IP: ${clientIp} | Time: ${new Date().toISOString()}`);

    res.json({
      success: true,
      _id: user._id,
      mobileNumber: user.mobileNumber,
      name: user.name,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/auth/me
// Authoritative User Profile Endpoint from Database
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }
    return res.json({
      success: true,
      _id: user._id,
      mobileNumber: user.mobileNumber,
      name: user.name,
      role: user.role,
      state: user.state,
      district: user.district,
      preferredLanguage: user.preferredLanguage,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/auth/profile
// Farmer profile updates (STRICT FIELD SANITIZATION)
const updateFarmerProfile = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'Profile data must be a JSON object.' });
    }

    // STRICT ALLOWLIST: NEVER ALLOW 'role', 'isAdmin', or authorization fields to be updated
    const allowedFields = [
      'location', 'district', 'state', 'landSize', 'landUnit', 'selectedCrop',
      'cropVariety', 'growthStage', 'season', 'soilType', 'irrigationAvailability',
      'previousCrop', 'name', 'preferredLanguage'
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (updates.landSize !== undefined &&
        (updates.landSize === '' || !Number.isFinite(Number(updates.landSize)) || Number(updates.landSize) < 0)) {
      return res.status(400).json({ success: false, message: 'Farm size must be a non-negative number.' });
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, {
      new: true,
      runValidators: true,
      select: '-password',
    });

    if (!user) return res.status(404).json({ success: false, message: 'Farmer profile not found.' });
    return res.json({ success: true, profile: user });
  } catch (err) {
    console.error('updateFarmerProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to save farmer profile.' });
  }
};

module.exports = { registerUser, loginUser, adminLogin, getMe, updateFarmerProfile };