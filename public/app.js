// CraftMarket React Application with Simulated Backend Integration
const { useState, useEffect, useContext, createContext, useCallback, useMemo, useReducer } = React;

// Simulated API Base Configuration
const API_CONFIG = {
  baseUrl: 'http://localhost:5000/api',
  timeout: 2000,
  retries: 3
};

// Mock Database Storage (simulates MongoDB)
class MockDatabase {
  constructor() {
    this.collections = {
      users: new Map(),
      materials: new Map(),
      favorites: new Map(),
      categories: new Map()
    };
    this.initializeData();
  }

  initializeData() {
    // Initialize default user
    const defaultUser = {
      id: 'user_1',
      username: 'demo@craftmarket.com',
      email: 'demo@craftmarket.com',
      password: 'password123', // In real app, this would be hashed
      profile: {
        firstName: 'Demo',
        lastName: 'User',
        bio: 'Passionate crafter specializing in textile arts and sustainable materials.',
        location: { city: 'Portland', state: 'OR' },
        craftSpecialties: ['Sewing', 'Quilting', 'Embroidery'],
        experienceLevel: 'Advanced',
        avatar: 'D'
      },
      stats: {
        rating: 4.9,
        totalTrades: 89,
        completedTrades: 84,
        points: 450,
        materialsPosted: 12,
        activeMaterials: 8
      },
      createdAt: new Date().toISOString()
    };
    
    this.collections.users.set(defaultUser.id, defaultUser);

    // Initialize sample materials
    const sampleMaterials = [
      {
        id: 'mat_1',
        title: 'Premium Organic Cotton Fabric',
        description: 'Beautiful organic cotton fabric in cream color, perfect for eco-friendly crafting projects. Soft texture and durable quality.',
        category: 'Fabric & Textiles',
        condition: 'New',
        pricingType: 'both',
        price: 15.99,
        quantity: '3 yards',
        location: { city: 'Portland', state: 'OR' },
        ownerId: 'user_2',
        owner: {
          id: 'user_2',
          username: 'SarahCrafter',
          firstName: 'Sarah',
          lastName: 'Johnson',
          rating: 4.8,
          totalTrades: 23,
          avatar: 'S'
        },
        views: 47,
        favorites: 12,
        tags: ['organic', 'cotton', 'eco-friendly'],
        images: [],
        createdAt: '2024-03-15T10:30:00Z',
        updatedAt: '2024-03-15T10:30:00Z'
      },
      {
        id: 'mat_2',
        title: 'Reclaimed Oak Wood Planks',
        description: 'High-quality reclaimed oak wood planks, perfect for furniture making or decorative projects. Beautiful natural grain.',
        category: 'Wood & Lumber',
        condition: 'Good',
        pricingType: 'trade',
        tradeFor: ['Tools', 'Metal hardware'],
        quantity: '6 planks',
        location: { city: 'Austin', state: 'TX' },
        ownerId: 'user_3',
        owner: {
          id: 'user_3',
          username: 'WoodworkMike',
          firstName: 'Mike',
          lastName: 'Thompson',
          rating: 4.9,
          totalTrades: 45,
          avatar: 'M'
        },
        views: 89,
        favorites: 31,
        tags: ['reclaimed', 'oak', 'sustainable'],
        images: [],
        createdAt: '2024-03-14T14:22:00Z',
        updatedAt: '2024-03-14T14:22:00Z'
      },
      {
        id: 'mat_3',
        title: 'Assorted Glass Beads Collection',
        description: 'Large collection of colorful glass beads in various sizes and shapes. Perfect for jewelry making and decorative crafts.',
        category: 'Beads & Jewelry',
        condition: 'Like New',
        pricingType: 'sell',
        price: 28.50,
        quantity: '2 lbs',
        location: { city: 'Denver', state: 'CO' },
        ownerId: 'user_4',
        owner: {
          id: 'user_4',
          username: 'BeadMaster',
          firstName: 'Lisa',
          lastName: 'Chen',
          rating: 4.7,
          totalTrades: 67,
          avatar: 'L'
        },
        views: 156,
        favorites: 45,
        tags: ['glass', 'colorful', 'jewelry'],
        images: [],
        createdAt: '2024-03-13T09:15:00Z',
        updatedAt: '2024-03-13T09:15:00Z'
      },
      {
        id: 'mat_4',
        title: 'Professional Acrylic Paint Set',
        description: 'Complete set of professional-grade acrylic paints with 24 colors. Barely used, perfect for canvas painting and mixed media.',
        category: 'Paint & Pigments',
        condition: 'Like New',
        pricingType: 'both',
        price: 45.00,
        quantity: '24 tubes',
        location: { city: 'Seattle', state: 'WA' },
        ownerId: 'user_5',
        owner: {
          id: 'user_5',
          username: 'ArtisticSoul',
          firstName: 'David',
          lastName: 'Martinez',
          rating: 4.6,
          totalTrades: 12,
          avatar: 'D'
        },
        views: 73,
        favorites: 28,
        tags: ['acrylic', 'professional', 'art'],
        images: [],
        createdAt: '2024-03-12T16:45:00Z',
        updatedAt: '2024-03-12T16:45:00Z'
      }
    ];

    sampleMaterials.forEach(material => {
      this.collections.materials.set(material.id, material);
    });

    // Initialize categories
    const categories = [
      'Fabric & Textiles', 'Wood & Lumber', 'Metal & Wire', 'Beads & Jewelry',
      'Paint & Pigments', 'Paper & Cardboard', 'Leather & Hide', 'Clay & Ceramics',
      'Glass & Crystal', 'Tools & Equipment', 'Electronics', 'Natural Materials'
    ];
    
    categories.forEach((category, index) => {
      this.collections.categories.set(`cat_${index}`, { id: `cat_${index}`, name: category });
    });
  }

  // Simulate network delay
  async delay(ms = 500) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // User operations
  async findUserByEmail(email) {
    await this.delay(300);
    for (let user of this.collections.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  async createUser(userData) {
    await this.delay(500);
    const id = `user_${Date.now()}`;
    const user = {
      id,
      ...userData,
      createdAt: new Date().toISOString(),
      stats: {
        rating: 5.0,
        totalTrades: 0,
        completedTrades: 0,
        points: 100,
        materialsPosted: 0,
        activeMaterials: 0
      }
    };
    this.collections.users.set(id, user);
    return user;
  }

  // Material operations
  async getMaterials(filters = {}) {
    await this.delay(400);
    let materials = Array.from(this.collections.materials.values());
    
    if (filters.category) {
      materials = materials.filter(m => m.category === filters.category);
    }
    if (filters.condition) {
      materials = materials.filter(m => m.condition === filters.condition);
    }
    if (filters.pricingType) {
      materials = materials.filter(m => m.pricingType === filters.pricingType);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      materials = materials.filter(m => 
        m.title.toLowerCase().includes(search) ||
        m.description.toLowerCase().includes(search) ||
        m.tags.some(tag => tag.toLowerCase().includes(search))
      );
    }
    
    return materials.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async createMaterial(materialData, userId) {
    await this.delay(600);
    const id = `mat_${Date.now()}`;
    const user = this.collections.users.get(userId);
    
    const material = {
      id,
      ...materialData,
      ownerId: userId,
      owner: {
        id: userId,
        username: user.username,
        firstName: user.profile.firstName,
        lastName: user.profile.lastName,
        rating: user.stats.rating,
        totalTrades: user.stats.totalTrades,
        avatar: user.profile.avatar || user.profile.firstName.charAt(0)
      },
      views: 0,
      favorites: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.collections.materials.set(id, material);
    
    // Update user stats
    user.stats.materialsPosted += 1;
    user.stats.activeMaterials += 1;
    
    return material;
  }

  async updateMaterial(materialId, updates, userId) {
    await this.delay(400);
    const material = this.collections.materials.get(materialId);
    if (!material || material.ownerId !== userId) {
      throw new Error('Material not found or unauthorized');
    }
    
    const updated = {
      ...material,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    this.collections.materials.set(materialId, updated);
    return updated;
  }

  async deleteMaterial(materialId, userId) {
    await this.delay(300);
    const material = this.collections.materials.get(materialId);
    if (!material || material.ownerId !== userId) {
      throw new Error('Material not found or unauthorized');
    }
    
    this.collections.materials.delete(materialId);
    
    // Update user stats
    const user = this.collections.users.get(userId);
    user.stats.activeMaterials = Math.max(0, user.stats.activeMaterials - 1);
    
    return true;
  }

  // Favorites operations
  async toggleFavorite(materialId, userId) {
    await this.delay(200);
    const key = `${userId}_${materialId}`;
    const exists = this.collections.favorites.has(key);
    
    if (exists) {
      this.collections.favorites.delete(key);
    } else {
      this.collections.favorites.set(key, { userId, materialId, createdAt: new Date().toISOString() });
    }
    
    // Update material favorites count
    const material = this.collections.materials.get(materialId);
    if (material) {
      material.favorites += exists ? -1 : 1;
    }
    
    return !exists;
  }

  async getUserFavorites(userId) {
    await this.delay(300);
    const favorites = [];
    for (let favorite of this.collections.favorites.values()) {
      if (favorite.userId === userId) {
        const material = this.collections.materials.get(favorite.materialId);
        if (material) favorites.push(material);
      }
    }
    return favorites;
  }

  // Analytics
  async incrementViews(materialId) {
    const material = this.collections.materials.get(materialId);
    if (material) {
      material.views += 1;
    }
  }
}

// Initialize mock database
const mockDB = new MockDatabase();

// Simulated API Service
class APIService {
  constructor() {
    this.isOnline = navigator.onLine;
    this.setupConnectionMonitoring();
  }

  setupConnectionMonitoring() {
    window.addEventListener('online', () => { this.isOnline = true; });
    window.addEventListener('offline', () => { this.isOnline = false; });
  }

  async makeRequest(endpoint, options = {}) {
    if (!this.isOnline) {
      throw new Error('No internet connection');
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 200));

    // Simulate occasional network errors
    if (Math.random() < 0.05) {
      throw new Error('Network error');
    }

    return this.handleRequest(endpoint, options);
  }

  async handleRequest(endpoint, options = {}) {
    const { method = 'GET', body, token } = options;

    // Simulate authentication check
    if (endpoint.includes('/auth/me') || endpoint.includes('/materials') && method !== 'GET') {
      if (!token) {
        throw new Error('Authentication required');
      }
    }

    // Route handling
    switch (true) {
      case endpoint === '/auth/login':
        return this.handleLogin(body);
      case endpoint === '/auth/register':
        return this.handleRegister(body);
      case endpoint === '/auth/me':
        return this.handleGetCurrentUser(token);
      case endpoint === '/materials' && method === 'GET':
        return this.handleGetMaterials(options.params);
      case endpoint === '/materials' && method === 'POST':
        return this.handleCreateMaterial(body, token);
      case endpoint.startsWith('/materials/') && method === 'PUT':
        return this.handleUpdateMaterial(endpoint, body, token);
      case endpoint.startsWith('/materials/') && method === 'DELETE':
        return this.handleDeleteMaterial(endpoint, token);
      case endpoint.startsWith('/materials/') && endpoint.includes('/favorite'):
        return this.handleToggleFavorite(endpoint, token);
      case endpoint === '/categories':
        return this.handleGetCategories();
      default:
        throw new Error(`Endpoint not found: ${endpoint}`);
    }
  }

  async handleLogin({ email, password }) {
    const user = await mockDB.findUserByEmail(email);
    if (!user || user.password !== password) {
      throw new Error('Invalid credentials');
    }
    
    const token = `jwt_${user.id}_${Date.now()}`;
    return { user, token };
  }

  async handleRegister(userData) {
    const existingUser = await mockDB.findUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }
    
    const user = await mockDB.createUser(userData);
    const token = `jwt_${user.id}_${Date.now()}`;
    return { user, token };
  }

  async handleGetCurrentUser(token) {
    const userId = this.extractUserIdFromToken(token);
    const user = mockDB.collections.users.get(userId);
    if (!user) throw new Error('User not found');
    return user;
  }

  async handleGetMaterials(params = {}) {
    return mockDB.getMaterials(params);
  }

  async handleCreateMaterial(materialData, token) {
    const userId = this.extractUserIdFromToken(token);
    return mockDB.createMaterial(materialData, userId);
  }

  async handleUpdateMaterial(endpoint, updates, token) {
    const materialId = endpoint.split('/')[2];
    const userId = this.extractUserIdFromToken(token);
    return mockDB.updateMaterial(materialId, updates, userId);
  }

  async handleDeleteMaterial(endpoint, token) {
    const materialId = endpoint.split('/')[2];
    const userId = this.extractUserIdFromToken(token);
    return mockDB.deleteMaterial(materialId, userId);
  }

  async handleToggleFavorite(endpoint, token) {
    const materialId = endpoint.split('/')[2];
    const userId = this.extractUserIdFromToken(token);
    const isFavorited = await mockDB.toggleFavorite(materialId, userId);
    return { isFavorited };
  }

  async handleGetCategories() {
    await mockDB.delay(200);
    return Array.from(mockDB.collections.categories.values());
  }

  extractUserIdFromToken(token) {
    if (!token) throw new Error('Invalid token');
    return token.split('_')[1];
  }
}

const apiService = new APIService();

// Application State Management
const initialState = {
  // Auth state
  isAuthenticated: false,
  user: null,
  token: null,
  
  // App state
  currentPage: 'home',
  loading: false,
  
  // Materials state
  materials: [],
  filteredMaterials: [],
  selectedMaterial: null,
  userFavorites: [],
  
  // UI state
  searchQuery: '',
  selectedCategory: '',
  selectedCondition: '',
  selectedPricingType: '',
  
  // Modal state
  showAuthModal: false,
  showMaterialModal: false,
  showMaterialFormModal: false,
  authMode: 'login',
  
  // Mobile state
  mobileMenuOpen: false,
  
  // Notifications
  notifications: [],
  connectionStatus: 'connected'
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_CURRENT_PAGE':
      return { ...state, currentPage: action.payload, mobileMenuOpen: false };
    
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        showAuthModal: false
      };
    
    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null,
        currentPage: 'home',
        userFavorites: []
      };
    
    case 'SET_MATERIALS':
      return { ...state, materials: action.payload };
    
    case 'ADD_MATERIAL':
      return { 
        ...state, 
        materials: [action.payload, ...state.materials],
        showMaterialFormModal: false
      };
    
    case 'UPDATE_MATERIAL':
      return {
        ...state,
        materials: state.materials.map(m => 
          m.id === action.payload.id ? action.payload : m
        )
      };
    
    case 'DELETE_MATERIAL':
      return {
        ...state,
        materials: state.materials.filter(m => m.id !== action.payload)
      };
    
    case 'SET_SEARCH_FILTERS':
      return { ...state, ...action.payload };
    
    case 'SET_SELECTED_MATERIAL':
      return { ...state, selectedMaterial: action.payload };
    
    case 'SET_MODAL_STATE':
      return { ...state, ...action.payload };
    
    case 'TOGGLE_MOBILE_MENU':
      return { ...state, mobileMenuOpen: !state.mobileMenuOpen };
    
    case 'SET_USER_FAVORITES':
      return { ...state, userFavorites: action.payload };
    
    case 'TOGGLE_FAVORITE':
      const { materialId, isFavorited } = action.payload;
      return {
        ...state,
        userFavorites: isFavorited 
          ? [...state.userFavorites, materialId]
          : state.userFavorites.filter(id => id !== materialId),
        materials: state.materials.map(material =>
          material.id === materialId
            ? { ...material, favorites: material.favorites + (isFavorited ? 1 : -1) }
            : material
        )
      };
    
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [...state.notifications, { ...action.payload, id: Date.now() }]
      };
    
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload)
      };
    
    case 'SET_CONNECTION_STATUS':
      return { ...state, connectionStatus: action.payload };
    
    default:
      return state;
  }
};

// Context
const AppContext = createContext();

// Hook to use context
const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

// App Provider
const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initialize app
  useEffect(() => {
    initializeApp();
    setupConnectionMonitoring();
  }, []);

  // Filter materials when search criteria change
  useEffect(() => {
    const filtered = state.materials.filter(material => {
      const matchesSearch = !state.searchQuery || 
        material.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
        material.description.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
        material.tags.some(tag => tag.toLowerCase().includes(state.searchQuery.toLowerCase()));
      
      const matchesCategory = !state.selectedCategory || material.category === state.selectedCategory;
      const matchesCondition = !state.selectedCondition || material.condition === state.selectedCondition;
      const matchesPricing = !state.selectedPricingType || material.pricingType === state.selectedPricingType;
      
      return matchesSearch && matchesCategory && matchesCondition && matchesPricing;
    });
    
    dispatch({ type: 'SET_MATERIALS', payload: state.materials });
    state.filteredMaterials = filtered;
  }, [state.materials, state.searchQuery, state.selectedCategory, state.selectedCondition, state.selectedPricingType]);

  const initializeApp = async () => {
    try {
      // Check for stored auth token
      const storedToken = localStorage.getItem('craftmarket_token');
      const storedUser = localStorage.getItem('craftmarket_user');
      
      if (storedToken && storedUser) {
        try {
          const user = await apiService.makeRequest('/auth/me', { token: storedToken });
          dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token: storedToken } });
          await loadUserFavorites(user.id);
        } catch (error) {
          localStorage.removeItem('craftmarket_token');
          localStorage.removeItem('craftmarket_user');
        }
      }
      
      // Load materials
      await loadMaterials();
      
    } catch (error) {
      showNotification('Failed to initialize app', 'error');
    }
  };

  const setupConnectionMonitoring = () => {
    const updateConnectionStatus = () => {
      dispatch({ 
        type: 'SET_CONNECTION_STATUS', 
        payload: navigator.onLine ? 'connected' : 'disconnected' 
      });
    };
    
    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);
    
    return () => {
      window.removeEventListener('online', updateConnectionStatus);
      window.removeEventListener('offline', updateConnectionStatus);
    };
  };

  const showNotification = (message, type = 'info') => {
    dispatch({ 
      type: 'ADD_NOTIFICATION', 
      payload: { message, type } 
    });
    
    setTimeout(() => {
      dispatch({ type: 'REMOVE_NOTIFICATION', payload: Date.now() });
    }, 4000);
  };

  const loadMaterials = async (filters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const materials = await apiService.makeRequest('/materials', { params: filters });
      dispatch({ type: 'SET_MATERIALS', payload: materials });
    } catch (error) {
      showNotification('Failed to load materials', 'error');
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadUserFavorites = async (userId) => {
    try {
      const favorites = await mockDB.getUserFavorites(userId);
      dispatch({ type: 'SET_USER_FAVORITES', payload: favorites.map(f => f.id) });
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };

  const login = async (credentials) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await apiService.makeRequest('/auth/login', {
        method: 'POST',
        body: credentials
      });
      
      // Store auth data
      localStorage.setItem('craftmarket_token', response.token);
      localStorage.setItem('craftmarket_user', JSON.stringify(response.user));
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: response });
      await loadUserFavorites(response.user.id);
      showNotification('Login successful!', 'success');
      
    } catch (error) {
      showNotification(error.message || 'Login failed', 'error');
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const register = async (userData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await apiService.makeRequest('/auth/register', {
        method: 'POST',
        body: userData
      });
      
      // Store auth data
      localStorage.setItem('craftmarket_token', response.token);
      localStorage.setItem('craftmarket_user', JSON.stringify(response.user));
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: response });
      showNotification('Registration successful!', 'success');
      
    } catch (error) {
      showNotification(error.message || 'Registration failed', 'error');
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = () => {
    localStorage.removeItem('craftmarket_token');
    localStorage.removeItem('craftmarket_user');
    dispatch({ type: 'LOGOUT' });
    showNotification('Logged out successfully', 'info');
  };

  const createMaterial = async (materialData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const material = await apiService.makeRequest('/materials', {
        method: 'POST',
        body: materialData,
        token: state.token
      });
      
      dispatch({ type: 'ADD_MATERIAL', payload: material });
      showNotification('Material posted successfully!', 'success');
      return material;
      
    } catch (error) {
      showNotification(error.message || 'Failed to post material', 'error');
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const toggleFavorite = async (materialId) => {
    if (!state.isAuthenticated) {
      dispatch({ type: 'SET_MODAL_STATE', payload: { showAuthModal: true, authMode: 'login' } });
      return;
    }

    try {
      const response = await apiService.makeRequest(`/materials/${materialId}/favorite`, {
        method: 'POST',
        token: state.token
      });
      
      dispatch({ type: 'TOGGLE_FAVORITE', payload: { materialId, isFavorited: response.isFavorited } });
      showNotification(
        response.isFavorited ? 'Added to favorites!' : 'Removed from favorites!', 
        'success'
      );
      
    } catch (error) {
      showNotification('Failed to update favorites', 'error');
    }
  };

  const incrementViews = async (materialId) => {
    await mockDB.incrementViews(materialId);
    // Update local state
    dispatch({
      type: 'UPDATE_MATERIAL',
      payload: {
        ...state.materials.find(m => m.id === materialId),
        views: state.materials.find(m => m.id === materialId)?.views + 1 || 1
      }
    });
  };

  const value = {
    state,
    dispatch,
    
    // Auth methods
    login,
    register,
    logout,
    
    // Material methods
    loadMaterials,
    createMaterial,
    toggleFavorite,
    incrementViews,
    
    // Utility methods
    showNotification
  };

  return React.createElement(AppContext.Provider, { value }, children);
};

// Toast Notifications Component
const ToastNotifications = () => {
  const { state, dispatch } = useApp();

  useEffect(() => {
    state.notifications.forEach(notification => {
      setTimeout(() => {
        dispatch({ type: 'REMOVE_NOTIFICATION', payload: notification.id });
      }, 4000);
    });
  }, [state.notifications]);

  if (state.notifications.length === 0) return null;

  return React.createElement('div', { className: 'toast-container' },
    state.notifications.map(notification =>
      React.createElement('div', {
        key: notification.id,
        className: `toast ${notification.type}`
      }, notification.message)
    )
  );
};

// Connection Status Indicator
const ConnectionStatus = () => {
  const { state } = useApp();

  return React.createElement('div', {
    className: `connection-status ${state.connectionStatus}`
  },
    state.connectionStatus === 'connected' ? '🟢 Online' : '🔴 Offline'
  );
};

// Header Component
const Header = () => {
  const { state, dispatch, logout } = useApp();

  const handleAuthClick = (mode) => {
    dispatch({ 
      type: 'SET_MODAL_STATE', 
      payload: { showAuthModal: true, authMode: mode }
    });
  };

  const handleNavClick = (page) => {
    dispatch({ type: 'SET_CURRENT_PAGE', payload: page });
  };

  return React.createElement('header', { className: 'header' },
    React.createElement('div', { className: 'header-content' },
      React.createElement('a', {
        href: '#',
        className: 'logo',
        onClick: (e) => { e.preventDefault(); handleNavClick('home'); }
      }, '🎨 CraftMarket'),
      
      React.createElement('nav', { className: 'nav-menu' },
        React.createElement('a', {
          href: '#',
          className: `nav-link ${state.currentPage === 'home' ? 'active' : ''}`,
          onClick: (e) => { e.preventDefault(); handleNavClick('home'); }
        }, 'Home'),
        
        React.createElement('a', {
          href: '#',
          className: `nav-link ${state.currentPage === 'materials' ? 'active' : ''}`,
          onClick: (e) => { e.preventDefault(); handleNavClick('materials'); }
        }, 'Materials'),
        
        state.isAuthenticated ? [
          React.createElement('a', {
            key: 'dashboard',
            href: '#',
            className: `nav-link ${state.currentPage === 'dashboard' ? 'active' : ''}`,
            onClick: (e) => { e.preventDefault(); handleNavClick('dashboard'); }
          }, 'Dashboard'),
          
          React.createElement('span', {
            key: 'welcome',
            className: 'nav-link'
          }, `Welcome, ${state.user?.profile?.firstName || 'User'}!`),
          
          React.createElement('button', {
            key: 'logout',
            className: 'btn btn--sm btn--outline',
            onClick: logout
          }, 'Logout')
        ] : [
          React.createElement('button', {
            key: 'login',
            className: 'btn btn--sm btn--outline',
            onClick: () => handleAuthClick('login')
          }, 'Login'),
          
          React.createElement('button', {
            key: 'register',
            className: 'btn btn--sm btn--primary',
            onClick: () => handleAuthClick('register')
          }, 'Register')
        ]
      ),
      
      React.createElement('button', {
        className: 'mobile-menu-toggle',
        onClick: () => dispatch({ type: 'TOGGLE_MOBILE_MENU' })
      }, '☰'),
      
      state.mobileMenuOpen && React.createElement('nav', { className: 'mobile-menu open' },
        React.createElement('a', {
          href: '#',
          className: 'mobile-nav-link',
          onClick: (e) => { e.preventDefault(); handleNavClick('home'); }
        }, 'Home'),
        
        React.createElement('a', {
          href: '#',
          className: 'mobile-nav-link',
          onClick: (e) => { e.preventDefault(); handleNavClick('materials'); }
        }, 'Materials'),
        
        state.isAuthenticated ? [
          React.createElement('a', {
            key: 'dashboard-mobile',
            href: '#',
            className: 'mobile-nav-link',
            onClick: (e) => { e.preventDefault(); handleNavClick('dashboard'); }
          }, 'Dashboard'),
          
          React.createElement('a', {
            key: 'logout-mobile',
            href: '#',
            className: 'mobile-nav-link',
            onClick: (e) => { e.preventDefault(); logout(); }
          }, 'Logout')
        ] : [
          React.createElement('a', {
            key: 'login-mobile',
            href: '#',
            className: 'mobile-nav-link',
            onClick: (e) => { e.preventDefault(); handleAuthClick('login'); }
          }, 'Login'),
          
          React.createElement('a', {
            key: 'register-mobile',
            href: '#',
            className: 'mobile-nav-link',
            onClick: (e) => { e.preventDefault(); handleAuthClick('register'); }
          }, 'Register')
        ]
      )
    )
  );
};

// HomePage Component
const HomePage = () => {
  const { state, dispatch } = useApp();

  const handleGetStarted = () => {
    if (state.isAuthenticated) {
      dispatch({ type: 'SET_CURRENT_PAGE', payload: 'materials' });
    } else {
      dispatch({ 
        type: 'SET_MODAL_STATE', 
        payload: { showAuthModal: true, authMode: 'register' }
      });
    }
  };

  return React.createElement('div', { className: 'hero' },
    React.createElement('div', { className: 'container' },
      React.createElement('h1', { className: 'hero-title' }, 
        'Trade Craft Materials with Fellow Creators'
      ),
      React.createElement('p', { className: 'hero-subtitle' },
        'Connect with a community of crafters to trade, sell, and find unique materials for your creative projects. Sustainable crafting through sharing.'
      ),
      React.createElement('div', { className: 'hero-buttons' },
        React.createElement('button', {
          className: 'btn btn--primary btn--lg',
          onClick: handleGetStarted
        }, 'Get Started'),
        
        React.createElement('button', {
          className: 'btn btn--outline btn--lg',
          onClick: () => dispatch({ type: 'SET_CURRENT_PAGE', payload: 'materials' })
        }, 'Browse Materials')
      )
    ),
    
    React.createElement('div', { 
      className: 'container', 
      style: { marginTop: '3rem' }
    },
      React.createElement('div', { className: 'materials-grid' },
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card__body' },
            React.createElement('h3', {
              style: { color: 'var(--craft-brown)', marginBottom: '1rem' }
            }, '🧵 Trade Materials'),
            React.createElement('p', null,
              'Exchange materials you no longer need for items perfect for your next project.'
            )
          )
        ),
        
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card__body' },
            React.createElement('h3', {
              style: { color: 'var(--craft-brown)', marginBottom: '1rem' }
            }, '🌱 Sustainable Crafting'),
            React.createElement('p', null,
              'Reduce waste by giving materials a second life in other creators\' hands.'
            )
          )
        ),
        
        React.createElement('div', { className: 'card' },
          React.createElement('div', { className: 'card__body' },
            React.createElement('h3', {
              style: { color: 'var(--craft-brown)', marginBottom: '1rem' }
            }, '👥 Connect with Crafters'),
            React.createElement('p', null,
              'Build relationships with fellow creators and discover new techniques.'
            )
          )
        )
      )
    )
  );
};

// Material Card Component
const MaterialCard = ({ material }) => {
  const { state, dispatch, toggleFavorite, incrementViews } = useApp();
  
  const isFavorited = state.userFavorites.includes(material.id);
  
  const handleCardClick = () => {
    incrementViews(material.id);
    dispatch({ type: 'SET_SELECTED_MATERIAL', payload: material });
    dispatch({ type: 'SET_MODAL_STATE', payload: { showMaterialModal: true } });
  };

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    toggleFavorite(material.id);
  };

  const getPriceDisplay = () => {
    if (material.pricingType === 'free') return 'Free';
    if (material.pricingType === 'trade') return 'Trade Only';
    if (material.pricingType === 'sell') return `$${material.price}`;
    return `$${material.price} or Trade`;
  };

  return React.createElement('div', {
    className: 'material-card',
    onClick: handleCardClick
  },
    React.createElement('div', { className: 'material-image' },
      material.category.split(' ')[0].charAt(0).toUpperCase()
    ),
    
    React.createElement('div', { className: 'material-content' },
      React.createElement('div', {
        style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }
      },
        React.createElement('h3', { className: 'material-title' }, material.title),
        React.createElement('button', {
          className: `favorite-btn ${isFavorited ? 'favorited' : ''}`,
          onClick: handleFavoriteClick,
          'aria-label': 'Add to favorites'
        }, isFavorited ? '❤️' : '🤍')
      ),
      
      React.createElement('p', { className: 'material-description' }, material.description),
      
      React.createElement('div', { className: 'material-meta' },
        React.createElement('span', { className: 'status status--info' }, material.condition),
        React.createElement('span', null, material.quantity)
      ),
      
      React.createElement('div', { className: 'material-price' }, getPriceDisplay()),
      
      React.createElement('div', { className: 'material-owner' },
        React.createElement('div', { className: 'owner-avatar' },
          material.owner.avatar || material.owner.firstName?.charAt(0) || 'U'
        ),
        React.createElement('div', { className: 'owner-info' },
          React.createElement('div', { className: 'owner-name' }, material.owner.username),
          React.createElement('div', { className: 'owner-rating' },
            `⭐ ${material.owner.rating} (${material.owner.totalTrades} trades)`
          )
        )
      ),
      
      React.createElement('div', {
        style: {
          marginTop: '0.5rem',
          fontSize: 'var(--font-size-xs)',
          color: 'var(--color-text-secondary)'
        }
      }, `${material.views} views • ${material.location.city}, ${material.location.state}`)
    )
  );
};

// Search Filter Bar Component
const SearchFilterBar = () => {
  const { state, dispatch } = useApp();

  const categories = [
    'Fabric & Textiles', 'Wood & Lumber', 'Metal & Wire', 'Beads & Jewelry',
    'Paint & Pigments', 'Paper & Cardboard', 'Leather & Hide', 'Clay & Ceramics',
    'Glass & Crystal', 'Tools & Equipment', 'Electronics', 'Natural Materials'
  ];
  
  const conditions = ['New', 'Like New', 'Good', 'Fair', 'Poor'];
  
  const pricingTypes = [
    { value: 'free', label: 'Free' },
    { value: 'trade', label: 'Trade Only' },
    { value: 'sell', label: 'For Sale' },
    { value: 'both', label: 'Trade or Sell' }
  ];

  const clearFilters = () => {
    dispatch({
      type: 'SET_SEARCH_FILTERS',
      payload: {
        searchQuery: '',
        selectedCategory: '',
        selectedCondition: '',
        selectedPricingType: ''
      }
    });
  };

  return React.createElement('div', { className: 'search-filter-bar' },
    React.createElement('div', { className: 'search-row' },
      React.createElement('input', {
        type: 'text',
        placeholder: 'Search materials, tags, or descriptions...',
        className: 'form-control search-input',
        value: state.searchQuery,
        onChange: (e) => dispatch({
          type: 'SET_SEARCH_FILTERS',
          payload: { searchQuery: e.target.value }
        })
      }),
      
      React.createElement('button', {
        className: 'btn btn--outline',
        onClick: clearFilters
      }, 'Clear Filters')
    ),
    
    React.createElement('div', { className: 'filter-row' },
      React.createElement('select', {
        className: 'form-control',
        value: state.selectedCategory,
        onChange: (e) => dispatch({
          type: 'SET_SEARCH_FILTERS',
          payload: { selectedCategory: e.target.value }
        })
      },
        React.createElement('option', { value: '' }, 'All Categories'),
        ...categories.map(category =>
          React.createElement('option', { key: category, value: category }, category)
        )
      ),
      
      React.createElement('select', {
        className: 'form-control',
        value: state.selectedCondition,
        onChange: (e) => dispatch({
          type: 'SET_SEARCH_FILTERS',
          payload: { selectedCondition: e.target.value }
        })
      },
        React.createElement('option', { value: '' }, 'All Conditions'),
        ...conditions.map(condition =>
          React.createElement('option', { key: condition, value: condition }, condition)
        )
      ),
      
      React.createElement('select', {
        className: 'form-control',
        value: state.selectedPricingType,
        onChange: (e) => dispatch({
          type: 'SET_SEARCH_FILTERS',
          payload: { selectedPricingType: e.target.value }
        })
      },
        React.createElement('option', { value: '' }, 'All Pricing Types'),
        ...pricingTypes.map(type =>
          React.createElement('option', { key: type.value, value: type.value }, type.label)
        )
      )
    )
  );
};

// Loading Spinner Component
const LoadingSpinner = () => {
  return React.createElement('div', { className: 'loading-spinner' });
};

// Materials Page Component
const MaterialsPage = () => {
  const { state, dispatch } = useApp();

  const handleAddMaterial = () => {
    if (!state.isAuthenticated) {
      dispatch({
        type: 'SET_MODAL_STATE',
        payload: { showAuthModal: true, authMode: 'login' }
      });
    } else {
      dispatch({
        type: 'SET_MODAL_STATE',
        payload: { showMaterialFormModal: true }
      });
    }
  };

  return React.createElement('div', { className: 'container main-content' },
    React.createElement('div', {
      style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }
    },
      React.createElement('h2', {
        style: { color: 'var(--craft-brown)', margin: 0 }
      }, 'Browse Materials'),
      
      React.createElement('button', {
        className: 'btn btn--primary',
        onClick: handleAddMaterial
      }, '+ Post Material')
    ),
    
    React.createElement(SearchFilterBar),
    
    state.loading ? React.createElement(LoadingSpinner) :
      state.filteredMaterials?.length > 0 ?
        React.createElement('div', { className: 'materials-grid' },
          ...state.filteredMaterials.map(material =>
            React.createElement(MaterialCard, { key: material.id, material })
          )
        ) :
        React.createElement('div', {
          style: {
            textAlign: 'center',
            padding: '3rem',
            color: 'var(--color-text-secondary)'
          }
        },
          React.createElement('h3', null, 'No materials found'),
          React.createElement('p', null, 'Try adjusting your search or filter criteria.')
        )
  );
};

// Dashboard Component
const Dashboard = () => {
  const { state } = useApp();
  
  const userMaterials = state.materials.filter(material => 
    material.ownerId === state.user?.id
  );
  
  const favoritedMaterials = state.materials.filter(material =>
    state.userFavorites.includes(material.id)
  );

  return React.createElement('div', { className: 'container main-content' },
    React.createElement('h2', {
      style: { marginBottom: '2rem', color: 'var(--craft-brown)' }
    }, `Welcome back, ${state.user?.profile?.firstName || 'User'}!`),
    
    // User Profile Card
    React.createElement('div', { className: 'user-profile-card' },
      React.createElement('div', { className: 'user-profile-header' },
        React.createElement('div', { className: 'user-profile-avatar' },
          state.user?.profile?.avatar || state.user?.profile?.firstName?.charAt(0) || 'U'
        ),
        React.createElement('div', { className: 'user-profile-info' },
          React.createElement('h3', null, 
            `${state.user?.profile?.firstName || ''} ${state.user?.profile?.lastName || ''}`
          ),
          React.createElement('div', { className: 'user-profile-meta' },
            state.user?.profile?.bio || 'Craft enthusiast'
          ),
          React.createElement('div', { className: 'user-profile-meta' },
            `📍 ${state.user?.profile?.location?.city || 'Unknown'}, ${state.user?.profile?.location?.state || ''}`
          )
        )
      ),
      
      React.createElement('div', { className: 'user-profile-stats' },
        React.createElement('div', { className: 'user-stat' },
          React.createElement('div', { className: 'user-stat-value' }, state.user?.stats?.rating || '5.0'),
          React.createElement('div', { className: 'user-stat-label' }, 'Rating')
        ),
        React.createElement('div', { className: 'user-stat' },
          React.createElement('div', { className: 'user-stat-value' }, state.user?.stats?.totalTrades || '0'),
          React.createElement('div', { className: 'user-stat-label' }, 'Trades')
        ),
        React.createElement('div', { className: 'user-stat' },
          React.createElement('div', { className: 'user-stat-value' }, state.user?.stats?.points || '0'),
          React.createElement('div', { className: 'user-stat-label' }, 'Points')
        ),
        React.createElement('div', { className: 'user-stat' },
          React.createElement('div', { className: 'user-stat-value' }, state.userFavorites.length),
          React.createElement('div', { className: 'user-stat-label' }, 'Favorites')
        )
      )
    ),
    
    // Statistics Grid
    React.createElement('div', { className: 'dashboard-grid' },
      React.createElement('div', { className: 'stat-card' },
        React.createElement('div', { className: 'stat-value' }, userMaterials.length),
        React.createElement('div', { className: 'stat-label' }, 'Your Materials')
      ),
      React.createElement('div', { className: 'stat-card' },
        React.createElement('div', { className: 'stat-value' }, 
          userMaterials.reduce((sum, m) => sum + m.views, 0)
        ),
        React.createElement('div', { className: 'stat-label' }, 'Total Views')
      ),
      React.createElement('div', { className: 'stat-card' },
        React.createElement('div', { className: 'stat-value' },
          userMaterials.reduce((sum, m) => sum + m.favorites, 0)
        ),
        React.createElement('div', { className: 'stat-label' }, 'Total Favorites')
      ),
      React.createElement('div', { className: 'stat-card' },
        React.createElement('div', { className: 'stat-value' }, state.user?.stats?.activeMaterials || '0'),
        React.createElement('div', { className: 'stat-label' }, 'Active Materials')
      )
    ),
    
    // Favorites Section
    React.createElement('div', { style: { marginBottom: '2rem' } },
      React.createElement('h3', {
        style: { color: 'var(--craft-brown)', marginBottom: '1rem' }
      }, 'Your Favorites'),
      
      favoritedMaterials.length > 0 ?
        React.createElement('div', { className: 'materials-grid' },
          ...favoritedMaterials.slice(0, 6).map(material =>
            React.createElement(MaterialCard, { key: material.id, material })
          )
        ) :
        React.createElement('p', {
          style: { color: 'var(--color-text-secondary)' }
        }, 'You haven\'t favorited any materials yet. Start browsing to find materials you love!')
    ),
    
    // Your Materials Section
    React.createElement('div', null,
      React.createElement('h3', {
        style: { color: 'var(--craft-brown)', marginBottom: '1rem' }
      }, 'Your Materials'),
      
      userMaterials.length > 0 ?
        React.createElement('div', { className: 'materials-grid' },
          ...userMaterials.map(material =>
            React.createElement(MaterialCard, { key: material.id, material })
          )
        ) :
        React.createElement('p', {
          style: { color: 'var(--color-text-secondary)' }
        }, 'You haven\'t posted any materials yet. Share your craft materials with the community!')
    )
  );
};

// Material Modal Component
const MaterialModal = () => {
  const { state, dispatch, showNotification, toggleFavorite } = useApp();

  if (!state.showMaterialModal || !state.selectedMaterial) return null;

  const material = state.selectedMaterial;
  const isFavorited = state.userFavorites.includes(material.id);

  const getPriceDisplay = () => {
    if (material.pricingType === 'free') return 'Free';
    if (material.pricingType === 'trade') return 'Trade Only';
    if (material.pricingType === 'sell') return `$${material.price}`;
    return `$${material.price} or Trade`;
  };

  const handleContactClick = () => {
    if (!state.isAuthenticated) {
      dispatch({ type: 'SET_MODAL_STATE', payload: { showAuthModal: true, authMode: 'login', showMaterialModal: false } });
    } else {
      showNotification('Contact feature would integrate with real messaging system!', 'info');
    }
  };

  const handleClose = () => {
    dispatch({ type: 'SET_MODAL_STATE', payload: { showMaterialModal: false } });
  };

  return React.createElement('div', {
    className: 'modal-overlay',
    onClick: handleClose
  },
    React.createElement('div', {
      className: 'modal-content',
      onClick: (e) => e.stopPropagation()
    },
      React.createElement('div', { className: 'modal-header' },
        React.createElement('h2', { className: 'modal-title' }, material.title),
        React.createElement('div', { style: { display: 'flex', gap: '1rem', alignItems: 'center' } },
          React.createElement('button', {
            className: `favorite-btn ${isFavorited ? 'favorited' : ''}`,
            onClick: (e) => {
              e.stopPropagation();
              toggleFavorite(material.id);
            }
          }, isFavorited ? '❤️' : '🤍'),
          React.createElement('button', {
            className: 'modal-close',
            onClick: handleClose
          }, '×')
        )
      ),
      
      React.createElement('div', {
        className: 'material-image',
        style: { height: '250px', marginBottom: '1rem' }
      }, material.category.split(' ')[0].charAt(0).toUpperCase()),
      
      React.createElement('p', { style: { marginBottom: '1rem' } }, material.description),
      
      // Tags
      material.tags && material.tags.length > 0 && React.createElement('div', {
        style: { marginBottom: '1rem' }
      },
        React.createElement('strong', null, 'Tags: '),
        React.createElement('div', {
          style: { display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }
        },
          ...material.tags.map(tag =>
            React.createElement('span', {
              key: tag,
              className: 'status status--info',
              style: { fontSize: 'var(--font-size-xs)' }
            }, `#${tag}`)
          )
        )
      ),
      
      React.createElement('div', {
        style: {
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1rem',
          marginBottom: '1rem'
        }
      },
        React.createElement('div', null,
          React.createElement('strong', null, 'Category: '),
          material.category
        ),
        React.createElement('div', null,
          React.createElement('strong', null, 'Condition: '),
          material.condition
        ),
        React.createElement('div', null,
          React.createElement('strong', null, 'Quantity: '),
          material.quantity
        ),
        React.createElement('div', null,
          React.createElement('strong', null, 'Location: '),
          `${material.location.city}, ${material.location.state}`
        )
      ),
      
      React.createElement('div', {
        style: {
          fontSize: 'var(--font-size-xl)',
          fontWeight: 'var(--font-weight-bold)',
          color: 'var(--craft-brown)',
          marginBottom: '1rem'
        }
      }, getPriceDisplay()),
      
      React.createElement('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '1rem',
          padding: '1rem',
          backgroundColor: 'var(--color-secondary)',
          borderRadius: 'var(--radius-base)'
        }
      },
        React.createElement('div', {
          className: 'owner-avatar',
          style: { width: '50px', height: '50px' }
        }, material.owner.avatar || material.owner.firstName?.charAt(0) || 'U'),
        
        React.createElement('div', null,
          React.createElement('div', {
            style: { fontWeight: 'var(--font-weight-semibold)' }
          }, material.owner.username),
          React.createElement('div', {
            style: {
              fontSize: 'var(--font-size-sm)',
              color: 'var(--color-text-secondary)'
            }
          }, `⭐ ${material.owner.rating} rating • ${material.owner.totalTrades} trades`)
        )
      ),
      
      React.createElement('div', {
        style: { display: 'flex', gap: '1rem', justifyContent: 'flex-end' }
      },
        React.createElement('button', {
          className: 'btn btn--outline',
          onClick: handleClose
        }, 'Close'),
        
        React.createElement('button', {
          className: 'btn btn--primary',
          onClick: handleContactClick
        }, state.isAuthenticated ? 'Contact Owner' : 'Login to Contact')
      )
    )
  );
};

// Material Form Modal Component
const MaterialFormModal = () => {
  const { state, dispatch, createMaterial } = useApp();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    condition: 'New',
    pricingType: 'sell',
    price: '',
    quantity: '',
    tags: [],
    location: {
      city: state.user?.profile?.location?.city || '',
      state: state.user?.profile?.location?.state || ''
    }
  });
  const [newTag, setNewTag] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!state.showMaterialFormModal) return null;

  const categories = [
    'Fabric & Textiles', 'Wood & Lumber', 'Metal & Wire', 'Beads & Jewelry',
    'Paint & Pigments', 'Paper & Cardboard', 'Leather & Hide', 'Clay & Ceramics',
    'Glass & Crystal', 'Tools & Equipment', 'Electronics', 'Natural Materials'
  ];
  
  const conditions = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.quantity.trim()) newErrors.quantity = 'Quantity is required';
    if (!formData.location.city.trim()) newErrors.city = 'City is required';
    if (!formData.location.state.trim()) newErrors.state = 'State is required';
    
    if (formData.pricingType === 'sell' || formData.pricingType === 'both') {
      if (!formData.price || isNaN(formData.price) || parseFloat(formData.price) <= 0) {
        newErrors.price = 'Valid price is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const materialData = {
        ...formData,
        price: formData.price ? parseFloat(formData.price) : undefined
      };
      
      await createMaterial(materialData);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        category: '',
        condition: 'New',
        pricingType: 'sell',
        price: '',
        quantity: '',
        tags: [],
        location: {
          city: state.user?.profile?.location?.city || '',
          state: state.user?.profile?.location?.state || ''
        }
      });
      
    } catch (error) {
      // Error handled by createMaterial
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    dispatch({ type: 'SET_MODAL_STATE', payload: { showMaterialFormModal: false } });
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  return React.createElement('div', {
    className: 'modal-overlay',
    onClick: handleClose
  },
    React.createElement('div', {
      className: 'modal-content',
      style: { maxWidth: '600px' },
      onClick: (e) => e.stopPropagation()
    },
      React.createElement('div', { className: 'modal-header' },
        React.createElement('h2', { className: 'modal-title' }, 'Post New Material'),
        React.createElement('button', {
          className: 'modal-close',
          onClick: handleClose
        }, '×')
      ),
      
      React.createElement('form', { onSubmit: handleSubmit, className: 'material-form' },
        // Title
        React.createElement('div', { className: `form-group ${errors.title ? 'has-error' : ''}` },
          React.createElement('label', { className: 'form-label' }, 'Title *'),
          React.createElement('input', {
            type: 'text',
            className: 'form-control',
            value: formData.title,
            onChange: (e) => setFormData(prev => ({ ...prev, title: e.target.value })),
            placeholder: 'Enter material title'
          }),
          errors.title && React.createElement('div', { className: 'form-error' }, errors.title)
        ),
        
        // Description
        React.createElement('div', { className: `form-group ${errors.description ? 'has-error' : ''}` },
          React.createElement('label', { className: 'form-label' }, 'Description *'),
          React.createElement('textarea', {
            className: 'form-control',
            rows: 3,
            value: formData.description,
            onChange: (e) => setFormData(prev => ({ ...prev, description: e.target.value })),
            placeholder: 'Describe your material in detail'
          }),
          errors.description && React.createElement('div', { className: 'form-error' }, errors.description)
        ),
        
        // Category and Condition
        React.createElement('div', { className: 'form-row' },
          React.createElement('div', { className: `form-group ${errors.category ? 'has-error' : ''}` },
            React.createElement('label', { className: 'form-label' }, 'Category *'),
            React.createElement('select', {
              className: 'form-control',
              value: formData.category,
              onChange: (e) => setFormData(prev => ({ ...prev, category: e.target.value }))
            },
              React.createElement('option', { value: '' }, 'Select category'),
              ...categories.map(category =>
                React.createElement('option', { key: category, value: category }, category)
              )
            ),
            errors.category && React.createElement('div', { className: 'form-error' }, errors.category)
          ),
          
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { className: 'form-label' }, 'Condition'),
            React.createElement('select', {
              className: 'form-control',
              value: formData.condition,
              onChange: (e) => setFormData(prev => ({ ...prev, condition: e.target.value }))
            },
              ...conditions.map(condition =>
                React.createElement('option', { key: condition, value: condition }, condition)
              )
            )
          )
        ),
        
        // Pricing Type and Price
        React.createElement('div', { className: 'form-row' },
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { className: 'form-label' }, 'Pricing Type'),
            React.createElement('select', {
              className: 'form-control',
              value: formData.pricingType,
              onChange: (e) => setFormData(prev => ({ ...prev, pricingType: e.target.value }))
            },
              React.createElement('option', { value: 'free' }, 'Free'),
              React.createElement('option', { value: 'trade' }, 'Trade Only'),
              React.createElement('option', { value: 'sell' }, 'For Sale'),
              React.createElement('option', { value: 'both' }, 'Trade or Sell')
            )
          ),
          
          (formData.pricingType === 'sell' || formData.pricingType === 'both') &&
          React.createElement('div', { className: `form-group ${errors.price ? 'has-error' : ''}` },
            React.createElement('label', { className: 'form-label' }, 'Price ($) *'),
            React.createElement('input', {
              type: 'number',
              step: '0.01',
              className: 'form-control',
              value: formData.price,
              onChange: (e) => setFormData(prev => ({ ...prev, price: e.target.value })),
              placeholder: '0.00'
            }),
            errors.price && React.createElement('div', { className: 'form-error' }, errors.price)
          )
        ),
        
        // Quantity
        React.createElement('div', { className: `form-group ${errors.quantity ? 'has-error' : ''}` },
          React.createElement('label', { className: 'form-label' }, 'Quantity *'),
          React.createElement('input', {
            type: 'text',
            className: 'form-control',
            value: formData.quantity,
            onChange: (e) => setFormData(prev => ({ ...prev, quantity: e.target.value })),
            placeholder: 'e.g., 5 yards, 2 lbs, 10 pieces'
          }),
          errors.quantity && React.createElement('div', { className: 'form-error' }, errors.quantity)
        ),
        
        // Location
        React.createElement('div', { className: 'form-row' },
          React.createElement('div', { className: `form-group ${errors.city ? 'has-error' : ''}` },
            React.createElement('label', { className: 'form-label' }, 'City *'),
            React.createElement('input', {
              type: 'text',
              className: 'form-control',
              value: formData.location.city,
              onChange: (e) => setFormData(prev => ({
                ...prev,
                location: { ...prev.location, city: e.target.value }
              })),
              placeholder: 'City'
            }),
            errors.city && React.createElement('div', { className: 'form-error' }, errors.city)
          ),
          
          React.createElement('div', { className: `form-group ${errors.state ? 'has-error' : ''}` },
            React.createElement('label', { className: 'form-label' }, 'State *'),
            React.createElement('input', {
              type: 'text',
              className: 'form-control',
              value: formData.location.state,
              onChange: (e) => setFormData(prev => ({
                ...prev,
                location: { ...prev.location, state: e.target.value }
              })),
              placeholder: 'State'
            }),
            errors.state && React.createElement('div', { className: 'form-error' }, errors.state)
          )
        ),
        
        // Tags
        React.createElement('div', { className: 'form-group' },
          React.createElement('label', { className: 'form-label' }, 'Tags'),
          React.createElement('div', { className: 'tag-input' },
            ...formData.tags.map(tag =>
              React.createElement('span', { key: tag, className: 'tag-item' },
                tag,
                React.createElement('button', {
                  type: 'button',
                  className: 'tag-remove',
                  onClick: () => removeTag(tag)
                }, '×')
              )
            ),
            React.createElement('input', {
              type: 'text',
              value: newTag,
              onChange: (e) => setNewTag(e.target.value),
              onKeyPress: (e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              },
              placeholder: 'Add tags...'
            })
          ),
          React.createElement('div', {
            style: { fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }
          }, 'Press Enter to add tags')
        ),
        
        // Submit buttons
        React.createElement('div', {
          style: { display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }
        },
          React.createElement('button', {
            type: 'button',
            className: 'btn btn--outline',
            onClick: handleClose,
            disabled: isSubmitting
          }, 'Cancel'),
          
          React.createElement('button', {
            type: 'submit',
            className: 'btn btn--primary',
            disabled: isSubmitting
          }, isSubmitting ? 'Posting...' : 'Post Material')
        )
      )
    )
  );
};

// Auth Modal Component
const AuthModal = () => {
  const { state, dispatch, login, register } = useApp();
  const [formData, setFormData] = useState({
    email: 'demo@craftmarket.com',
    password: 'password123',
    firstName: '',
    lastName: '',
    username: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!state.showAuthModal) return null;

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (state.authMode === 'register') {
      if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
      if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
      if (!formData.username.trim()) newErrors.username = 'Username is required';
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      if (state.authMode === 'login') {
        await login({
          email: formData.email,
          password: formData.password
        });
      } else {
        await register({
          email: formData.email,
          password: formData.password,
          username: formData.username,
          profile: {
            firstName: formData.firstName,
            lastName: formData.lastName,
            avatar: formData.firstName.charAt(0).toUpperCase()
          }
        });
      }
    } catch (error) {
      // Error handled by login/register functions
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    dispatch({ type: 'SET_MODAL_STATE', payload: { showAuthModal: false } });
    setErrors({});
  };

  const switchMode = () => {
    dispatch({
      type: 'SET_MODAL_STATE',
      payload: { authMode: state.authMode === 'login' ? 'register' : 'login' }
    });
    setErrors({});
  };

  return React.createElement('div', {
    className: 'modal-overlay',
    onClick: handleClose
  },
    React.createElement('div', {
      className: 'modal-content',
      onClick: (e) => e.stopPropagation()
    },
      React.createElement('div', { className: 'modal-header' },
        React.createElement('h2', { className: 'modal-title' },
          state.authMode === 'login' ? 'Login to CraftMarket' : 'Join CraftMarket'
        ),
        React.createElement('button', {
          className: 'modal-close',
          onClick: handleClose
        }, '×')
      ),
      
      React.createElement('form', { onSubmit: handleSubmit },
        state.authMode === 'register' && [
          React.createElement('div', { key: 'firstName', className: `form-group ${errors.firstName ? 'has-error' : ''}` },
            React.createElement('label', { className: 'form-label' }, 'First Name'),
            React.createElement('input', {
              type: 'text',
              className: 'form-control',
              value: formData.firstName,
              onChange: (e) => setFormData(prev => ({ ...prev, firstName: e.target.value })),
              disabled: isSubmitting
            }),
            errors.firstName && React.createElement('div', { className: 'form-error' }, errors.firstName)
          ),
          
          React.createElement('div', { key: 'lastName', className: `form-group ${errors.lastName ? 'has-error' : ''}` },
            React.createElement('label', { className: 'form-label' }, 'Last Name'),
            React.createElement('input', {
              type: 'text',
              className: 'form-control',
              value: formData.lastName,
              onChange: (e) => setFormData(prev => ({ ...prev, lastName: e.target.value })),
              disabled: isSubmitting
            }),
            errors.lastName && React.createElement('div', { className: 'form-error' }, errors.lastName)
          ),
          
          React.createElement('div', { key: 'username', className: `form-group ${errors.username ? 'has-error' : ''}` },
            React.createElement('label', { className: 'form-label' }, 'Username'),
            React.createElement('input', {
              type: 'text',
              className: 'form-control',
              value: formData.username,
              onChange: (e) => setFormData(prev => ({ ...prev, username: e.target.value })),
              disabled: isSubmitting
            }),
            errors.username && React.createElement('div', { className: 'form-error' }, errors.username)
          )
        ],
        
        React.createElement('div', { className: `form-group ${errors.email ? 'has-error' : ''}` },
          React.createElement('label', { className: 'form-label' }, 'Email'),
          React.createElement('input', {
            type: 'email',
            className: 'form-control',
            value: formData.email,
            onChange: (e) => setFormData(prev => ({ ...prev, email: e.target.value })),
            disabled: isSubmitting
          }),
          errors.email && React.createElement('div', { className: 'form-error' }, errors.email)
        ),
        
        React.createElement('div', { className: `form-group ${errors.password ? 'has-error' : ''}` },
          React.createElement('label', { className: 'form-label' }, 'Password'),
          React.createElement('input', {
            type: 'password',
            className: 'form-control',
            value: formData.password,
            onChange: (e) => setFormData(prev => ({ ...prev, password: e.target.value })),
            disabled: isSubmitting
          }),
          errors.password && React.createElement('div', { className: 'form-error' }, errors.password)
        ),
        
        state.authMode === 'register' && React.createElement('div', {
          className: `form-group ${errors.confirmPassword ? 'has-error' : ''}`
        },
          React.createElement('label', { className: 'form-label' }, 'Confirm Password'),
          React.createElement('input', {
            type: 'password',
            className: 'form-control',
            value: formData.confirmPassword,
            onChange: (e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value })),
            disabled: isSubmitting
          }),
          errors.confirmPassword && React.createElement('div', { className: 'form-error' }, errors.confirmPassword)
        ),
        
        state.authMode === 'login' && React.createElement('div', {
          style: { marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--color-bg-1)', borderRadius: 'var(--radius-base)' }
        },
          React.createElement('p', { style: { margin: 0, fontSize: 'var(--font-size-sm)' } },
            'Demo credentials are pre-filled. Click Login to continue with the demo account.'
          )
        ),
        
        React.createElement('div', {
          style: { display: 'flex', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }
        },
          React.createElement('button', {
            type: 'button',
            className: 'btn btn--outline',
            onClick: switchMode,
            disabled: isSubmitting
          }, state.authMode === 'login' ? 'Need an account?' : 'Already have an account?'),
          
          React.createElement('button', {
            type: 'submit',
            className: 'btn btn--primary',
            disabled: isSubmitting
          }, isSubmitting ? 
            (state.authMode === 'login' ? 'Logging in...' : 'Creating account...') :
            (state.authMode === 'login' ? 'Login' : 'Create Account')
          )
        )
      )
    )
  );
};

// Main App Component
const App = () => {
  const { state } = useApp();

  const renderCurrentPage = () => {
    switch (state.currentPage) {
      case 'home':
        return React.createElement(HomePage);
      case 'materials':
        return React.createElement(MaterialsPage);
      case 'dashboard':
        return state.isAuthenticated ? React.createElement(Dashboard) : React.createElement(HomePage);
      default:
        return React.createElement(HomePage);
    }
  };

  return React.createElement('div', { className: 'app-container' },
    React.createElement(Header),
    React.createElement(ConnectionStatus),
    renderCurrentPage(),
    React.createElement(AuthModal),
    React.createElement(MaterialModal),
    React.createElement(MaterialFormModal),
    React.createElement(ToastNotifications)
  );
};

// Root App with Provider
const AppRoot = () => {
  return React.createElement(AppProvider, null,
    React.createElement(App)
  );
};

// Render the application
ReactDOM.render(React.createElement(AppRoot), document.getElementById('root'));