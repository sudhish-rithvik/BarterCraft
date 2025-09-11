// craftmarket-js/database/models.js - All Database Models (Complete JavaScript)

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// User Model (JavaScript/MongoDB Schema)
const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [30, 'Username cannot exceed 30 characters'],
    match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  profile: {
    firstName: { 
      type: String, 
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: { 
      type: String, 
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    bio: { 
      type: String, 
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: ''
    },
    avatar: { 
      type: String, 
      default: '',
      validate: {
        validator: function(v) {
          return !v || /^https?:\/\/.+/.test(v);
        },
        message: 'Avatar must be a valid URL'
      }
    },
    location: {
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true, default: 'USA' },
      zipCode: { type: String, trim: true },
      coordinates: {
        lat: { type: Number, min: -90, max: 90 },
        lng: { type: Number, min: -180, max: 180 }
      }
    },
    craftSpecialties: {
      type: [String],
      default: [],
      validate: {
        validator: function(v) {
          return v.length <= 10;
        },
        message: 'Cannot have more than 10 craft specialties'
      }
    },
    experienceLevel: {
      type: String,
      enum: {
        values: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
        message: 'Experience level must be Beginner, Intermediate, Advanced, or Expert'
      },
      default: 'Beginner'
    },
    socialLinks: {
      website: String,
      instagram: String,
      etsy: String,
      facebook: String
    }
  },
  stats: {
    rating: { 
      type: Number, 
      default: 0, 
      min: [0, 'Rating cannot be negative'], 
      max: [5, 'Rating cannot exceed 5'] 
    },
    ratingCount: { type: Number, default: 0, min: 0 },
    totalTrades: { type: Number, default: 0, min: 0 },
    completedTrades: { type: Number, default: 0, min: 0 },
    cancelledTrades: { type: Number, default: 0, min: 0 },
    points: { 
      type: Number, 
      default: 100, 
      min: [0, 'Points cannot be negative'] 
    },
    joinDate: { type: Date, default: Date.now },
    totalViews: { type: Number, default: 0, min: 0 },
    totalFavorites: { type: Number, default: 0, min: 0 }
  },
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      trades: { type: Boolean, default: true },
      messages: { type: Boolean, default: true },
      marketing: { type: Boolean, default: false }
    },
    privacy: {
      showEmail: { type: Boolean, default: false },
      showLocation: { type: Boolean, default: true },
      showRealName: { type: Boolean, default: true },
      allowMessages: { type: Boolean, default: true }
    },
    trading: {
      autoAcceptTrades: { type: Boolean, default: false },
      tradingRadius: { type: Number, default: 50, min: 1, max: 500 }, // miles
      preferredCategories: [String]
    }
  },
  verification: {
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    identityVerified: { type: Boolean, default: false },
    businessVerified: { type: Boolean, default: false }
  },
  security: {
    lastLogin: { type: Date, default: Date.now },
    loginCount: { type: Number, default: 0 },
    failedLoginAttempts: { type: Number, default: 0 },
    accountLocked: { type: Boolean, default: false },
    lockUntil: Date,
    passwordResetToken: String,
    passwordResetExpires: Date
  },
  isActive: { type: Boolean, default: true },
  isAdmin: { type: Boolean, default: false },
  isBanned: { type: Boolean, default: false },
  banReason: String
}, {
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.security.passwordResetToken;
      delete ret.security.passwordResetExpires;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Indexes for performance (JavaScript)
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ 'profile.location.city': 1, 'profile.location.state': 1 });
UserSchema.index({ 'profile.craftSpecialties': 1 });
UserSchema.index({ 'stats.rating': -1 });
UserSchema.index({ createdAt: -1 });

// Password hashing middleware (JavaScript)
UserSchema.pre('save', async function(next) {
  // Only hash password if it's been modified
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with bcrypt (JavaScript)
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Password comparison method (JavaScript)
UserSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw error;
  }
};

// Update rating method (JavaScript)
UserSchema.methods.updateRating = function(newRating) {
  const totalRating = (this.stats.rating * this.stats.ratingCount) + newRating;
  this.stats.ratingCount += 1;
  this.stats.rating = totalRating / this.stats.ratingCount;
  this.stats.rating = Math.round(this.stats.rating * 10) / 10; // Round to 1 decimal
};

// Virtual for full name (JavaScript getter)
UserSchema.virtual('fullName').get(function() {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Virtual for trade success rate (JavaScript)
UserSchema.virtual('successRate').get(function() {
  if (this.stats.totalTrades === 0) return 0;
  return Math.round((this.stats.completedTrades / this.stats.totalTrades) * 100);
});

// Material Model (JavaScript/MongoDB Schema)
const MaterialSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Material title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Material description is required'],
    trim: true,
    minlength: [10, 'Description must be at least 10 characters'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: [
        'Fabric & Textiles', 'Wood & Lumber', 'Metal & Wire', 'Beads & Jewelry',
        'Paint & Pigments', 'Paper & Cardboard', 'Leather & Hide', 'Clay & Ceramics',
        'Glass & Crystal', 'Tools & Equipment', 'Electronics', 'Natural Materials'
      ],
      message: 'Invalid category selected'
    }
  },
  subcategory: { 
    type: String, 
    trim: true,
    maxlength: [50, 'Subcategory cannot exceed 50 characters']
  },
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: {
      values: ['New', 'Like New', 'Good', 'Fair', 'Poor'],
      message: 'Condition must be New, Like New, Good, Fair, or Poor'
    }
  },
  quantity: {
    amount: { 
      type: Number, 
      required: [true, 'Quantity amount is required'],
      min: [0.1, 'Quantity must be at least 0.1']
    },
    unit: { 
      type: String, 
      required: [true, 'Quantity unit is required'],
      trim: true,
      maxlength: [20, 'Unit cannot exceed 20 characters']
    }
  },
  dimensions: {
    length: { type: Number, min: 0 },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
    weight: { type: Number, min: 0 },
    unit: { 
      type: String, 
      enum: ['inches', 'feet', 'cm', 'mm', 'lbs', 'kg', 'oz', 'g'],
      default: 'inches'
    }
  },
  images: [{
    url: { 
      type: String, 
      required: true,
      validate: {
        validator: function(v) {
          return /^https?:\/\/.+/.test(v);
        },
        message: 'Image URL must be valid'
      }
    },
    alt: { type: String, default: '' },
    isPrimary: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now }
  }],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Material owner is required']
  },
  location: {
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    country: { type: String, trim: true, default: 'USA' },
    zipCode: { type: String, trim: true },
    coordinates: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 }
    }
  },
  pricing: {
    type: {
      type: String,
      enum: {
        values: ['free', 'trade', 'sell', 'both'],
        message: 'Pricing type must be free, trade, sell, or both'
      },
      default: 'trade'
    },
    sellPrice: { 
      type: Number, 
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: function(v) {
          return this.pricing.type !== 'sell' && this.pricing.type !== 'both' || v > 0;
        },
        message: 'Price is required for sell/both types'
      }
    },
    currency: { type: String, default: 'USD', enum: ['USD', 'EUR', 'GBP', 'CAD'] },
    tradeValue: { type: Number, min: 0, default: 0 },
    acceptedTrades: [String],
    negotiable: { type: Boolean, default: true }
  },
  availability: {
    status: {
      type: String,
      enum: {
        values: ['available', 'pending', 'traded', 'sold', 'withdrawn'],
        message: 'Status must be available, pending, traded, sold, or withdrawn'
      },
      default: 'available'
    },
    datePosted: { type: Date, default: Date.now },
    expiresAt: { 
      type: Date,
      default: function() {
        return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
      }
    },
    lastBumped: { type: Date, default: Date.now }
  },
  tags: {
    type: [String],
    validate: {
      validator: function(v) {
        return v.length <= 10;
      },
      message: 'Cannot have more than 10 tags'
    }
  },
  analytics: {
    views: { type: Number, default: 0, min: 0 },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    inquiries: { type: Number, default: 0, min: 0 },
    shares: { type: Number, default: 0, min: 0 }
  },
  features: {
    isFeatured: { type: Boolean, default: false },
    isPromoted: { type: Boolean, default: false },
    promotionExpires: Date,
    qualityScore: { type: Number, default: 0, min: 0, max: 100 }
  },
  isActive: { type: Boolean, default: true },
  moderationStatus: {
    type: String,
    enum: ['approved', 'pending', 'rejected', 'flagged'],
    default: 'approved'
  },
  moderationNotes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for search performance (JavaScript)
MaterialSchema.index({ 
  title: 'text', 
  description: 'text', 
  tags: 'text',
  category: 1,
  subcategory: 1
});
MaterialSchema.index({ category: 1, 'availability.status': 1 });
MaterialSchema.index({ owner: 1, createdAt: -1 });
MaterialSchema.index({ 'location.city': 1, 'location.state': 1 });
MaterialSchema.index({ 'pricing.type': 1, 'pricing.sellPrice': 1 });
MaterialSchema.index({ 'availability.expiresAt': 1 });
MaterialSchema.index({ 'features.isFeatured': 1, 'features.isPromoted': 1 });

// Virtual for favorite count (JavaScript)
MaterialSchema.virtual('favoriteCount').get(function() {
  return this.analytics.favorites.length;
});

// Virtual for is expired (JavaScript)
MaterialSchema.virtual('isExpired').get(function() {
  return this.availability.expiresAt && this.availability.expiresAt < new Date();
});

// Trade Model (JavaScript/MongoDB Schema)
const TradeSchema = new mongoose.Schema({
  tradeId: {
    type: String,
    unique: true,
    required: true,
    uppercase: true
  },
  material: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Material',
    required: [true, 'Material is required for trade']
  },
  participants: {
    owner: {
      user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
      },
      items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
      cashAmount: { type: Number, default: 0, min: 0 },
      points: { type: Number, default: 0, min: 0 }
    },
    trader: {
      user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
      },
      items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
      cashAmount: { type: Number, default: 0, min: 0 },
      points: { type: Number, default: 0, min: 0 }
    }
  },
  status: {
    type: String,
    enum: {
      values: [
        'proposed', 'counter-offer', 'accepted', 'in-progress',
        'completed', 'cancelled', 'expired', 'disputed'
      ],
      message: 'Invalid trade status'
    },
    default: 'proposed'
  },
  terms: {
    description: { type: String, maxlength: 1000 },
    conditions: [String],
    deliveryMethod: {
      type: String,
      enum: {
        values: ['pickup', 'shipping', 'meetup', 'mail'],
        message: 'Invalid delivery method'
      },
      default: 'pickup'
    },
    timeline: {
      proposedDate: Date,
      acceptedDate: Date,
      completionDate: Date,
      expiryDate: {
        type: Date,
        default: function() {
          return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
        }
      }
    },
    shippingDetails: {
      cost: { type: Number, min: 0 },
      paidBy: { 
        type: String, 
        enum: ['owner', 'trader', 'split'], 
        default: 'trader' 
      },
      trackingNumbers: {
        ownerToTrader: String,
        traderToOwner: String
      }
    }
  },
  communication: {
    lastMessage: Date,
    messageCount: { type: Number, default: 0, min: 0 },
    unreadCount: {
      owner: { type: Number, default: 0, min: 0 },
      trader: { type: Number, default: 0, min: 0 }
    }
  },
  ratings: {
    ownerRating: {
      score: { 
        type: Number, 
        min: [1, 'Rating must be between 1 and 5'], 
        max: [5, 'Rating must be between 1 and 5'] 
      },
      review: { type: String, maxlength: 500 },
      date: Date
    },
    traderRating: {
      score: { 
        type: Number, 
        min: [1, 'Rating must be between 1 and 5'], 
        max: [5, 'Rating must be between 1 and 5'] 
      },
      review: { type: String, maxlength: 500 },
      date: Date
    }
  },
  mlData: {
    compatibilityScore: { type: Number, min: 0, max: 1 },
    confidence: { type: Number, min: 0, max: 1 },
    factors: [String],
    recommendationReason: String
  },
  disputes: [{
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: { 
      type: String, 
      enum: ['not_as_described', 'damaged', 'not_received', 'communication', 'other'],
      required: true 
    },
    description: { type: String, required: true, maxlength: 1000 },
    reportedAt: { type: Date, default: Date.now },
    status: { 
      type: String, 
      enum: ['open', 'investigating', 'resolved', 'closed'], 
      default: 'open' 
    },
    resolution: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for trade queries (JavaScript)
TradeSchema.index({ tradeId: 1 });
TradeSchema.index({ 'participants.owner.user': 1, status: 1 });
TradeSchema.index({ 'participants.trader.user': 1, status: 1 });
TradeSchema.index({ status: 1, createdAt: -1 });
TradeSchema.index({ 'terms.timeline.expiryDate': 1 });

// Auto-generate trade ID (JavaScript)
TradeSchema.pre('save', function(next) {
  if (!this.tradeId) {
    this.tradeId = 'TRD-' + Date.now().toString(36).toUpperCase() + 
                   Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

// Virtual for is expired (JavaScript)
TradeSchema.virtual('isExpired').get(function() {
  return this.terms.timeline.expiryDate && this.terms.timeline.expiryDate < new Date();
});

// Message Model for real-time communication (JavaScript)
const MessageSchema = new mongoose.Schema({
  tradeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trade',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    text: { type: String, required: true, maxlength: 1000 },
    type: {
      type: String,
      enum: ['text', 'image', 'file', 'trade-update', 'system'],
      default: 'text'
    },
    attachments: [{
      url: String,
      filename: String,
      filesize: Number,
      mimetype: String
    }]
  },
  status: {
    sent: { type: Date, default: Date.now },
    delivered: Date,
    read: Date,
    isRead: { type: Boolean, default: false }
  },
  metadata: {
    edited: { type: Boolean, default: false },
    editedAt: Date,
    deleted: { type: Boolean, default: false },
    deletedAt: Date
  }
}, {
  timestamps: true
});

// Message indexes (JavaScript)
MessageSchema.index({ tradeId: 1, createdAt: -1 });
MessageSchema.index({ sender: 1, receiver: 1 });

// Create models (JavaScript)
const User = mongoose.model('User', UserSchema);
const Material = mongoose.model('Material', MaterialSchema);
const Trade = mongoose.model('Trade', TradeSchema);
const Message = mongoose.model('Message', MessageSchema);

// Export all models (JavaScript module exports)
module.exports = {
  User,
  Material,
  Trade,
  Message
};