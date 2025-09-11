// craftmarket-js/api/auth.js - Authentication API (Complete JavaScript)

const express = require('express');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { User } = require('../database/models');

const router = express.Router();

// JWT configuration (JavaScript)
const JWT_SECRET = process.env.JWT_SECRET || 'craftmarket_secret_key_2024';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';

// Rate limiting middleware (JavaScript)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: {
    error: 'Too many authentication attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 registration attempts per hour
  message: {
    error: 'Too many registration attempts, please try again later.'
  }
});

// Generate JWT Token (JavaScript function)
const generateToken = (userId) => {
  return jwt.sign(
    { 
      userId, 
      type: 'access',
      iat: Math.floor(Date.now() / 1000)
    }, 
    JWT_SECRET, 
    { expiresIn: JWT_EXPIRE }
  );
};

// Generate refresh token (JavaScript function)
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { 
      userId, 
      type: 'refresh',
      iat: Math.floor(Date.now() / 1000)
    }, 
    JWT_SECRET, 
    { expiresIn: '30d' }
  );
};

// Middleware to verify token (JavaScript)
const authenticateToken = async (req, res, next) => {
  try {
    // Get token from header (JavaScript)
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : authHeader;
    
    if (!token) {
      return res.status(401).json({ 
        error: 'Access token required',
        code: 'TOKEN_MISSING'
      });
    }
    
    // Verify token (JavaScript)
    const decoded = jwt.verify(token, JWT_SECRET);
    
    if (decoded.type !== 'access') {
      return res.status(401).json({ 
        error: 'Invalid token type',
        code: 'INVALID_TOKEN_TYPE'
      });
    }
    
    // Find user (JavaScript database query)
    const user = await User.findById(decoded.userId)
      .select('-password -security.passwordResetToken -security.passwordResetExpires');
    
    if (!user) {
      return res.status(401).json({ 
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }
    
    if (!user.isActive) {
      return res.status(401).json({ 
        error: 'Account deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }
    
    if (user.isBanned) {
      return res.status(403).json({ 
        error: 'Account banned',
        code: 'ACCOUNT_BANNED',
        reason: user.banReason
      });
    }
    
    // Attach user to request (JavaScript)
    req.user = user;
    req.userId = user._id;
    next();
    
  } catch (error) {
    console.error('Token verification error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({ 
        error: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(403).json({ 
        error: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    res.status(500).json({ 
      error: 'Token verification failed',
      code: 'VERIFICATION_FAILED'
    });
  }
};

// Input validation helpers (JavaScript)
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // At least 6 characters, with at least one letter and one number
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;
  return passwordRegex.test(password);
};

const validateUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
  return usernameRegex.test(username);
};

// Register new user (JavaScript API endpoint)
router.post('/register', registerLimiter, async (req, res) => {
  try {
    const { 
      username, 
      email, 
      password, 
      firstName, 
      lastName, 
      craftSpecialties,
      location,
      bio 
    } = req.body;
    
    // Input validation (JavaScript)
    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({
        error: 'Missing required fields',
        code: 'MISSING_FIELDS',
        required: ['username', 'email', 'password', 'firstName', 'lastName']
      });
    }
    
    if (!validateEmail(email)) {
      return res.status(400).json({
        error: 'Invalid email format',
        code: 'INVALID_EMAIL'
      });
    }
    
    if (!validatePassword(password)) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters with letters and numbers',
        code: 'INVALID_PASSWORD'
      });
    }
    
    if (!validateUsername(username)) {
      return res.status(400).json({
        error: 'Username must be 3-30 characters, letters, numbers, and underscores only',
        code: 'INVALID_USERNAME'
      });
    }
    
    // Check if user exists (JavaScript database query)
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() }
      ]
    });
    
    if (existingUser) {
      const field = existingUser.email === email.toLowerCase() ? 'email' : 'username';
      return res.status(400).json({
        error: `User with this ${field} already exists`,
        code: 'USER_EXISTS',
        field
      });
    }
    
    // Create new user (JavaScript object)
    const userData = {
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      profile: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        craftSpecialties: craftSpecialties || [],
        bio: bio || '',
        location: location || {}
      }
    };
    
    const user = new User(userData);
    await user.save();
    
    // Update login stats (JavaScript)
    user.security.loginCount += 1;
    user.security.lastLogin = new Date();
    await user.save();
    
    // Generate tokens (JavaScript)
    const accessToken = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    
    // Response (JavaScript object)
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      profile: user.profile,
      stats: user.stats,
      preferences: user.preferences,
      verification: user.verification,
      createdAt: user.createdAt
    };
    
    res.status(201).json({
      message: 'User registered successfully',
      accessToken,
      refreshToken,
      user: userResponse,
      tokenExpiry: JWT_EXPIRE
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.code === 11000) {
      // Duplicate key error (JavaScript)
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        error: `${field} already exists`,
        code: 'DUPLICATE_FIELD',
        field
      });
    }
    
    if (error.name === 'ValidationError') {
      // Mongoose validation error (JavaScript)
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: validationErrors
      });
    }
    
    res.status(500).json({ 
      error: 'Server error during registration',
      code: 'REGISTRATION_FAILED'
    });
  }
});

// Login user (JavaScript API endpoint)
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;
    
    // Input validation (JavaScript)
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
        code: 'MISSING_CREDENTIALS'
      });
    }
    
    // Find user (JavaScript database query)
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return res.status(400).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    // Check account status (JavaScript)
    if (!user.isActive) {
      return res.status(400).json({
        error: 'Account is deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }
    
    if (user.isBanned) {
      return res.status(403).json({
        error: 'Account is banned',
        code: 'ACCOUNT_BANNED',
        reason: user.banReason
      });
    }
    
    // Check if account is locked (JavaScript)
    if (user.security.accountLocked && user.security.lockUntil > Date.now()) {
      const unlockTime = new Date(user.security.lockUntil).toISOString();
      return res.status(423).json({
        error: 'Account is temporarily locked',
        code: 'ACCOUNT_LOCKED',
        unlockTime
      });
    }
    
    // Check password (JavaScript method)
    const isValidPassword = await user.comparePassword(password);
    
    if (!isValidPassword) {
      // Increment failed login attempts (JavaScript)
      user.security.failedLoginAttempts += 1;
      
      // Lock account after 5 failed attempts (JavaScript)
      if (user.security.failedLoginAttempts >= 5) {
        user.security.accountLocked = true;
        user.security.lockUntil = Date.now() + 30 * 60 * 1000; // 30 minutes
      }
      
      await user.save();
      
      return res.status(400).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS',
        attemptsRemaining: Math.max(0, 5 - user.security.failedLoginAttempts)
      });
    }
    
    // Reset failed attempts on successful login (JavaScript)
    user.security.failedLoginAttempts = 0;
    user.security.accountLocked = false;
    user.security.lockUntil = undefined;
    user.security.loginCount += 1;
    user.security.lastLogin = new Date();
    await user.save();
    
    // Generate tokens (JavaScript)
    const accessTokenExpiry = rememberMe ? '30d' : JWT_EXPIRE;
    const accessToken = jwt.sign(
      { userId: user._id, type: 'access' },
      JWT_SECRET,
      { expiresIn: accessTokenExpiry }
    );
    const refreshToken = generateRefreshToken(user._id);
    
    // Response (JavaScript object)
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      profile: user.profile,
      stats: user.stats,
      preferences: user.preferences,
      verification: user.verification,
      lastLogin: user.security.lastLogin
    };
    
    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: userResponse,
      tokenExpiry: accessTokenExpiry
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      error: 'Server error during login',
      code: 'LOGIN_FAILED'
    });
  }
});

// Refresh access token (JavaScript API endpoint)
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({
        error: 'Refresh token required',
        code: 'REFRESH_TOKEN_MISSING'
      });
    }
    
    // Verify refresh token (JavaScript)
    const decoded = jwt.verify(refreshToken, JWT_SECRET);
    
    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        error: 'Invalid refresh token',
        code: 'INVALID_REFRESH_TOKEN'
      });
    }
    
    // Find user (JavaScript)
    const user = await User.findById(decoded.userId);
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'Invalid user',
        code: 'INVALID_USER'
      });
    }
    
    // Generate new access token (JavaScript)
    const newAccessToken = generateToken(user._id);
    
    res.json({
      accessToken: newAccessToken,
      tokenExpiry: JWT_EXPIRE
    });
    
  } catch (error) {
    console.error('Refresh token error:', error);
    
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(403).json({
        error: 'Invalid or expired refresh token',
        code: 'INVALID_REFRESH_TOKEN'
      });
    }
    
    res.status(500).json({
      error: 'Token refresh failed',
      code: 'REFRESH_FAILED'
    });
  }
});

// Get current user profile (JavaScript API endpoint)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    // User already available from middleware (JavaScript)
    const userResponse = {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      profile: req.user.profile,
      stats: req.user.stats,
      preferences: req.user.preferences,
      verification: req.user.verification,
      createdAt: req.user.createdAt,
      lastLogin: req.user.security.lastLogin
    };
    
    res.json({ user: userResponse });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      error: 'Server error',
      code: 'PROFILE_FETCH_FAILED'
    });
  }
});

// Update user profile (JavaScript API endpoint)
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const updates = req.body;
    const user = await User.findById(req.user._id);
    
    // Allowed update fields (JavaScript)
    const allowedProfileUpdates = [
      'firstName', 'lastName', 'bio', 'avatar', 'location', 
      'craftSpecialties', 'experienceLevel', 'socialLinks'
    ];
    
    const allowedPreferenceUpdates = [
      'notifications', 'privacy', 'trading'
    ];
    
    // Update profile fields (JavaScript object manipulation)
    if (updates.profile) {
      Object.keys(updates.profile).forEach(key => {
        if (allowedProfileUpdates.includes(key)) {
          if (key === 'location' && typeof updates.profile[key] === 'object') {
            user.profile.location = { ...user.profile.location, ...updates.profile[key] };
          } else {
            user.profile[key] = updates.profile[key];
          }
        }
      });
    }
    
    // Update preferences (JavaScript)
    if (updates.preferences) {
      Object.keys(updates.preferences).forEach(key => {
        if (allowedPreferenceUpdates.includes(key)) {
          if (typeof updates.preferences[key] === 'object') {
            user.preferences[key] = { ...user.preferences[key], ...updates.preferences[key] };
          } else {
            user.preferences[key] = updates.preferences[key];
          }
        }
      });
    }
    
    await user.save();
    
    // Response (JavaScript object)
    const userResponse = {
      id: user._id,
      username: user.username,
      email: user.email,
      profile: user.profile,
      stats: user.stats,
      preferences: user.preferences,
      verification: user.verification
    };
    
    res.json({
      message: 'Profile updated successfully',
      user: userResponse
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: validationErrors
      });
    }
    
    res.status(500).json({ 
      error: 'Server error updating profile',
      code: 'PROFILE_UPDATE_FAILED'
    });
  }
});

// Get user statistics (JavaScript API endpoint)
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { Trade, Material } = require('../database/models');
    
    // Calculate detailed stats (JavaScript aggregation)
    const [
      activeMaterials,
      completedTrades,
      pendingTrades,
      totalViews,
      totalFavorites
    ] = await Promise.all([
      Material.countDocuments({
        owner: req.user._id,
        'availability.status': 'available'
      }),
      Trade.countDocuments({
        $or: [
          { 'participants.owner.user': req.user._id },
          { 'participants.trader.user': req.user._id }
        ],
        status: 'completed'
      }),
      Trade.countDocuments({
        $or: [
          { 'participants.owner.user': req.user._id },
          { 'participants.trader.user': req.user._id }
        ],
        status: { $in: ['proposed', 'accepted', 'in-progress'] }
      }),
      Material.aggregate([
        { $match: { owner: req.user._id } },
        { $group: { _id: null, totalViews: { $sum: '$analytics.views' } } }
      ]),
      Material.aggregate([
        { $match: { owner: req.user._id } },
        { $group: { _id: null, totalFavorites: { $sum: { $size: '$analytics.favorites' } } } }
      ])
    ]);
    
    // Stats object (JavaScript)
    const stats = {
      materials: {
        active: activeMaterials,
        totalViews: totalViews[0]?.totalViews || 0,
        totalFavorites: totalFavorites[0]?.totalFavorites || 0
      },
      trades: {
        completed: completedTrades,
        pending: pendingTrades,
        total: req.user.stats.totalTrades,
        successRate: req.user.successRate
      },
      profile: {
        rating: req.user.stats.rating,
        ratingCount: req.user.stats.ratingCount,
        points: req.user.stats.points,
        joinDate: req.user.createdAt,
        lastActive: req.user.security.lastLogin,
        experienceLevel: req.user.profile.experienceLevel
      }
    };
    
    res.json({ stats });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ 
      error: 'Server error getting stats',
      code: 'STATS_FETCH_FAILED'
    });
  }
});

// Logout (JavaScript API endpoint)
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // In a production app, you'd add the token to a blacklist
    // For now, we'll just send a success response
    
    res.json({
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      error: 'Server error during logout',
      code: 'LOGOUT_FAILED'
    });
  }
});

// Export router and middleware (JavaScript)
module.exports = {
  router,
  authenticateToken,
  generateToken,
  generateRefreshToken
};