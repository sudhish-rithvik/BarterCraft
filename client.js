// craftmarket-js/public/client.js - React Frontend Application (RENAMED to avoid conflicts)

const { useState, useEffect, useContext, createContext, useCallback, useMemo } = React;

// Sample data for the application
const sampleData = {
  materials: [
    {
      id: "1",
      title: "Premium Organic Cotton Fabric",
      description: "Beautiful organic cotton fabric in cream color, perfect for eco-friendly crafting projects. Soft texture and durable quality.",
      category: "Fabric & Textiles",
      condition: "New",
      pricingType: "both",
      price: 15.99,
      quantity: "3 yards",
      location: "Portland, OR",
      owner: {
        username: "SarahCrafter",
        firstName: "Sarah",
        lastName: "Johnson",
        rating: 4.8,
        totalTrades: 23
      },
      views: 47,
      favorites: 12,
      tags: ["organic", "cotton", "eco-friendly"],
      createdAt: "2024-03-15T10:30:00Z"
    },
    {
      id: "2", 
      title: "Reclaimed Oak Wood Planks",
      description: "High-quality reclaimed oak wood planks, perfect for furniture making or decorative projects. Beautiful natural grain.",
      category: "Wood & Lumber",
      condition: "Good",
      pricingType: "trade",
      tradeFor: ["Tools", "Metal hardware"],
      quantity: "6 planks",
      location: "Austin, TX",
      owner: {
        username: "WoodworkMike",
        firstName: "Mike",
        lastName: "Thompson",
        rating: 4.9,
        totalTrades: 45
      },
      views: 89,
      favorites: 31,
      tags: ["reclaimed", "oak", "sustainable"],
      createdAt: "2024-03-14T14:22:00Z"
    },
    {
      id: "3",
      title: "Assorted Glass Beads Collection",
      description: "Large collection of colorful glass beads in various sizes and shapes. Perfect for jewelry making and decorative crafts.",
      category: "Beads & Jewelry", 
      condition: "Like New",
      pricingType: "sell",
      price: 28.50,
      quantity: "2 lbs",
      location: "Denver, CO",
      owner: {
        username: "BeadMaster",
        firstName: "Lisa",
        lastName: "Chen",
        rating: 4.7,
        totalTrades: 67
      },
      views: 156,
      favorites: 45,
      tags: ["glass", "colorful", "jewelry"],
      createdAt: "2024-03-13T09:15:00Z"
    },
    {
      id: "4",
      title: "Professional Acrylic Paint Set",
      description: "Complete set of professional-grade acrylic paints with 24 colors. Barely used, perfect for canvas painting and mixed media.",
      category: "Paint & Pigments",
      condition: "Like New", 
      pricingType: "both",
      price: 45.00,
      quantity: "24 tubes",
      location: "Seattle, WA",
      owner: {
        username: "ArtisticSoul",
        firstName: "David",
        lastName: "Martinez",
        rating: 4.6,
        totalTrades: 12
      },
      views: 73,
      favorites: 28,
      tags: ["acrylic", "professional", "art"],
      createdAt: "2024-03-12T16:45:00Z"
    },
    {
      id: "5",
      title: "Vintage Leather Scraps Bundle",
      description: "Collection of high-quality vintage leather scraps in various colors and textures. Perfect for small leather crafting projects.",
      category: "Leather & Hide",
      condition: "Good",
      pricingType: "trade",
      tradeFor: ["Fabric", "Thread", "Tools"],
      quantity: "3 lbs",
      location: "Nashville, TN",
      owner: {
        username: "LeatherCrafter",
        firstName: "James",
        lastName: "Wilson",
        rating: 4.5,
        totalTrades: 34
      },
      views: 62,
      favorites: 19,
      tags: ["vintage", "leather", "scraps"],
      createdAt: "2024-03-11T11:30:00Z"
    },
    {
      id: "6",
      title: "Natural Clay for Pottery",
      description: "Premium natural pottery clay, perfect for wheel throwing and hand building. Well-aged and ready to use.",
      category: "Clay & Ceramics",
      condition: "New",
      pricingType: "sell",
      price: 22.00,
      quantity: "25 lbs",
      location: "Santa Fe, NM",
      owner: {
        username: "ClayMaster",
        firstName: "Maria",
        lastName: "Rodriguez",
        rating: 4.9,
        totalTrades: 78
      },
      views: 94,
      favorites: 38,
      tags: ["natural", "pottery", "clay"],
      createdAt: "2024-03-10T08:20:00Z"
    }
  ],
  categories: [
    "Fabric & Textiles",
    "Wood & Lumber", 
    "Metal & Wire",
    "Beads & Jewelry",
    "Paint & Pigments",
    "Paper & Cardboard",
    "Leather & Hide",
    "Clay & Ceramics",
    "Glass & Crystal", 
    "Tools & Equipment",
    "Electronics",
    "Natural Materials"
  ],
  currentUser: {
    id: "user123",
    username: "CraftEnthusiast",
    email: "craft@example.com",
    profile: {
      firstName: "Emily",
      lastName: "Wilson",
      bio: "Passionate crafter specializing in textile arts and sustainable materials.",
      location: {
        city: "Portland",
        state: "OR"
      },
      craftSpecialties: ["Sewing", "Quilting", "Embroidery"],
      experienceLevel: "Advanced"
    },
    stats: {
      rating: 4.9,
      totalTrades: 89,
      completedTrades: 84,
      points: 450
    }
  }
};

// Application Context for state management
const CraftMarketContext = createContext();

// Custom hook to use context
const useCraftMarket = () => {
  const context = useContext(CraftMarketContext);
  if (!context) {
    throw new Error('useCraftMarket must be used within CraftMarketProvider');
  }
  return context;
};

// Styled components using JavaScript template literals (NO CSS FILES)
const createStyledComponent = (tag, styles) => {
  return React.forwardRef((props, ref) => {
    const element = React.createElement(tag, {
      ...props,
      ref,
      style: {
        ...styles,
        ...props.style
      }
    });
    return element;
  });
};

// Theme object for consistent styling (JavaScript)
const theme = {
  colors: {
    primary: '#8B4513',      // Saddle Brown
    secondary: '#D2691E',    // Chocolate  
    tertiary: '#F4A460',     // Sandy Brown
    success: '#228B22',      // Forest Green
    warning: '#FF8C00',      // Dark Orange
    error: '#DC143C',        // Crimson
    background: '#FDF5E6',   // Old Lace
    surface: '#FFFFFF',      // White
    text: {
      primary: '#2F4F4F',    // Dark Slate Gray
      secondary: '#696969',   // Dim Gray
      light: '#A0A0A0'       // Gray
    },
    border: '#DEB887'        // Burlywood
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem', 
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem'
  },
  borderRadius: {
    sm: '4px',
    md: '8px', 
    lg: '12px',
    xl: '16px'
  },
  shadows: {
    sm: '0 2px 4px rgba(139, 69, 19, 0.1)',
    md: '0 4px 8px rgba(139, 69, 19, 0.12)',
    lg: '0 8px 16px rgba(139, 69, 19, 0.15)'
  },
  breakpoints: {
    mobile: '480px',
    tablet: '768px', 
    desktop: '1024px'
  }
};

// Styled Components (JavaScript-based styling)
const AppContainer = createStyledComponent('div', {
  minHeight: '100vh',
  backgroundColor: theme.colors.background,
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  lineHeight: '1.6'
});

const Header = createStyledComponent('header', {
  backgroundColor: theme.colors.surface,
  borderBottom: `2px solid ${theme.colors.border}`,
  boxShadow: theme.shadows.md,
  position: 'sticky',
  top: '0',
  zIndex: '100'
});

const Nav = createStyledComponent('nav', {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: `${theme.spacing.md} ${theme.spacing.lg}`,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
});

const Logo = createStyledComponent('h1', {
  color: theme.colors.primary,
  fontSize: '1.8rem',
  fontWeight: '700',
  cursor: 'pointer',
  fontFamily: 'Georgia, serif'
});

const NavLinks = createStyledComponent('div', {
  display: 'flex',
  gap: theme.spacing.lg,
  alignItems: 'center'
});

const Button = createStyledComponent('button', {
  padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
  borderRadius: theme.borderRadius.md,
  border: 'none',
  fontWeight: '500',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  fontSize: '1rem'
});

const PrimaryButton = createStyledComponent('button', {
  ...Button,
  background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.secondary})`,
  color: 'white',
  padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
  borderRadius: theme.borderRadius.md,
  border: 'none',
  fontWeight: '500',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  fontSize: '1rem'
});

const SecondaryButton = createStyledComponent('button', {
  ...Button,
  background: 'transparent',
  color: theme.colors.primary,
  border: `2px solid ${theme.colors.primary}`,
  ':hover': {
    background: theme.colors.primary,
    color: 'white'
  }
});

const Main = createStyledComponent('main', {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: `${theme.spacing.xl} ${theme.spacing.lg}`,
  width: '100%'
});

const MaterialsGrid = createStyledComponent('div', {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
  gap: theme.spacing.lg,
  marginTop: theme.spacing.xl
});

const MaterialCard = createStyledComponent('div', {
  backgroundColor: theme.colors.surface,
  borderRadius: theme.borderRadius.lg,
  overflow: 'hidden',
  boxShadow: theme.shadows.md,
  border: `1px solid ${theme.colors.border}`,
  transition: 'all 0.3s ease',
  cursor: 'pointer'
});

const MaterialImage = createStyledComponent('div', {
  height: '200px',
  background: 'linear-gradient(135deg, #f5f5f5, #e0e0e0)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '3rem',
  position: 'relative'
});

const MaterialContent = createStyledComponent('div', {
  padding: theme.spacing.lg
});

const MaterialTitle = createStyledComponent('h3', {
  fontSize: '1.2rem',
  fontWeight: '600',
  color: theme.colors.text.primary,
  marginBottom: theme.spacing.sm,
  lineHeight: '1.3'
});

const MaterialDescription = createStyledComponent('p', {
  color: theme.colors.text.secondary,
  fontSize: '0.9rem',
  marginBottom: theme.spacing.md,
  lineHeight: '1.5',
  display: '-webkit-box',
  webkitLineClamp: '3',
  webkitBoxOrient: 'vertical',
  overflow: 'hidden'
});

const FilterBar = createStyledComponent('div', {
  backgroundColor: theme.colors.surface,
  padding: theme.spacing.lg,
  borderRadius: theme.borderRadius.lg,
  boxShadow: theme.shadows.sm,
  marginBottom: theme.spacing.xl,
  display: 'grid',
  gridTemplateColumns: '2fr 1fr 1fr auto',
  gap: theme.spacing.md,
  alignItems: 'end'
});

const SearchInput = createStyledComponent('input', {
  padding: `${theme.spacing.sm} ${theme.spacing.md}`,
  border: `2px solid ${theme.colors.border}`,
  borderRadius: theme.borderRadius.md,
  fontSize: '1rem',
  width: '100%',
  ':focus': {
    outline: 'none',
    borderColor: theme.colors.primary
  }
});

const Select = createStyledComponent('select', {
  padding: `${theme.spacing.sm} ${theme.spacing.md}`,
  border: `2px solid ${theme.colors.border}`,
  borderRadius: theme.borderRadius.md,
  fontSize: '1rem',
  backgroundColor: 'white',
  cursor: 'pointer',
  ':focus': {
    outline: 'none',
    borderColor: theme.colors.primary
  }
});

// Material Card Component
const MaterialCardComponent = ({ material, onFavorite }) => {
  const [isFavorited, setIsFavorited] = useState(false);
  
  const handleFavorite = (e) => {
    e.stopPropagation();
    setIsFavorited(!isFavorited);
    onFavorite?.(material.id, !isFavorited);
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Fabric & Textiles': '🧵',
      'Wood & Lumber': '🪵', 
      'Metal & Wire': '🔗',
      'Beads & Jewelry': '💎',
      'Paint & Pigments': '🎨',
      'Paper & Cardboard': '📄',
      'Leather & Hide': '🧳',
      'Clay & Ceramics': '🏺',
      'Glass & Crystal': '🔮',
      'Tools & Equipment': '🔨',
      'Electronics': '⚡',
      'Natural Materials': '🌿'
    };
    return icons[category] || '🎨';
  };

  const getPricingBadge = (pricingType, price) => {
    const badgeStyle = {
      position: 'absolute',
      top: theme.spacing.sm,
      right: theme.spacing.sm,
      padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
      borderRadius: theme.borderRadius.sm,
      fontSize: '0.8rem',
      fontWeight: '500',
      textTransform: 'uppercase',
      color: 'white'
    };

    switch (pricingType) {
      case 'free':
        return React.createElement('span', {
          style: { ...badgeStyle, backgroundColor: theme.colors.success }
        }, 'Free');
      case 'trade':
        return React.createElement('span', {
          style: { ...badgeStyle, backgroundColor: theme.colors.primary }
        }, 'Trade');
      case 'sell':
        return React.createElement('span', {
          style: { ...badgeStyle, backgroundColor: theme.colors.warning }
        }, `$${price}`);
      case 'both':
        return React.createElement('span', {
          style: { ...badgeStyle, backgroundColor: theme.colors.secondary }
        }, 'Both');
      default:
        return null;
    }
  };

  return React.createElement(MaterialCard, {
    onClick: () => console.log('View material:', material.id),
    onMouseEnter: (e) => {
      e.target.style.transform = 'translateY(-2px)';
      e.target.style.boxShadow = theme.shadows.lg;
    },
    onMouseLeave: (e) => {
      e.target.style.transform = 'translateY(0)';
      e.target.style.boxShadow = theme.shadows.md;
    }
  }, [
    React.createElement(MaterialImage, { key: 'image' }, [
      getCategoryIcon(material.category),
      getPricingBadge(material.pricingType, material.price),
      React.createElement('button', {
        key: 'favorite',
        style: {
          position: 'absolute',
          top: theme.spacing.sm,
          left: theme.spacing.sm,
          background: 'rgba(255, 255, 255, 0.9)',
          border: 'none',
          borderRadius: theme.borderRadius.sm,
          padding: theme.spacing.xs,
          cursor: 'pointer',
          fontSize: '1.2rem'
        },
        onClick: handleFavorite
      }, isFavorited ? '❤️' : '🤍')
    ]),
    React.createElement(MaterialContent, { key: 'content' }, [
      React.createElement(MaterialTitle, { key: 'title' }, material.title),
      React.createElement(MaterialDescription, { key: 'description' }, material.description),
      React.createElement('div', {
        key: 'meta',
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: theme.spacing.md
        }
      }, [
        React.createElement('span', {
          key: 'category',
          style: {
            background: `${theme.colors.primary}15`,
            color: theme.colors.primary,
            padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
            borderRadius: theme.borderRadius.sm,
            fontSize: '0.8rem',
            fontWeight: '500'
          }
        }, material.category),
        React.createElement('span', {
          key: 'condition',
          style: {
            fontSize: '0.9rem',
            color: theme.colors.text.secondary
          }
        }, material.condition)
      ]),
      React.createElement('div', {
        key: 'owner',
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: theme.spacing.sm,
          paddingTop: theme.spacing.sm,
          borderTop: `1px solid ${theme.colors.border}`
        }
      }, [
        React.createElement('div', {
          key: 'avatar',
          style: {
            width: '32px',
            height: '32px',
            background: theme.colors.primary,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: '600',
            fontSize: '0.9rem'
          }
        }, `${material.owner.firstName[0]}${material.owner.lastName[0]}`),
        React.createElement('div', { key: 'info' }, [
          React.createElement('div', {
            key: 'name',
            style: {
              fontWeight: '500',
              fontSize: '0.9rem',
              color: theme.colors.text.primary
            }
          }, `${material.owner.firstName} ${material.owner.lastName}`),
          React.createElement('div', {
            key: 'rating',
            style: {
              fontSize: '0.8rem',
              color: theme.colors.text.secondary
            }
          }, `⭐ ${material.owner.rating} (${material.owner.totalTrades} trades)`)
        ])
      ])
    ])
  ]);
};

// Navigation Component
const Navigation = () => {
  const { currentPage, setCurrentPage, isAuthenticated, currentUser } = useCraftMarket();

  return React.createElement(Header, null,
    React.createElement(Nav, null, [
      React.createElement(Logo, {
        key: 'logo',
        onClick: () => setCurrentPage('home')
      }, '🔄 CraftMarket'),
      React.createElement(NavLinks, { key: 'nav' }, [
        React.createElement('button', {
          key: 'home',
          style: {
            background: 'none',
            border: 'none',
            padding: `${theme.spacing.sm} ${theme.spacing.md}`,
            borderRadius: theme.borderRadius.md,
            cursor: 'pointer',
            fontWeight: '500',
            color: currentPage === 'home' ? theme.colors.primary : theme.colors.text.primary,
            backgroundColor: currentPage === 'home' ? `${theme.colors.primary}15` : 'transparent'
          },
          onClick: () => setCurrentPage('home')
        }, 'Home'),
        React.createElement('button', {
          key: 'marketplace',
          style: {
            background: 'none',
            border: 'none',
            padding: `${theme.spacing.sm} ${theme.spacing.md}`,
            borderRadius: theme.borderRadius.md,
            cursor: 'pointer',
            fontWeight: '500',
            color: currentPage === 'marketplace' ? theme.colors.primary : theme.colors.text.primary,
            backgroundColor: currentPage === 'marketplace' ? `${theme.colors.primary}15` : 'transparent'
          },
          onClick: () => setCurrentPage('marketplace')
        }, 'Marketplace'),
        React.createElement('button', {
          key: 'community',
          style: {
            background: 'none',
            border: 'none',
            padding: `${theme.spacing.sm} ${theme.spacing.md}`,
            borderRadius: theme.borderRadius.md,
            cursor: 'pointer',
            fontWeight: '500',
            color: currentPage === 'community' ? theme.colors.primary : theme.colors.text.primary,
            backgroundColor: currentPage === 'community' ? `${theme.colors.primary}15` : 'transparent'
          },
          onClick: () => setCurrentPage('community')
        }, 'Community'),
        isAuthenticated ? [
          React.createElement('button', {
            key: 'dashboard',
            style: {
              background: 'none',
              border: 'none',
              padding: `${theme.spacing.sm} ${theme.spacing.md}`,
              borderRadius: theme.borderRadius.md,
              cursor: 'pointer',
              fontWeight: '500',
              color: currentPage === 'dashboard' ? theme.colors.primary : theme.colors.text.primary,
              backgroundColor: currentPage === 'dashboard' ? `${theme.colors.primary}15` : 'transparent'
            },
            onClick: () => setCurrentPage('dashboard')
          }, 'Dashboard'),
          React.createElement('div', {
            key: 'user-info',
            style: {
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing.sm,
              marginLeft: theme.spacing.md
            }
          }, [
            React.createElement('span', {
              key: 'welcome',
              style: { color: theme.colors.text.primary }
            }, `Hi, ${currentUser?.profile?.firstName}!`),
            React.createElement(SecondaryButton, {
              key: 'logout',
              onClick: () => setCurrentPage('home'),
              style: { fontSize: '0.9rem', padding: `${theme.spacing.xs} ${theme.spacing.md}` }
            }, 'Logout')
          ])
        ] : [
          React.createElement(SecondaryButton, {
            key: 'login',
            onClick: () => setCurrentPage('login'),
            style: { fontSize: '0.9rem', padding: `${theme.spacing.xs} ${theme.spacing.md}` }
          }, 'Login'),
          React.createElement(PrimaryButton, {
            key: 'register',
            onClick: () => setCurrentPage('register'),
            style: { fontSize: '0.9rem', padding: `${theme.spacing.xs} ${theme.spacing.md}`, marginLeft: theme.spacing.sm }
          }, 'Join Now')
        ]
      ])
    ])
  );
};

// Home Page Component
const HomePage = () => {
  const { setCurrentPage } = useCraftMarket();

  return React.createElement('div', { style: { textAlign: 'center' } }, [
    React.createElement('div', {
      key: 'hero',
      style: { padding: '4rem 0' }
    }, [
      React.createElement('h1', {
        key: 'title',
        style: {
          fontSize: '3rem',
          marginBottom: '1rem',
          color: theme.colors.primary,
          fontFamily: 'Georgia, serif'
        }
      }, 'Welcome to CraftMarket'),
      React.createElement('p', {
        key: 'subtitle',
        style: {
          fontSize: '1.2rem',
          color: theme.colors.text.secondary,
          marginBottom: '2rem',
          maxWidth: '600px',
          margin: '0 auto 2rem auto',
          lineHeight: '1.6'
        }
      }, 'The community-driven platform where artisans trade materials, share resources, and build sustainable crafting practices together.'),
      React.createElement('div', {
        key: 'cta',
        style: {
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }
      }, [
        React.createElement(PrimaryButton, {
          key: 'marketplace',
          onClick: () => setCurrentPage('marketplace'),
          style: { padding: '12px 24px', fontSize: '1.1rem' }
        }, 'Explore Marketplace'),
        React.createElement(SecondaryButton, {
          key: 'community',
          onClick: () => setCurrentPage('community'),
          style: { padding: '12px 24px', fontSize: '1.1rem' }
        }, 'Join Community')
      ])
    ]),
    React.createElement('div', {
      key: 'features',
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '2rem',
        marginTop: '4rem'
      }
    }, [
      React.createElement('div', {
        key: 'feature1',
        style: {
          background: 'white',
          padding: '2rem',
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md
        }
      }, [
        React.createElement('h3', {
          key: 'title1',
          style: { color: theme.colors.primary, marginBottom: '1rem', fontSize: '1.3rem' }
        }, '🔄 Barter System'),
        React.createElement('p', {
          key: 'desc1',
          style: { color: theme.colors.text.secondary, lineHeight: '1.6' }
        }, 'Trade your surplus materials for exactly what you need. No money required!')
      ]),
      React.createElement('div', {
        key: 'feature2',
        style: {
          background: 'white',
          padding: '2rem',
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md
        }
      }, [
        React.createElement('h3', {
          key: 'title2',
          style: { color: theme.colors.primary, marginBottom: '1rem', fontSize: '1.3rem' }
        }, '🏪 Marketplace'),
        React.createElement('p', {
          key: 'desc2',
          style: { color: theme.colors.text.secondary, lineHeight: '1.6' }
        }, 'Buy and sell materials at fair prices within our supportive community.')
      ]),
      React.createElement('div', {
        key: 'feature3',
        style: {
          background: 'white',
          padding: '2rem',
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md
        }
      }, [
        React.createElement('h3', {
          key: 'title3',
          style: { color: theme.colors.primary, marginBottom: '1rem', fontSize: '1.3rem' }
        }, '🤝 Community'),
        React.createElement('p', {
          key: 'desc3',
          style: { color: theme.colors.text.secondary, lineHeight: '1.6' }
        }, 'Connect with fellow artisans, share knowledge, and build lasting relationships.')
      ])
    ])
  ]);
};

// Marketplace Page Component
const MarketplacePage = () => {
  const { materials } = useCraftMarket();
  const [filteredMaterials, setFilteredMaterials] = useState(materials);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');

  useEffect(() => {
    let filtered = materials;

    if (searchTerm) {
      filtered = filtered.filter(material => 
        material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (categoryFilter) {
      filtered = filtered.filter(material => material.category === categoryFilter);
    }

    if (conditionFilter) {
      filtered = filtered.filter(material => material.condition === conditionFilter);
    }

    setFilteredMaterials(filtered);
  }, [materials, searchTerm, categoryFilter, conditionFilter]);

  const handleFavorite = (materialId, isFavorited) => {
    console.log(`Material ${materialId} ${isFavorited ? 'favorited' : 'unfavorited'}`);
  };

  return React.createElement('div', null, [
    React.createElement('h1', {
      key: 'title',
      style: {
        fontSize: '2.5rem',
        marginBottom: '1rem',
        color: theme.colors.primary,
        fontFamily: 'Georgia, serif'
      }
    }, 'Craft Materials Marketplace'),
    React.createElement('p', {
      key: 'subtitle',
      style: {
        color: theme.colors.text.secondary,
        marginBottom: '2rem',
        fontSize: '1.1rem'
      }
    }, 'Discover amazing materials from fellow artisans in your community.'),
    React.createElement(FilterBar, { key: 'filters' }, [
      React.createElement(SearchInput, {
        key: 'search',
        type: 'text',
        placeholder: 'Search materials, tools, supplies...',
        value: searchTerm,
        onChange: (e) => setSearchTerm(e.target.value)
      }),
      React.createElement(Select, {
        key: 'category',
        value: categoryFilter,
        onChange: (e) => setCategoryFilter(e.target.value)
      }, [
        React.createElement('option', { key: 'all', value: '' }, 'All Categories'),
        ...sampleData.categories.map(category =>
          React.createElement('option', { key: category, value: category }, category)
        )
      ]),
      React.createElement(Select, {
        key: 'condition',
        value: conditionFilter,
        onChange: (e) => setConditionFilter(e.target.value)
      }, [
        React.createElement('option', { key: 'all', value: '' }, 'Any Condition'),
        ['New', 'Like New', 'Good', 'Fair', 'Poor'].map(condition =>
          React.createElement('option', { key: condition, value: condition }, condition)
        )
      ]),
      React.createElement(PrimaryButton, {
        key: 'clear',
        onClick: () => {
          setSearchTerm('');
          setCategoryFilter('');
          setConditionFilter('');
        },
        style: { whiteSpace: 'nowrap' }
      }, 'Clear Filters')
    ]),
    React.createElement('div', {
      key: 'results',
      style: {
        marginBottom: '1rem',
        color: theme.colors.text.secondary
      }
    }, `Found ${filteredMaterials.length} materials`),
    React.createElement(MaterialsGrid, { key: 'grid' },
      filteredMaterials.map(material =>
        React.createElement(MaterialCardComponent, {
          key: material.id,
          material,
          onFavorite: handleFavorite
        })
      )
    )
  ]);
};

// Dashboard Page Component  
const DashboardPage = () => {
  const { currentUser, isAuthenticated } = useCraftMarket();

  if (!isAuthenticated || !currentUser) {
    return React.createElement('div', {
      style: { textAlign: 'center', padding: '4rem' }
    }, 'Please log in to view your dashboard.');
  }

  return React.createElement('div', null, [
    React.createElement('h1', {
      key: 'title',
      style: {
        fontSize: '2.5rem',
        marginBottom: '2rem',
        color: theme.colors.primary
      }
    }, `Welcome back, ${currentUser.profile.firstName}!`),
    React.createElement('div', {
      key: 'stats',
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '2rem',
        marginBottom: '3rem'
      }
    }, [
      React.createElement('div', {
        key: 'points',
        style: {
          background: 'white',
          padding: '2rem',
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md,
          textAlign: 'center'
        }
      }, [
        React.createElement('h3', {
          key: 'label',
          style: { color: theme.colors.primary, marginBottom: '1rem' }
        }, 'Trade Points'),
        React.createElement('p', {
          key: 'value',
          style: { fontSize: '2rem', fontWeight: 'bold', color: theme.colors.success }
        }, currentUser.stats.points)
      ]),
      React.createElement('div', {
        key: 'trades',
        style: {
          background: 'white',
          padding: '2rem',
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md,
          textAlign: 'center'
        }
      }, [
        React.createElement('h3', {
          key: 'label',
          style: { color: theme.colors.primary, marginBottom: '1rem' }
        }, 'Completed Trades'),
        React.createElement('p', {
          key: 'value',
          style: { fontSize: '2rem', fontWeight: 'bold', color: theme.colors.primary }
        }, currentUser.stats.completedTrades)
      ]),
      React.createElement('div', {
        key: 'rating',
        style: {
          background: 'white',
          padding: '2rem',
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.md,
          textAlign: 'center'
        }
      }, [
        React.createElement('h3', {
          key: 'label',
          style: { color: theme.colors.primary, marginBottom: '1rem' }
        }, 'Rating'),
        React.createElement('p', {
          key: 'value',
          style: { fontSize: '2rem', fontWeight: 'bold', color: theme.colors.warning }
        }, `⭐ ${currentUser.stats.rating}`)
      ])
    ])
  ]);
};

// Community Page Component
const CommunityPage = () => {
  return React.createElement('div', null, [
    React.createElement('h1', {
      key: 'title',
      style: {
        fontSize: '2.5rem',
        marginBottom: '2rem',
        color: theme.colors.primary
      }
    }, 'Artisan Community'),
    React.createElement('p', {
      key: 'subtitle',
      style: {
        color: theme.colors.text.secondary,
        marginBottom: '2rem',
        fontSize: '1.1rem'
      }
    }, 'Connect with fellow crafters, share knowledge, and build lasting relationships.'),
    React.createElement('div', {
      key: 'content',
      style: {
        textAlign: 'center',
        padding: '4rem',
        background: 'white',
        borderRadius: theme.borderRadius.lg,
        boxShadow: theme.shadows.md
      }
    }, [
      React.createElement('h2', {
        key: 'coming-soon',
        style: { color: theme.colors.primary, fontSize: '1.5rem', marginBottom: '1rem' }
      }, '🚧 Coming Soon'),
      React.createElement('p', {
        key: 'description',
        style: { color: theme.colors.text.secondary, fontSize: '1.1rem' }
      }, 'Community features including forums, workshops, and collaboration tools are in development!')
    ])
  ]);
};

// Main App Provider Component
const CraftMarketProvider = ({ children }) => {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Demo mode
  const [materials, setMaterials] = useState(sampleData.materials);
  const [currentUser, setCurrentUser] = useState(sampleData.currentUser);

  const contextValue = {
    currentPage,
    setCurrentPage,
    isAuthenticated,
    setIsAuthenticated,
    materials,
    setMaterials,
    currentUser,
    setCurrentUser
  };

  return React.createElement(CraftMarketContext.Provider, { value: contextValue }, children);
};

// Page Router Component
const PageRouter = () => {
  const { currentPage } = useCraftMarket();

  switch (currentPage) {
    case 'marketplace':
      return React.createElement(MarketplacePage);
    case 'dashboard':
      return React.createElement(DashboardPage);
    case 'community':
      return React.createElement(CommunityPage);
    default:
      return React.createElement(HomePage);
  }
};

// Main App Component
const App = () => {
  return React.createElement(CraftMarketProvider, null,
    React.createElement(AppContainer, null, [
      React.createElement(Navigation, { key: 'nav' }),
      React.createElement(Main, { key: 'main' },
        React.createElement(PageRouter)
      )
    ])
  );
};

// Render the application
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));