// Memory store for IP login attempts
const attemptsMap = new Map();

// Clean up expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of attemptsMap.entries()) {
    if (now > record.resetTime) {
      attemptsMap.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Rate limiter middleware for Admin Login
 * Limits requests to max 5 attempts per 15-minute window per IP.
 */
const adminLoginLimiter = (req, res, next) => {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const key = `admin_login_${ip}`;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 5;

  let record = attemptsMap.get(key);

  if (!record || now > record.resetTime) {
    record = { count: 1, resetTime: now + windowMs };
    attemptsMap.set(key, record);
    return next();
  }

  record.count += 1;

  if (record.count > maxAttempts) {
    const minutesLeft = Math.ceil((record.resetTime - now) / 60000);
    console.warn(`[SECURITY AUDIT] 🚨 RATE LIMIT EXCEEDED | Admin login blocked for IP: ${ip} | Lockout: ${minutesLeft} mins`);
    
    return res.status(429).json({
      success: false,
      message: `Too many failed login attempts. Account temporarily locked for security. Please try again in ${minutesLeft} minute(s).`,
      error: 'Too Many Requests'
    });
  }

  next();
};

// General rate limiter pass-through
const rateLimit = (req, res, next) => next();

module.exports = { adminLoginLimiter, rateLimit };
