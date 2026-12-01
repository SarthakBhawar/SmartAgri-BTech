const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT authentication
const requireAuth = async (req, res, next) => {
  try {
    let token = req.headers.authorization?.startsWith('Bearer')
      ? req.headers.authorization.split(' ')[1]
      : null;

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication token missing. Please log in.',
        error: 'Unauthorized'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mySuperSecretKey123');
    
    // Fetch fresh user from database (never trust client claims)
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User account not found.',
        error: 'Unauthorized'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token verification failed or expired.',
      error: err.message 
    });
  }
};

// Alias for backward compatibility
const protect = requireAuth;

// Middleware to enforce strict Admin role authorization
const requireAdmin = async (req, res, next) => {
  // First ensure user is authenticated
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required before accessing admin resources.',
      error: 'Unauthorized'
    });
  }

  // Re-verify role directly from database to prevent any token claim tampering
  const dbUser = await User.findById(req.user._id).select('role mobileNumber name');

  if (!dbUser || (dbUser.role !== 'admin' && dbUser.role !== 'Admin')) {
    const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    console.warn(`[SECURITY AUDIT] 🚨 DENIED ADMIN ACCESS ATTEMPT | User ID: ${req.user._id} | Mobile: ${req.user.mobileNumber} | Role: ${req.user.role} | IP: ${clientIp} | Path: ${req.originalUrl} | Time: ${new Date().toISOString()}`);

    return res.status(403).json({
      success: false,
      message: 'Access Denied: Admin privileges required.',
      error: 'Forbidden'
    });
  }

  req.user.role = 'admin';
  next();
};

// Alias for backward compatibility
const adminOnly = requireAdmin;

module.exports = { requireAuth, protect, requireAdmin, adminOnly };