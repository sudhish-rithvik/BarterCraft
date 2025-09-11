// server.js - Complete Backend Server with Database (Full JavaScript)
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/craftmarket', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
  console.log('🗄️  Connected to MongoDB');
});

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  profile: {
    bio: String,
    location: {
      city: String,
      state: String
    },
    craftSpecialties: [String],
    experienceLevel: { type: String, default: 'Beginner' }
  },
  stats: {
    rating: { type: Number, default: 0 },
    totalTrades: { type: Number, default: 0 },
    completedTrades: { type: Number, default: 0 },
    points: { type: Number, default: 100 }
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

// Material Schema
const materialSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  subcategory: String,
  condition: { 
    type: String, 
    required: true,
    enum: ['New', 'Like New', 'Good', 'Fair', 'Poor']
  },
  pricingType: {
    type: String,
    required: true,
    enum: ['free', 'trade', 'sell', 'both']
  },
  price: Number,
  quantity: { type: String, required: true },
  location: {
    city: String,
    state: String
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [String],
  tags: [String],
  analytics: {
    views: { type: Number, default: 0 },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  isActive: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Material = mongoose.model('Material', materialSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Auth Middleware
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Routes

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, profile } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'User with this email or username already exists' 
      });
    }

    // Create user
    const user = new User({
      username,
      email,
      password,
      firstName,
      lastName,
      profile: profile || {}
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id }, 
      JWT_SECRET, 
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profile: user.profile,
        stats: user.stats
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id }, 
      JWT_SECRET, 
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profile: user.profile,
        stats: user.stats
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      profile: req.user.profile,
      stats: req.user.stats
    }
  });
});

// Materials Routes
app.get('/api/materials', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      condition,
      pricingType,
      search,
      featured
    } = req.query;

    // Build query
    const query = { isActive: true };
    
    if (category) query.category = category;
    if (condition) query.condition = condition;
    if (pricingType) query.pricingType = pricingType;
    if (featured) query.featured = featured === 'true';
    
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Execute query with pagination
    const materials = await Material.find(query)
      .populate('owner', 'username firstName lastName stats.rating stats.totalTrades')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Material.countDocuments(query);

    res.json({
      materials,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get materials error:', error);
    res.status(500).json({ error: 'Server error fetching materials' });
  }
});

app.get('/api/materials/:id', async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)
      .populate('owner', 'username firstName lastName profile stats');

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    // Increment views
    material.analytics.views += 1;
    await material.save();

    res.json({ material });
  } catch (error) {
    console.error('Get material error:', error);
    res.status(500).json({ error: 'Server error fetching material' });
  }
});

app.post('/api/materials', authenticateToken, async (req, res) => {
  try {
    const materialData = {
      ...req.body,
      owner: req.user._id
    };

    const material = new Material(materialData);
    await material.save();

    // Populate owner info
    await material.populate('owner', 'username firstName lastName stats.rating stats.totalTrades');

    res.status(201).json({
      message: 'Material created successfully',
      material
    });
  } catch (error) {
    console.error('Create material error:', error);
    res.status(500).json({ error: 'Server error creating material' });
  }
});

app.put('/api/materials/:id', authenticateToken, async (req, res) => {
  try {
    const material = await Material.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!material) {
      return res.status(404).json({ error: 'Material not found or unauthorized' });
    }

    Object.assign(material, req.body);
    await material.save();
    await material.populate('owner', 'username firstName lastName stats.rating stats.totalTrades');

    res.json({
      message: 'Material updated successfully',
      material
    });
  } catch (error) {
    console.error('Update material error:', error);
    res.status(500).json({ error: 'Server error updating material' });
  }
});

app.delete('/api/materials/:id', authenticateToken, async (req, res) => {
  try {
    const material = await Material.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!material) {
      return res.status(404).json({ error: 'Material not found or unauthorized' });
    }

    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    console.error('Delete material error:', error);
    res.status(500).json({ error: 'Server error deleting material' });
  }
});

app.post('/api/materials/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    const userId = req.user._id;
    const favoriteIndex = material.analytics.favorites.indexOf(userId);
    
    let isFavorited;
    if (favoriteIndex > -1) {
      material.analytics.favorites.splice(favoriteIndex, 1);
      isFavorited = false;
    } else {
      material.analytics.favorites.push(userId);
      isFavorited = true;
    }

    await material.save();

    res.json({
      message: isFavorited ? 'Added to favorites' : 'Removed from favorites',
      isFavorited,
      favoriteCount: material.analytics.favorites.length
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ error: 'Server error toggling favorite' });
  }
});

// Get categories
app.get('/api/categories', (req, res) => {
  const categories = [
    'Fabric & Textiles',
    'Wood & Lumber',
    'Metal & Wire',
    'Beads & Jewelry',
    'Paint & Pigments',
    'Paper & Cardboard',
    'Leather & Hide',
    'Clay & Ceramics',
    'Glass & Crystal',
    'Tools & Equipment',
    'Electronics',
    'Natural Materials'
  ];
  
  res.json({ categories });
});

// Seed database with sample data
app.post('/api/seed', async (req, res) => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Material.deleteMany({});

    // Create sample users
    const users = await User.insertMany([
      {
        username: 'sarahcrafter',
        email: 'sarah@example.com',
        password: 'password123',
        firstName: 'Sarah',
        lastName: 'Johnson',
        profile: {
          bio: 'Passionate textile artist',
          location: { city: 'Portland', state: 'OR' },
          craftSpecialties: ['Sewing', 'Quilting'],
          experienceLevel: 'Advanced'
        },
        stats: { rating: 4.8, totalTrades: 23, completedTrades: 21, points: 450 }
      },
      {
        username: 'woodworkmike',
        email: 'mike@example.com',
        password: 'password123',
        firstName: 'Mike',
        lastName: 'Thompson',
        profile: {
          bio: 'Woodworking enthusiast',
          location: { city: 'Austin', state: 'TX' },
          craftSpecialties: ['Woodworking', 'Furniture'],
          experienceLevel: 'Expert'
        },
        stats: { rating: 4.9, totalTrades: 45, completedTrades: 43, points: 890 }
      },
      {
        username: 'beadmaster',
        email: 'lisa@example.com',
        password: 'password123',
        firstName: 'Lisa',
        lastName: 'Chen',
        profile: {
          bio: 'Jewelry maker and bead collector',
          location: { city: 'Denver', state: 'CO' },
          craftSpecialties: ['Jewelry', 'Beadwork'],
          experienceLevel: 'Advanced'
        },
        stats: { rating: 4.7, totalTrades: 67, completedTrades: 62, points: 720 }
      }
    ]);

    // Create sample materials
    const materials = [
      {
        title: 'Premium Organic Cotton Fabric',
        description: 'Beautiful organic cotton fabric in cream color, perfect for eco-friendly crafting projects.',
        category: 'Fabric & Textiles',
        subcategory: 'Organic Cotton',
        condition: 'New',
        pricingType: 'both',
        price: 15.99,
        quantity: '3 yards',
        location: { city: 'Portland', state: 'OR' },
        owner: users[0]._id,
        tags: ['organic', 'cotton', 'eco-friendly'],
        featured: true
      },
      {
        title: 'Reclaimed Oak Wood Planks',
        description: 'High-quality reclaimed oak wood planks from a 1920s barn.',
        category: 'Wood & Lumber',
        subcategory: 'Hardwood',
        condition: 'Good',
        pricingType: 'trade',
        quantity: '6 planks',
        location: { city: 'Austin', state: 'TX' },
        owner: users[1]._id,
        tags: ['reclaimed', 'oak', 'sustainable'],
        featured: false
      },
      {
        title: 'Assorted Glass Beads Collection',
        description: 'Large collection of colorful glass beads in various sizes and shapes.',
        category: 'Beads & Jewelry',
        subcategory: 'Glass Beads',
        condition: 'Like New',
        pricingType: 'sell',
        price: 28.50,
        quantity: '2 lbs',
        location: { city: 'Denver', state: 'CO' },
        owner: users[2]._id,
        tags: ['glass', 'colorful', 'jewelry'],
        featured: true
      }
    ];

    await Material.insertMany(materials);

    res.json({
      message: 'Database seeded successfully',
      users: users.length,
      materials: materials.length
    });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ error: 'Error seeding database' });
  }
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Open http://localhost:${PORT}`);
  console.log(`🗄️  MongoDB connection: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/craftmarket'}`);
});

module.exports = app;