const { useState, useEffect, useContext, createContext, useCallback, useRef } = React;

// API Configuration
const API_BASE_URL = "http://localhost:5000/api";
const SOCKET_URL = "http://localhost:5000";

// Mock API service
const apiService = {
  // Auth endpoints
  login: async (credentials) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      token: 'mock-jwt-token',
      user: {
        id: 'user1',
        username: credentials.email.split('@')[0],
        email: credentials.email,
        profile: {
          firstName: 'John',
          lastName: 'Doe',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
          specialization: credentials.specialization || 'General Crafting'
        },
        rating: 4.7,
        totalTrades: 15
      }
    };
  },
  
  register: async (userData) => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    return {
      token: 'mock-jwt-token',
      user: {
        id: 'user' + Date.now(),
        username: userData.name.replace(/\s+/g, ''),
        email: userData.email,
        profile: {
          firstName: userData.name.split(' ')[0],
          lastName: userData.name.split(' ')[1] || '',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
          specialization: userData.specialization
        },
        rating: 5.0,
        totalTrades: 0
      }
    };
  },
  
  // Items endpoints
  getItems: async (filters = {}) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return sampleItems.filter(item => {
      if (filters.category && filters.category !== 'all' && item.category !== filters.category) return false;
      if (filters.type && filters.type !== 'all' && item.type !== filters.type) return false;
      if (filters.search && !item.title.toLowerCase().includes(filters.search.toLowerCase()) && 
          !item.description.toLowerCase().includes(filters.search.toLowerCase())) return false;
      return true;
    });
  },
  
  getItem: async (id) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return sampleItems.find(item => item.id === id);
  },
  
  createItem: async (itemData) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      id: 'item' + Date.now(),
      ...itemData,
      createdAt: new Date().toISOString(),
      views: 0
    };
  },
  
  // Recommendations endpoint
  getRecommendations: async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return sampleItems.slice(0, 3).map(item => ({
      ...item,
      recommendationScore: Math.random(),
      reason: 'Based on your interest in ' + item.category
    }));
  },
  
  // Messages endpoints
  getConversations: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockConversations;
  },
  
  getMessages: async (conversationId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockMessages[conversationId] || [];
  },
  
  sendMessage: async (conversationId, message) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return {
      id: 'msg' + Date.now(),
      text: message,
      sender: 'You',
      timestamp: new Date().toISOString(),
      sent: true
    };
  }
};

// Sample data
const categoriesData = [
  {
    name: "Raw Materials",
    subcategories: ["Fabrics & Textiles", "Wood & Lumber", "Metals", "Leather", "Papers", "Beads & Stones", "Paints & Dyes", "Clay & Ceramics"],
    icon: "🧵"
  },
  {
    name: "Tools & Equipment", 
    subcategories: ["Hand Tools", "Power Tools", "Sewing Machines", "Pottery Equipment", "Jewelry Making", "Woodworking", "Metalworking", "Painting Supplies"],
    icon: "🔨"
  },
  {
    name: "Handmade Crafts",
    subcategories: ["Jewelry", "Home Decor", "Clothing & Accessories", "Art & Paintings", "Pottery & Ceramics", "Woodwork", "Textiles", "Sculptures"],
    icon: "🎨"
  }
];

const sampleItems = [
  {
    id: "item1",
    title: "Premium Leather Hides Bundle",
    description: "High-quality genuine cowhide leather pieces, perfect for bag making, wallets, and other leather crafts. Various sizes available.",
    category: "Raw Materials",
    subcategory: "Leather",
    type: "sale",
    price: 45,
    images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500"],
    condition: "New",
    location: "Austin, TX",
    owner: {
      id: "user1",
      username: "LeatherCraftPro",
      profile: {
        firstName: "Sarah",
        lastName: "Martinez",
        avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b890?w=150"
      },
      rating: 4.8,
      totalRatings: 24
    },
    views: 156,
    createdAt: "2025-08-20T10:30:00Z"
  },
  {
    id: "item2",
    title: "Handwoven Wool Yarn Collection",
    description: "Beautiful handspun wool yarn in natural earth tones. Perfect for knitting, weaving, and textile arts. Looking to trade for ceramic supplies.",
    category: "Raw Materials",
    subcategory: "Fabrics & Textiles",
    type: "barter",
    wantedItems: "Ceramic glazes, pottery tools, clay, kiln time",
    images: ["https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500"],
    condition: "New",
    location: "Portland, OR",
    owner: {
      id: "user2",
      username: "FiberArtist",
      profile: {
        firstName: "Emma",
        lastName: "Thompson",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150"
      },
      rating: 4.9,
      totalRatings: 31
    },
    views: 89,
    createdAt: "2025-08-18T14:22:00Z"
  },
  {
    id: "item3",
    title: "Professional Wood Carving Tools Set",
    description: "Complete set of professional wood carving tools including gouges, chisels, and knives. Perfect for furniture making and sculptural work.",
    category: "Tools & Equipment",
    subcategory: "Hand Tools",
    type: "barter",
    wantedItems: "Pottery wheel, ceramic tools, glazes",
    images: ["https://images.unsplash.com/photo-1609205395020-5e50c5ac1c04?w=500"],
    condition: "Like New",
    location: "Denver, CO",
    owner: {
      id: "user3",
      username: "WoodCrafter",
      profile: {
        firstName: "Michael",
        lastName: "Chen",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
      },
      rating: 4.7,
      totalRatings: 18
    },
    views: 243,
    createdAt: "2025-08-17T09:15:00Z"
  },
  {
    id: "item4",
    title: "Handmade Ceramic Bowl Set",
    description: "Beautiful set of 6 handmade ceramic bowls with unique glazing. Each piece is one-of-a-kind and food safe.",
    category: "Handmade Crafts",
    subcategory: "Pottery & Ceramics",
    type: "sale",
    price: 120,
    images: ["https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500"],
    condition: "New",
    location: "San Francisco, CA",
    owner: {
      id: "user4",
      username: "CeramicArtist",
      profile: {
        firstName: "Lisa",
        lastName: "Park",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150"
      },
      rating: 5.0,
      totalRatings: 45
    },
    views: 312,
    createdAt: "2025-08-16T16:45:00Z"
  },
  {
    id: "item5",
    title: "Vintage Sewing Machine - Singer 401A",
    description: "Fully restored vintage Singer 401A sewing machine. Excellent for garment construction and precision work. Includes original accessories.",
    category: "Tools & Equipment",
    subcategory: "Sewing Machines",
    type: "sale",
    price: 285,
    images: ["https://images.unsplash.com/photo-1585638434060-d2726a4edc47?w=500"],
    condition: "Good",
    location: "Nashville, TN",
    owner: {
      id: "user5",
      username: "VintageCrafter",
      profile: {
        firstName: "Rebecca",
        lastName: "Johnson",
        avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150"
      },
      rating: 4.6,
      totalRatings: 22
    },
    views: 187,
    createdAt: "2025-08-15T11:30:00Z"
  }
];

const mockConversations = [
  {
    id: 'conv1',
    withUser: {
      username: 'LeatherCraftPro',
      profile: { firstName: 'Sarah', lastName: 'Martinez', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b890?w=150' }
    },
    lastMessage: "Hi! I'm interested in your leather hides. Are they still available?",
    timestamp: '2025-08-29T10:30:00Z',
    unread: true
  },
  {
    id: 'conv2',
    withUser: {
      username: 'WoodCrafter',
      profile: { firstName: 'Michael', lastName: 'Chen', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }
    },
    lastMessage: "Thanks for the trade proposal! Let me think about it.",
    timestamp: '2025-08-28T16:45:00Z',
    unread: false
  }
];

const mockMessages = {
  conv1: [
    { id: 'msg1', text: "Hi! I'm interested in your leather hides. Are they still available?", sender: 'LeatherCraftPro', timestamp: '2025-08-29T10:30:00Z', sent: false },
    { id: 'msg2', text: "Yes, they are! What project are you working on?", sender: 'You', timestamp: '2025-08-29T10:35:00Z', sent: true },
    { id: 'msg3', text: "I'm making leather bags for my boutique. Do you have different sizes available?", sender: 'LeatherCraftPro', timestamp: '2025-08-29T10:40:00Z', sent: false }
  ],
  conv2: [
    { id: 'msg4', text: "I'd love to trade my pottery wheel for your carving tools. Interested?", sender: 'You', timestamp: '2025-08-28T16:30:00Z', sent: true },
    { id: 'msg5', text: "Thanks for the trade proposal! Let me think about it.", sender: 'WoodCrafter', timestamp: '2025-08-28T16:45:00Z', sent: false }
  ]
};

const successStories = [
  {
    user: "Jane Rodriguez",
    story: "I traded my surplus fabric collection for beautiful handmade ceramic pieces. It saved me $200 and I got exactly what I needed for my home studio!",
    avatar: "JR",
    specialization: "Textile Artist"
  },
  {
    user: "David Mitchell",
    story: "Through BarterCraft, I found rare wood varieties for my furniture making by trading my extra metalworking tools. The community here is amazing!",
    avatar: "DM",
    specialization: "Furniture Maker"
  },
  {
    user: "Sofia Chen",
    story: "I've made over 20 trades on BarterCraft and saved thousands of dollars while discovering new techniques from fellow artisans.",
    avatar: "SC",
    specialization: "Jewelry Designer"
  }
];

// Global Context
const AppContext = createContext();

// Custom Hooks
const useAuth = () => {
  const context = useContext(AppContext);
  return {
    user: context.user,
    login: context.login,
    logout: context.logout,
    isAuthenticated: !!context.user
  };
};

const useToast = () => {
  const context = useContext(AppContext);
  return context.showToast;
};

// Toast Component
const Toast = ({ toast, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  return (
    <div className={`toast ${toast.type}`}>
      <div style={{ fontWeight: '500', marginBottom: '4px' }}>{toast.title}</div>
      <div style={{ fontSize: '0.9rem', opacity: '0.9' }}>{toast.message}</div>
    </div>
  );
};

// Toast Container
const ToastContainer = ({ toasts, onRemoveToast }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onRemove={onRemoveToast} />
      ))}
    </div>
  );
};

// Image Carousel Component
const ImageCarousel = ({ images, alt = "Item image" }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (!images || images.length === 0) {
    return (
      <div className="listing-image">
        <span style={{ fontSize: '3rem' }}>📷</span>
        <div>No Image Available</div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      <img 
        src={images[currentIndex]} 
        alt={alt}
        style={{ 
          width: '100%', 
          height: '400px', 
          objectFit: 'cover',
          borderRadius: 'var(--radius-lg)'
        }}
        onError={(e) => {
          e.target.style.display = 'none';
          e.target.nextSibling.style.display = 'flex';
        }}
      />
      <div className="listing-image" style={{ display: 'none' }}>
        <span style={{ fontSize: '3rem' }}>📷</span>
        <div>Image not available</div>
      </div>
      
      {images.length > 1 && (
        <>
          <button 
            onClick={prevImage}
            style={{
              position: 'absolute',
              left: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(0,0,0,0.5)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              cursor: 'pointer'
            }}
          >
            ‹
          </button>
          <button 
            onClick={nextImage}
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(0,0,0,0.5)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              cursor: 'pointer'
            }}
          >
            ›
          </button>
          
          <div style={{
            position: 'absolute',
            bottom: '10px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '5px'
          }}>
            {images.map((_, index) => (
              <div
                key={index}
                onClick={() => setCurrentIndex(index)}
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: index === currentIndex ? 'white' : 'rgba(255,255,255,0.5)',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Main App Provider
const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [items, setItems] = useState(sampleItems); // Initialize with sample data
  const [recommendations, setRecommendations] = useState([]);
  const [conversations, setConversations] = useState(mockConversations); // Initialize with sample data
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('bartercraft_user');
    const savedToken = localStorage.getItem('bartercraft_token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Load recommendations when user changes
  useEffect(() => {
    if (user) {
      loadRecommendations();
    }
  }, [user]);

  const loadRecommendations = async () => {
    if (!user) return;
    try {
      const data = await apiService.getRecommendations(user.id);
      setRecommendations(data);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    }
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await apiService.login(credentials);
      setUser(response.user);
      localStorage.setItem('bartercraft_user', JSON.stringify(response.user));
      localStorage.setItem('bartercraft_token', response.token);
      setShowAuthModal(false);
      showToast('Welcome back!', `Good to see you again, ${response.user.profile.firstName}!`, 'success');
      return response;
    } catch (error) {
      showToast('Login failed', error.message, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await apiService.register(userData);
      setUser(response.user);
      localStorage.setItem('bartercraft_user', JSON.stringify(response.user));
      localStorage.setItem('bartercraft_token', response.token);
      setShowAuthModal(false);
      showToast('Welcome to BarterCraft!', 'Your account has been created successfully.', 'success');
      return response;
    } catch (error) {
      showToast('Registration failed', error.message, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('bartercraft_user');
    localStorage.removeItem('bartercraft_token');
    setCurrentPage('home');
    showToast('Goodbye!', 'You have been logged out successfully.', 'info');
  };

  const showToast = (title, message, type = 'info') => {
    const toast = {
      id: Date.now(),
      title,
      message,
      type
    };
    setToasts(prev => [...prev, toast]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const addItem = async (itemData) => {
    if (!user) return;
    try {
      setLoading(true);
      const newItem = await apiService.createItem({
        ...itemData,
        owner: user
      });
      setItems(prev => [newItem, ...prev]);
      showToast('Item listed!', 'Your item has been listed successfully.', 'success');
      return newItem;
    } catch (error) {
      showToast('Error', 'Failed to list item. Please try again.', 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    setUser,
    currentPage,
    setCurrentPage,
    selectedItem,
    setSelectedItem,
    showAuthModal,
    setShowAuthModal,
    authMode,
    setAuthMode,
    items,
    setItems,
    recommendations,
    conversations,
    setConversations,
    loading,
    setLoading,
    login,
    register,
    logout,
    showToast,
    addItem
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </AppContext.Provider>
  );
};

// Header Component
const Header = () => {
  const { currentPage, setCurrentPage, user, setShowAuthModal, logout } = useContext(AppContext);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'browse', label: 'Browse' },
    { id: 'recommendations', label: 'Recommended', requireAuth: true },
    { id: 'list-item', label: 'List Item', requireAuth: true },
    { id: 'messages', label: 'Messages', requireAuth: true },
  ];

  const handleNavClick = (e, pageId, requireAuth = false) => {
    e.preventDefault();
    if (requireAuth && !user) {
      setShowAuthModal(true);
      return;
    }
    setCurrentPage(pageId);
  };

  const handleAuthClick = (e) => {
    e.preventDefault();
    setShowAuthModal(true);
  };

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <a href="#" className="logo" onClick={(e) => handleNavClick(e, 'home')}>
            BarterCraft
          </a>
          
          <nav className="nav">
            {navItems.map(item => (
              <a
                key={item.id}
                href="#"
                className={currentPage === item.id ? 'active' : ''}
                onClick={(e) => handleNavClick(e, item.id, item.requireAuth)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {user ? (
            <div className="user-menu">
              <span>Welcome, {user.profile.firstName}!</span>
              <div className="user-avatar">
                {user.profile.firstName[0]}{user.profile.lastName[0]}
              </div>
              <button className="btn btn--sm btn--outline" onClick={(e) => handleNavClick(e, 'profile')}>
                Profile
              </button>
              <button className="btn btn--sm btn--outline" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <button className="btn btn--outline" onClick={handleAuthClick}>
                Login
              </button>
              <button className="btn btn--primary" onClick={handleAuthClick}>
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

// Auth Modal Component
const AuthModal = () => {
  const { showAuthModal, setShowAuthModal, authMode, setAuthMode, login, register, loading } = useContext(AppContext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    specialization: ''
  });
  const [errors, setErrors] = useState({});

  if (!showAuthModal) return null;

  const validateForm = () => {
    const newErrors = {};
    
    if (authMode === 'register') {
      if (!formData.name.trim()) newErrors.name = 'Name is required';
      if (!formData.specialization) newErrors.specialization = 'Specialization is required';
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }
    
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (authMode === 'login') {
        await login({ email: formData.email, password: formData.password });
      } else {
        await register(formData);
      }
    } catch (error) {
      // Error handling is done in the login/register functions
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const handleClose = (e) => {
    e.preventDefault();
    setShowAuthModal(false);
    setErrors({});
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      specialization: ''
    });
  };

  const handleModeChange = (e, mode) => {
    e.preventDefault();
    setAuthMode(mode);
    setErrors({});
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{authMode === 'login' ? 'Welcome Back' : 'Join BarterCraft'}</h3>
          <button className="close-button" onClick={handleClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          {authMode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleInputChange}
                style={errors.name ? { borderColor: 'var(--error)' } : {}}
              />
              {errors.name && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.name}</div>}
            </div>
          )}
          
          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleInputChange}
              style={errors.email ? { borderColor: 'var(--error)' } : {}}
            />
            {errors.email && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.email}</div>}
          </div>
          
          <div className="form-group">
            <label className="form-label">Password *</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleInputChange}
              style={errors.password ? { borderColor: 'var(--error)' } : {}}
            />
            {errors.password && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.password}</div>}
          </div>
          
          {authMode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-control"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  style={errors.confirmPassword ? { borderColor: 'var(--error)' } : {}}
                />
                {errors.confirmPassword && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.confirmPassword}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Craft Specialization *</label>
                <select
                  name="specialization"
                  className="form-control"
                  value={formData.specialization}
                  onChange={handleInputChange}
                  style={errors.specialization ? { borderColor: 'var(--error)' } : {}}
                >
                  <option value="">Select your specialization</option>
                  <option value="Pottery & Ceramics">Pottery & Ceramics</option>
                  <option value="Woodworking">Woodworking</option>
                  <option value="Jewelry Making">Jewelry Making</option>
                  <option value="Textile Arts">Textile Arts</option>
                  <option value="Leatherworking">Leatherworking</option>
                  <option value="Metalworking">Metalworking</option>
                  <option value="Painting & Drawing">Painting & Drawing</option>
                  <option value="Sculpture">Sculpture</option>
                  <option value="Mixed Media">Mixed Media</option>
                  <option value="Other">Other</option>
                </select>
                {errors.specialization && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.specialization}</div>}
              </div>
            </>
          )}
          
          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? (
              <>
                <span className="loading-spinner" style={{ width: '16px', height: '16px', marginRight: 'var(--space-sm)' }}></span>
                {authMode === 'login' ? 'Signing in...' : 'Creating Account...'}
              </>
            ) : (
              authMode === 'login' ? 'Sign In' : 'Create Account'
            )}
          </button>
          
          <p style={{textAlign: 'center', marginTop: 'var(--space-lg)', marginBottom: 0}}>
            {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <a href="#" onClick={(e) => handleModeChange(e, authMode === 'login' ? 'register' : 'login')} style={{ color: 'var(--primary)' }}>
              {authMode === 'login' ? 'Sign up' : 'Sign in'}
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

// Listing Card Component
const ListingCard = ({ item, onClick }) => {
  const handleClick = () => {
    if (onClick) onClick(item);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  return (
    <div className="listing-card" onClick={handleClick}>
      <div className="listing-image" style={{ position: 'relative' }}>
        {item.images && item.images.length > 0 ? (
          <img 
            src={item.images[0]} 
            alt={item.title}
            style={{ 
              width: '100%', 
              height: '200px', 
              objectFit: 'cover' 
            }}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div className="listing-image" style={{ display: item.images && item.images.length > 0 ? 'none' : 'flex' }}>
          <span style={{ fontSize: '2rem' }}>📷</span>
        </div>
        <span className={`listing-type type-${item.type}`}>
          {item.type}
        </span>
      </div>
      
      <div className="listing-content">
        <h3 className="listing-title">{item.title}</h3>
        <p className="listing-description">{item.description}</p>
        <div className="listing-footer">
          <div>
            {item.type === 'sale' ? (
              <div className="listing-price">{formatPrice(item.price)}</div>
            ) : (
              <div className="listing-price">Trade Offer</div>
            )}
            <div className="listing-location">{item.location}</div>
          </div>
          <div className="owner-info">
            <div className="owner-avatar">
              {item.owner.profile.firstName[0]}{item.owner.profile.lastName[0]}
            </div>
            <span>⭐ {item.owner.rating}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Home Page Component
const HomePage = () => {
  const { items, recommendations, setCurrentPage, setSelectedItem, user } = useContext(AppContext);

  const handleExploreClick = () => {
    setCurrentPage('browse');
  };

  const handleCategoryClick = () => {
    setCurrentPage('browse');
  };

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setCurrentPage('item-detail');
  };

  const featuredItems = items.slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1>Connect, Create, Trade</h1>
          <p>
            Join BarterCraft, the artisan community where creativity meets sustainability. 
            Trade materials, share skills, and build lasting connections with fellow craftspeople.
          </p>
          <button className="btn btn--lg" onClick={handleExploreClick} style={{ background: 'white', color: 'var(--primary)' }}>
            Start Exploring
          </button>
        </div>
      </section>

      <div className="container">
        {/* ML Recommendations Section */}
        {user && recommendations.length > 0 && (
          <section className="recommendations-section">
            <div className="recommendations-header">
              <h2>Recommended for You</h2>
              <span className="ai-badge">AI Powered</span>
            </div>
            <div className="listings-grid">
              {recommendations.map(item => (
                <ListingCard key={item.id} item={item} onClick={handleItemClick} />
              ))}
            </div>
          </section>
        )}

        {/* Categories Section */}
        <section className="categories-section">
          <h2 className="section-title">Browse by Category</h2>
          <div className="categories-grid">
            {categoriesData.map((category) => (
              <div key={category.name} className="category-card" onClick={handleCategoryClick}>
                <div className="category-icon">{category.icon}</div>
                <h3>{category.name}</h3>
                <p>{category.subcategories.length} subcategories available</p>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Listings */}
        <section>
          <h2 className="section-title">Featured Listings</h2>
          <div className="listings-grid">
            {featuredItems.map(item => (
              <ListingCard key={item.id} item={item} onClick={handleItemClick} />
            ))}
          </div>
          {featuredItems.length === 0 && (
            <div className="text-center" style={{ padding: 'var(--space-3xl)', color: 'var(--text-light)' }}>
              <h3>No items available</h3>
              <p>Be the first to list an item in our marketplace!</p>
            </div>
          )}
        </section>
      </div>

      {/* Success Stories */}
      <section className="success-stories">
        <div className="container">
          <h2 className="section-title">Success Stories</h2>
          <div className="stories-grid">
            {successStories.map((story, index) => (
              <div key={index} className="story-card">
                <div className="story-content">
                  {story.story}
                </div>
                <div className="story-author">
                  <div className="story-avatar">{story.avatar}</div>
                  <div>
                    <div style={{ fontWeight: '600' }}>{story.user}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{story.specialization}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: 'var(--space-3xl) 0', background: 'var(--surface)' }}>
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
            <div className="text-center">
              <div style={{
                width: '80px',
                height: '80px',
                background: 'var(--primary)',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-lg)',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: '700'
              }}>1</div>
              <h3>Browse & Discover</h3>
              <p>Explore materials, tools, and handmade crafts from fellow artisans in your community.</p>
            </div>
            <div className="text-center">
              <div style={{
                width: '80px',
                height: '80px',
                background: 'var(--secondary)',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-lg)',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: '700'
              }}>2</div>
              <h3>Connect & Negotiate</h3>
              <p>Message item owners to discuss trades, prices, and arrange exchanges that work for everyone.</p>
            </div>
            <div className="text-center">
              <div style={{
                width: '80px',
                height: '80px',
                background: 'var(--accent)',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-lg)',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: '700'
              }}>3</div>
              <h3>Trade & Create</h3>
              <p>Complete your exchange and get back to what you love most - creating beautiful handmade items.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Browse Page Component
const BrowsePage = () => {
  const { items, setSelectedItem, setCurrentPage } = useContext(AppContext);
  const [filteredItems, setFilteredItems] = useState(items);
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    type: 'all',
    condition: 'all'
  });

  // Filter items whenever items or filters change
  useEffect(() => {
    let filtered = [...items];

    if (filters.search) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.description.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.category !== 'all') {
      filtered = filtered.filter(item => item.category === filters.category);
    }

    if (filters.type !== 'all') {
      filtered = filtered.filter(item => item.type === filters.type);
    }

    if (filters.condition !== 'all') {
      filtered = filtered.filter(item => item.condition === filters.condition);
    }

    setFilteredItems(filtered);
  }, [items, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setCurrentPage('item-detail');
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)' }}>
      <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-xl)' }}>
        <h1>Browse Marketplace</h1>
        <div style={{ color: 'var(--text-light)' }}>
          {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
        </div>
      </div>

      {/* Search and Filters */}
      <div className="search-filters">
        <div className="search-bar">
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search for items, materials, tools..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filters-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select
              className="form-control"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="all">All Categories</option>
              {categoriesData.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Type</label>
            <select
              className="form-control"
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="sale">For Sale</option>
              <option value="barter">For Barter</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Condition</label>
            <select
              className="form-control"
              value={filters.condition}
              onChange={(e) => handleFilterChange('condition', e.target.value)}
            >
              <option value="all">All Conditions</option>
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {filteredItems.length > 0 ? (
        <div className="listings-grid">
          {filteredItems.map(item => (
            <ListingCard key={item.id} item={item} onClick={handleItemClick} />
          ))}
        </div>
      ) : (
        <div className="text-center" style={{ padding: 'var(--space-3xl)', color: 'var(--text-light)' }}>
          <h3>No items found</h3>
          <p>Try adjusting your search criteria or browse all items</p>
          <button 
            className="btn btn--outline"
            onClick={() => setFilters({ search: '', category: 'all', type: 'all', condition: 'all' })}
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

// Item Detail Page Component
const ItemDetailPage = () => {
  const { selectedItem, setCurrentPage, user, setShowAuthModal, showToast, conversations, setConversations } = useContext(AppContext);

  if (!selectedItem) {
    return (
      <div className="container text-center" style={{ padding: 'var(--space-3xl)' }}>
        <h2>Item not found</h2>
        <button className="btn btn--primary" onClick={() => setCurrentPage('browse')}>
          Back to Browse
        </button>
      </div>
    );
  }

  const handleContact = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    // Check if conversation already exists
    const existingConv = conversations.find(conv => 
      conv.withUser.username === selectedItem.owner.username
    );

    if (!existingConv) {
      // Create new conversation
      const newConversation = {
        id: 'conv' + Date.now(),
        withUser: selectedItem.owner,
        lastMessage: `Hi! I'm interested in your ${selectedItem.title}`,
        timestamp: new Date().toISOString(),
        unread: false
      };
      setConversations(prev => [newConversation, ...prev]);
    }

    setCurrentPage('messages');
    showToast('Message started', `You can now chat with ${selectedItem.owner.profile.firstName}`, 'success');
  };

  const handleProposeTrade = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    showToast('Trade proposal sent', `Your trade proposal has been sent to ${selectedItem.owner.profile.firstName}`, 'success');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  return (
    <div className="container" style={{ padding: 'var(--space-xl) 0' }}>
      <button className="btn btn--outline" onClick={() => setCurrentPage('browse')}>
        ← Back to Browse
      </button>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2xl)', marginTop: 'var(--space-xl)' }}>
        <div>
          <ImageCarousel images={selectedItem.images} alt={selectedItem.title} />
        </div>

        <div>
          <span className={`listing-type type-${selectedItem.type}`} style={{ marginBottom: 'var(--space-md)' }}>
            {selectedItem.type}
          </span>
          <h1 style={{ marginBottom: 'var(--space-lg)' }}>{selectedItem.title}</h1>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.6', marginBottom: 'var(--space-xl)', color: 'var(--text-light)' }}>
            {selectedItem.description}
          </p>

          {/* Item Details */}
          <div style={{ background: 'var(--surface)', padding: 'var(--space-xl)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-xl)', border: '1px solid var(--border)' }}>
            <h4 style={{ marginBottom: 'var(--space-lg)', color: 'var(--primary-dark)' }}>Item Details</h4>
            <div className="grid" style={{ gap: 'var(--space-md)' }}>
              <div><strong>Category:</strong> {selectedItem.category}</div>
              <div><strong>Subcategory:</strong> {selectedItem.subcategory}</div>
              <div><strong>Condition:</strong> {selectedItem.condition}</div>
              <div><strong>Location:</strong> {selectedItem.location}</div>
              
              {selectedItem.type === 'sale' ? (
                <div><strong>Price:</strong> <span style={{ color: 'var(--primary)', fontSize: '1.2rem', fontWeight: '700' }}>{formatPrice(selectedItem.price)}</span></div>
              ) : (
                <div>
                  <strong>Looking for:</strong>
                  <p style={{ marginTop: 'var(--space-sm)', padding: 'var(--space-md)', background: 'var(--background)', borderRadius: 'var(--radius-md)', marginBottom: 0 }}>
                    {selectedItem.wantedItems}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Seller Information */}
          <div style={{ background: 'var(--surface)', padding: 'var(--space-xl)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-xl)', border: '1px solid var(--border)' }}>
            <h4 style={{ marginBottom: 'var(--space-lg)', color: 'var(--primary-dark)' }}>Seller Information</h4>
            <div className="flex items-center" style={{ gap: 'var(--space-lg)' }}>
              <div className="profile-avatar" style={{ width: '60px', height: '60px', fontSize: '1.2rem' }}>
                {selectedItem.owner.profile.firstName[0]}{selectedItem.owner.profile.lastName[0]}
              </div>
              <div>
                <h5 style={{ marginBottom: 'var(--space-xs)' }}>
                  {selectedItem.owner.profile.firstName} {selectedItem.owner.profile.lastName}
                </h5>
                <div style={{ color: 'var(--text-light)', marginBottom: 'var(--space-sm)' }}>@{selectedItem.owner.username}</div>
                <div className="flex items-center" style={{ gap: 'var(--space-lg)' }}>
                  <span>⭐ {selectedItem.owner.rating} rating</span>
                  <span>• {selectedItem.owner.totalRatings} reviews</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex" style={{ gap: 'var(--space-md)' }}>
            <button className="btn btn--primary" onClick={handleContact} style={{ flex: 1 }}>
              💬 Contact Seller
            </button>
            {selectedItem.type === 'barter' && (
              <button className="btn btn--secondary" onClick={handleProposeTrade}>
                🔄 Propose Trade
              </button>
            )}
            <button className="btn btn--outline">
              ❤️ Save
            </button>
          </div>

          {/* Additional Info */}
          <div style={{ marginTop: 'var(--space-xl)', padding: 'var(--space-md)', background: 'var(--background)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', color: 'var(--text-light)' }}>
            <div>👁️ {selectedItem.views} views</div>
            <div>📅 Listed {new Date(selectedItem.createdAt).toLocaleDateString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Recommendations Page Component
const RecommendationsPage = () => {
  const { recommendations, setSelectedItem, setCurrentPage, user, setShowAuthModal } = useContext(AppContext);

  if (!user) {
    return (
      <div className="container text-center" style={{ padding: 'var(--space-3xl)' }}>
        <h2>Please log in to see recommendations</h2>
        <p>Our AI-powered recommendations are personalized for each user</p>
        <button className="btn btn--primary" onClick={() => setShowAuthModal(true)}>
          Login / Sign Up
        </button>
      </div>
    );
  }

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setCurrentPage('item-detail');
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)' }}>
      <div className="recommendations-section" style={{ marginBottom: 0 }}>
        <div className="recommendations-header">
          <h1>Recommended for You</h1>
          <span className="ai-badge">AI Powered</span>
        </div>
        <p style={{ color: 'var(--text-light)', marginBottom: 'var(--space-xl)' }}>
          Based on your interests in {user.profile.specialization} and browsing history
        </p>

        {recommendations.length > 0 ? (
          <div className="listings-grid">
            {recommendations.map(item => (
              <div key={item.id} style={{ position: 'relative' }}>
                <ListingCard item={item} onClick={handleItemClick} />
                {item.reason && (
                  <div style={{
                    position: 'absolute',
                    top: 'var(--space-md)',
                    left: 'var(--space-md)',
                    background: 'var(--accent)',
                    color: 'white',
                    padding: 'var(--space-xs) var(--space-md)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.7rem',
                    fontWeight: '600'
                  }}>
                    🤖 {item.reason}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center" style={{ padding: 'var(--space-3xl)', color: 'var(--text-light)' }}>
            <h3>No recommendations yet</h3>
            <p>Browse some items to help our AI learn your preferences!</p>
            <button className="btn btn--primary" onClick={() => setCurrentPage('browse')}>
              Start Browsing
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// List Item Page Component
const ListItemPage = () => {
  const { user, setShowAuthModal, addItem, setCurrentPage, loading } = useContext(AppContext);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    subcategory: '',
    condition: 'New',
    type: 'sale',
    price: '',
    wantedItems: '',
    location: '',
    images: []
  });
  const [errors, setErrors] = useState({});

  if (!user) {
    return (
      <div className="container text-center" style={{ padding: 'var(--space-3xl)' }}>
        <h2>Please log in to list an item</h2>
        <p>Join our community to start trading your craft materials and tools</p>
        <button className="btn btn--primary" onClick={() => setShowAuthModal(true)}>
          Login / Sign Up
        </button>
      </div>
    );
  }

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';

    if (formData.type === 'sale') {
      if (!formData.price || formData.price <= 0) newErrors.price = 'Valid price is required';
    } else {
      if (!formData.wantedItems.trim()) newErrors.wantedItems = 'Please describe what you want to trade for';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await addItem(formData);
      setCurrentPage('browse');
    } catch (error) {
      // Error handling is done in addItem function
    }
  };

  const handleCancel = () => {
    setCurrentPage('browse');
  };

  const handleTypeChange = (type) => {
    setFormData({
      ...formData, 
      type: type,
      price: type === 'barter' ? '' : formData.price,
      wantedItems: type === 'sale' ? '' : formData.wantedItems
    });
    setErrors({});
  };

  const selectedCategory = categoriesData.find(cat => cat.name === formData.category);

  return (
    <div className="container" style={{ maxWidth: '800px', padding: 'var(--space-xl) 0' }}>
      <h1>List New Item</h1>
      <p style={{ color: 'var(--text-light)', marginBottom: 'var(--space-2xl)' }}>
        Share your craft materials, tools, or handmade items with the community
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Item Title *</label>
          <input
            type="text"
            name="title"
            className="form-control"
            placeholder="e.g., Premium Leather Hides Bundle"
            value={formData.title}
            onChange={handleInputChange}
            style={errors.title ? { borderColor: 'var(--error)' } : {}}
          />
          {errors.title && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.title}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Description *</label>
          <textarea
            name="description"
            className="form-control"
            rows="4"
            placeholder="Describe your item, its condition, and any special details..."
            value={formData.description}
            onChange={handleInputChange}
            style={errors.description ? { borderColor: 'var(--error)' } : {}}
          ></textarea>
          {errors.description && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.description}</div>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              name="category"
              className="form-control"
              value={formData.category}
              onChange={handleInputChange}
              style={errors.category ? { borderColor: 'var(--error)' } : {}}
            >
              <option value="">Select Category</option>
              {categoriesData.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
            {errors.category && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.category}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Subcategory</label>
            <select
              name="subcategory"
              className="form-control"
              value={formData.subcategory}
              onChange={handleInputChange}
              disabled={!selectedCategory}
            >
              <option value="">Select Subcategory</option>
              {selectedCategory?.subcategories.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Condition</label>
            <select
              name="condition"
              className="form-control"
              value={formData.condition}
              onChange={handleInputChange}
            >
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Location *</label>
            <input
              type="text"
              name="location"
              className="form-control"
              placeholder="City, State"
              value={formData.location}
              onChange={handleInputChange}
              style={errors.location ? { borderColor: 'var(--error)' } : {}}
            />
            {errors.location && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.location}</div>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Listing Type</label>
          <div className="toggle-buttons">
            <button
              type="button"
              className={`toggle-button ${formData.type === 'sale' ? 'active' : ''}`}
              onClick={() => handleTypeChange('sale')}
            >
              💰 For Sale
            </button>
            <button
              type="button"
              className={`toggle-button ${formData.type === 'barter' ? 'active' : ''}`}
              onClick={() => handleTypeChange('barter')}
            >
              🔄 For Barter
            </button>
          </div>
        </div>

        {formData.type === 'sale' ? (
          <div className="form-group">
            <label className="form-label">Price ($) *</label>
            <input
              type="number"
              name="price"
              className="form-control"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={handleInputChange}
              style={errors.price ? { borderColor: 'var(--error)' } : {}}
            />
            {errors.price && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.price}</div>}
          </div>
        ) : (
          <div className="form-group">
            <label className="form-label">What are you looking for? *</label>
            <textarea
              name="wantedItems"
              className="form-control"
              rows="3"
              placeholder="Describe what you'd like to trade for (e.g., ceramic glazes, pottery tools, clay, kiln time)"
              value={formData.wantedItems}
              onChange={handleInputChange}
              style={errors.wantedItems ? { borderColor: 'var(--error)' } : {}}
            ></textarea>
            {errors.wantedItems && <div style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: '4px' }}>{errors.wantedItems}</div>}
          </div>
        )}

        <div className="flex" style={{ gap: 'var(--space-md)', marginTop: 'var(--space-2xl)' }}>
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? (
              <>
                <span className="loading-spinner" style={{ width: '16px', height: '16px', marginRight: 'var(--space-sm)' }}></span>
                Listing Item...
              </>
            ) : (
              'List Item'
            )}
          </button>
          <button type="button" className="btn btn--outline" onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

// Messages Page Component  
const MessagesPage = () => {
  const { user, setShowAuthModal, conversations } = useContext(AppContext);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    return (
      <div className="container text-center" style={{ padding: 'var(--space-3xl)' }}>
        <h2>Please log in to view messages</h2>
        <p>Connect with other artisans through our messaging system</p>
        <button className="btn btn--primary" onClick={() => setShowAuthModal(true)}>
          Login / Sign Up
        </button>
      </div>
    );
  }

  // Load messages when conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  const loadMessages = async (conversationId) => {
    try {
      setLoading(true);
      const data = await apiService.getMessages(conversationId);
      setMessages(data);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const message = await apiService.sendMessage(selectedConversation.id, newMessage);
      setMessages(prev => [...prev, message]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="container" style={{ padding: 'var(--space-xl) 0', height: 'calc(100vh - 120px)' }}>
      <div className="messages-layout">
        {/* Conversations Sidebar */}
        <div className="conversations-sidebar">
          <div className="conversations-header">
            <h3>Messages</h3>
          </div>
          {conversations.length > 0 ? (
            conversations.map(conv => (
              <div
                key={conv.id}
                className={`conversation-item ${selectedConversation?.id === conv.id ? 'active' : ''} ${conv.unread ? 'unread' : ''}`}
                onClick={() => setSelectedConversation(conv)}
              >
                <div className="flex items-center" style={{ gap: 'var(--space-md)' }}>
                  <div className="user-avatar" style={{ width: '40px', height: '40px' }}>
                    {conv.withUser.profile.firstName[0]}{conv.withUser.profile.lastName[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '600', marginBottom: '2px' }}>
                      {conv.withUser.profile.firstName} {conv.withUser.profile.lastName}
                    </div>
                    <div style={{ 
                      fontSize: '0.8rem', 
                      color: 'var(--text-light)', 
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {conv.lastMessage}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-light)', marginTop: '2px' }}>
                      {formatDate(conv.timestamp)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-light)' }}>
              <p>No conversations yet</p>
              <p style={{ fontSize: '0.8rem' }}>Start by contacting item owners</p>
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className="chat-area">
          {selectedConversation ? (
            <>
              <div className="chat-header">
                <div className="flex items-center" style={{ gap: 'var(--space-md)' }}>
                  <div className="user-avatar" style={{ width: '40px', height: '40px' }}>
                    {selectedConversation.withUser.profile.firstName[0]}{selectedConversation.withUser.profile.lastName[0]}
                  </div>
                  <div>
                    <h4 style={{ marginBottom: '2px' }}>
                      {selectedConversation.withUser.profile.firstName} {selectedConversation.withUser.profile.lastName}
                    </h4>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                      @{selectedConversation.withUser.username}
                    </div>
                  </div>
                </div>
              </div>

              <div className="chat-messages">
                {loading ? (
                  <div className="loading">
                    <span className="loading-spinner"></span>
                    Loading messages...
                  </div>
                ) : messages.length > 0 ? (
                  messages.map(message => (
                    <div key={message.id} className={`message ${message.sent ? 'sent' : 'received'}`}>
                      <div className="message-bubble">
                        {message.text}
                      </div>
                      <div className="message-time" style={{ textAlign: message.sent ? 'right' : 'left' }}>
                        {formatTime(message.timestamp)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: 'var(--space-xl)' }}>
                    <p>Start the conversation!</p>
                    <p style={{ fontSize: '0.8rem' }}>Send a message to {selectedConversation.withUser.profile.firstName}</p>
                  </div>
                )}
              </div>

              <form className="chat-input-area" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  className="chat-input form-control"
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" className="btn btn--primary" disabled={!newMessage.trim()}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex items-center justify-center" style={{ height: '100%', color: 'var(--text-light)' }}>
              <div className="text-center">
                <h3>💬</h3>
                <p>Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Profile Page Component
const ProfilePage = () => {
  const { user, setShowAuthModal, items, setCurrentPage, setSelectedItem } = useContext(AppContext);

  if (!user) {
    return (
      <div className="container text-center" style={{ padding: 'var(--space-3xl)' }}>
        <h2>Please log in to view your profile</h2>
        <button className="btn btn--primary" onClick={() => setShowAuthModal(true)}>
          Login / Sign Up
        </button>
      </div>
    );
  }

  const userItems = items.filter(item => item.owner.username === user.username);

  const handleListItemClick = () => {
    setCurrentPage('list-item');
  };

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setCurrentPage('item-detail');
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-xl)' }}>
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-info">
          <div className="profile-avatar">
            {user.profile.firstName[0]}{user.profile.lastName[0]}
          </div>
          <div className="profile-details">
            <h2>{user.profile.firstName} {user.profile.lastName}</h2>
            <div style={{ color: 'var(--text-light)', marginBottom: 'var(--space-md)' }}>
              @{user.username} • {user.profile.specialization}
            </div>
            <div className="profile-stats">
              <div className="stat">
                <div className="stat-value">⭐ {user.rating}</div>
                <div className="stat-label">Rating</div>
              </div>
              <div className="stat">
                <div className="stat-value">{user.totalTrades}</div>
                <div className="stat-label">Trades</div>
              </div>
              <div className="stat">
                <div className="stat-value">{userItems.length}</div>
                <div className="stat-label">Listings</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* My Listings */}
      <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-xl)' }}>
        <h3>My Listings ({userItems.length})</h3>
        <button className="btn btn--primary" onClick={handleListItemClick}>
          + List New Item
        </button>
      </div>

      {userItems.length > 0 ? (
        <div className="listings-grid">
          {userItems.map(item => (
            <ListingCard key={item.id} item={item} onClick={handleItemClick} />
          ))}
        </div>
      ) : (
        <div className="text-center" style={{ padding: 'var(--space-3xl)', background: 'var(--surface)', borderRadius: 'var(--radius-lg)' }}>
          <h4>No listings yet</h4>
          <p style={{ color: 'var(--text-light)', marginBottom: 'var(--space-xl)' }}>
            Start sharing your craft materials, tools, or handmade items with the community
          </p>
          <button className="btn btn--primary" onClick={handleListItemClick}>
            List Your First Item
          </button>
        </div>
      )}
    </div>
  );
};

// Main App Component
const App = () => {
  const { currentPage, showAuthModal } = useContext(AppContext);

  const renderPage = () => {
    switch(currentPage) {
      case 'home':
        return <HomePage />;
      case 'browse':
        return <BrowsePage />;
      case 'recommendations':
        return <RecommendationsPage />;
      case 'item-detail':
        return <ItemDetailPage />;
      case 'list-item':
        return <ListItemPage />;
      case 'messages':
        return <MessagesPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      <Header />
      <main>
        {renderPage()}
      </main>
      {showAuthModal && <AuthModal />}
    </>
  );
};

// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <AppProvider>
    <App />
  </AppProvider>
);