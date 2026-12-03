import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingCart, Heart, User, Menu, X, Sparkles, Calculator } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { getCategories } from '../data/products';
import ContactUsModal from './ContactUsModal';
import CartDrawer from './CartDrawer';

const EMPTY_PRODUCTS = [];

export default function Navbar({
  searchQuery = '',
  onSearchChange,
  onSearchSubmit,
  products = EMPTY_PRODUCTS,
  onEnquiryClick,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const searchContainerRef = useRef(null);
  const userDropdownRef = useRef(null);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { cartCount, wishlistItems, cartItems, updateQuantity, deleteItem } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const useSolidNav = isScrolled || location.pathname !== '/';

  // Scroll detection for frosted glass navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Generate suggestions based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions(prev => prev.length === 0 ? prev : []);
      return;
    }

    const searchLower = searchQuery.trim().toLowerCase();
    const newSuggestions = [];
    const addedText = new Set();

    // 1. Check for matching categories
    const categoriesList = getCategories();
    categoriesList.forEach(c => {
      const cat = c.id;
      if (cat.toLowerCase().includes(searchLower) || c.name.toLowerCase().includes(searchLower)) {
        const text = c.name;
        if (!addedText.has(text)) {
          newSuggestions.push({ type: 'category', text, value: cat });
          addedText.add(text);
        }
      }
    });

    // 2. Check for matching products (by name or category)
    products.forEach(product => {
      const matchesName = product.name.toLowerCase().includes(searchLower);
      const matchesCategory = product.category.toLowerCase().includes(searchLower);
      
      if (matchesName || matchesCategory) {
        if (!addedText.has(product.name)) {
          newSuggestions.push({ type: 'product', text: product.name, value: product.name, product: product });
          addedText.add(product.name);
        }
      }
    });

    setSuggestions(newSuggestions.slice(0, 6));
  }, [searchQuery, products]);

  // Handle clicking outside the search container and user dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsSearchFocused(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSuggestionClick = (suggestion) => {
    setIsSearchFocused(false);
    
    if (suggestion.type === 'product' && suggestion.product) {
      setSearchParams(prev => {
        prev.set('product', suggestion.product.id);
        return prev;
      });
      if (onSearchChange) onSearchChange(''); 
    } else {
      if (onSearchChange) onSearchChange(suggestion.text);
      if (onSearchSubmit) {
        setTimeout(() => onSearchSubmit(), 0);
      }
    }
  };

  const handleNavClick = (targetId) => {
    setIsMobileMenuOpen(false);
    if (targetId.startsWith('/')) {
      navigate(targetId);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${targetId}`);
    }
  };

  const openEnquiry = () => {
    if (onEnquiryClick) {
      onEnquiryClick();
    } else {
      setIsContactModalOpen(true);
    }
  };

  return (
    <>
      <header
        className={`luxury-navbar ${useSolidNav ? 'luxury-navbar--scrolled' : ''}`}
        style={useSolidNav ? styles.navScrolled : styles.navTop}
      >
        <div className="luxury-nav-container" style={styles.container}>
          {/* Brand Logo — Clean Transparent Symbol matching efive-studio */}
          <div
            className="luxury-logo-wrapper brand-lockup"
            style={styles.logoWrapper}
            onClick={() => navigate('/')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate('/'); }}
            aria-label="Efive Studio Home"
          >
            <img
              src="/efive-symbol.svg"
              alt="Efive Studio"
              className="luxury-logo-img brand-symbol"
              style={styles.logoImg}
            />
          </div>

          {/* Center Editorial Nav Links (Desktop) */}
          <nav className="luxury-nav-links" style={styles.navLinks}>
            <button
              onClick={() => handleNavClick('catalog')}
              style={styles.navLinkBtn}
              className="luxury-nav-link"
            >
              Collection
            </button>
            <button
              onClick={() => handleNavClick('/room-designer')}
              style={styles.navLinkBtn}
              className="luxury-nav-link"
            >
              Room Designer
            </button>
            <button
              onClick={() => handleNavClick('/calculate-cost')}
              style={styles.navLinkBtn}
              className="luxury-nav-link"
            >
              Cost Estimator
            </button>
            <button
              onClick={() => handleNavClick('about')}
              style={styles.navLinkBtn}
              className="luxury-nav-link"
            >
              About
            </button>
          </nav>

          {/* Search Bar (Desktop & Tablet) */}
          <div
            className="luxury-search-box"
            style={styles.searchContainer}
            ref={searchContainerRef}
          >
            <Search
              size={16}
              style={styles.searchIcon}
              onClick={() => {
                if (onSearchSubmit) onSearchSubmit();
                setIsSearchFocused(false);
              }}
            />
            <input
              type="text"
              placeholder="Search luxury furniture, beds, decor..."
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (onSearchSubmit) onSearchSubmit();
                  setIsSearchFocused(false);
                }
              }}
              style={styles.searchInput}
              aria-label="Search products"
            />

            {/* Autocomplete Dropdown */}
            {isSearchFocused && searchQuery && suggestions.length > 0 && (
              <div style={styles.dropdown}>
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    style={styles.dropdownItem}
                    onClick={() => handleSuggestionClick(suggestion)}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(200, 169, 110, 0.08)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <Search size={14} style={{ color: '#c8a96e', flexShrink: 0 }} />
                    <span style={styles.dropdownText}>{suggestion.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Icons & CTA Button */}
          <div className="luxury-actions-group" style={styles.actionsGroup}>
            {/* Mobile Search Toggle Button */}
            <button
              className="luxury-icon-circle luxury-mobile-search-btn"
              style={{ ...styles.iconCircle, display: 'none' }}
              onClick={() => {
                setIsMobileSearchOpen((prev) => !prev);
                setIsMobileMenuOpen(false);
              }}
              title="Search"
              aria-label="Search products"
            >
              <Search size={18} color="#e8d5a8" />
            </button>

            {/* Wishlist */}
            <button
              className="luxury-icon-circle"
              style={styles.iconCircle}
              onClick={() => handleNavClick('catalog')}
              title="Wishlist"
              aria-label="Wishlist"
            >
              <Heart size={18} color="#e8d5a8" />
              {wishlistItems.length > 0 && (
                <span style={styles.badge}>{wishlistItems.length}</span>
              )}
            </button>

            {/* Cart */}
            <button
              className="luxury-icon-circle"
              style={styles.iconCircle}
              onClick={() => setIsCartOpen(true)}
              title="Shopping Bag"
              aria-label="Shopping Bag"
            >
              <ShoppingCart size={18} color="#e8d5a8" />
              {cartCount > 0 && (
                <span style={styles.badge}>{cartCount}</span>
              )}
            </button>

            {/* User Profile / Menu */}
            <div style={{ position: 'relative' }} ref={userDropdownRef}>
              <button
                className="luxury-icon-circle"
                style={styles.iconCircle}
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                title="Account"
                aria-label="Account"
              >
                <User size={18} color="#e8d5a8" />
              </button>

              {isUserDropdownOpen && (
                <div style={styles.userDropdown}>
                  <div style={styles.userDropdownHeader}>Efive Client Services</div>
                  <div
                    style={styles.userDropdownItem}
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      openEnquiry();
                    }}
                  >
                    Submit Project Enquiry
                  </div>
                  <div
                    style={styles.userDropdownItem}
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      navigate('/room-designer');
                    }}
                  >
                    Launch 3D Room Designer
                  </div>
                  <div
                    style={styles.userDropdownItem}
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      navigate('/calculate-cost');
                    }}
                  >
                    Estimate Renovation Cost
                  </div>
                </div>
              )}
            </div>

            {/* Video-style Gold "START A PROJECT" CTA button */}
            <button
              onClick={openEnquiry}
              style={styles.ctaButton}
              className="luxury-nav-cta"
            >
              Start a Project
            </button>

            {/* Hamburger Toggle (Mobile & Tablet) */}
            <button
              onClick={() => {
                setIsMobileMenuOpen((prev) => !prev);
                setIsMobileSearchOpen(false);
              }}
              style={styles.hamburgerBtn}
              className="luxury-hamburger"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X size={24} color="#ffffff" /> : <Menu size={24} color="#ffffff" />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Drawer */}
        {isMobileSearchOpen && (
          <div style={styles.mobileSearchDrawer} className="luxury-mobile-search-drawer">
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search
                size={16}
                style={{ ...styles.searchIcon, left: '0.9rem' }}
                onClick={() => {
                  if (onSearchSubmit) onSearchSubmit();
                  setIsMobileSearchOpen(false);
                }}
              />
              <input
                type="text"
                placeholder="Search luxury furniture, beds, decor..."
                value={searchQuery}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (onSearchSubmit) onSearchSubmit();
                    setIsMobileSearchOpen(false);
                  }
                }}
                style={{ ...styles.searchInput, paddingLeft: '2.5rem' }}
                autoFocus
                aria-label="Search products on mobile"
              />
            </div>
            {searchQuery && suggestions.length > 0 && (
              <div style={{ ...styles.dropdown, position: 'static', marginTop: '0.5rem' }}>
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    style={styles.dropdownItem}
                    onClick={() => {
                      handleSuggestionClick(suggestion);
                      setIsMobileSearchOpen(false);
                    }}
                  >
                    <Search size={14} style={{ color: '#c8a96e', flexShrink: 0 }} />
                    <span style={styles.dropdownText}>{suggestion.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Mobile Slide-down Menu */}
        {isMobileMenuOpen && (
          <div style={styles.mobileMenu} className="luxury-mobile-menu">
            <button
              onClick={() => handleNavClick('catalog')}
              style={styles.mobileMenuItem}
            >
              Collection
            </button>
            <button
              onClick={() => handleNavClick('/room-designer')}
              style={styles.mobileMenuItem}
            >
              Room Designer (3D)
            </button>
            <button
              onClick={() => handleNavClick('/calculate-cost')}
              style={styles.mobileMenuItem}
            >
              Cost Estimator
            </button>
            <button
              onClick={() => handleNavClick('about')}
              style={styles.mobileMenuItem}
            >
              About Efive Studio
            </button>
            <div style={{ padding: '1rem 0' }}>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openEnquiry();
                }}
                style={{ ...styles.ctaButton, width: '100%', justifyContent: 'center' }}
              >
                Start a Project
              </button>
            </div>
          </div>
        )}
      </header>

      <ContactUsModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={(id, color, qty) => updateQuantity(id, qty)}
        onRemoveItem={(id, color) => deleteItem(id)}
        onCheckout={() => {
          setIsCartOpen(false);
          openEnquiry();
        }}
      />
    </>
  );
}

const styles = {
  navTop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    padding: '1.25rem 0',
    background: 'linear-gradient(180deg, rgba(10, 10, 10, 0.85) 0%, rgba(10, 10, 10, 0.3) 70%, transparent 100%)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  navScrolled: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    padding: '0.85rem 0',
    background: 'rgba(10, 10, 10, 0.94)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderBottom: '1px solid rgba(200, 169, 110, 0.22)',
    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.45)',
    transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  container: {
    width: '100%',
    maxWidth: '100%',
    padding: '0 2rem 0 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1.5rem',
  },
  logoWrapper: {
    display: 'inline-flex',
    alignItems: 'center',
    cursor: 'pointer',
    flexShrink: 0,
    background: 'transparent',
    padding: '0.25rem 0',
    borderRadius: 0,
    boxShadow: 'none',
    transition: 'transform 0.3s ease',
  },
  logoImg: {
    height: '36px',
    width: 'auto',
    objectFit: 'contain',
    display: 'block',
    filter: 'drop-shadow(0 2px 12px rgba(0, 0, 0, 0.45))',
    transition: 'transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94), filter 0.35s ease, height 0.35s ease',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.8rem',
  },
  navLinkBtn: {
    background: 'none',
    border: 'none',
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.82rem',
    fontWeight: 500,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    padding: '0.4rem 0',
    position: 'relative',
    transition: 'color 0.25s ease',
  },
  searchContainer: {
    position: 'relative',
    flex: '0 1 360px',
    display: 'flex',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  searchIcon: {
    position: 'absolute',
    left: '1rem',
    color: '#c8a96e',
    cursor: 'pointer',
  },
  searchInput: {
    width: '100%',
    padding: '0.55rem 1rem 0.55rem 2.6rem',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    border: '1px solid rgba(200, 169, 110, 0.28)',
    borderRadius: '24px',
    color: '#ffffff',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.85rem',
    outline: 'none',
    transition: 'all 0.25s ease',
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    left: 0,
    right: 0,
    backgroundColor: '#121212',
    borderRadius: '10px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
    border: '1px solid rgba(200, 169, 110, 0.3)',
    overflow: 'hidden',
    zIndex: 1050,
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.7rem 1rem',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  dropdownText: {
    fontSize: '0.85rem',
    color: '#ffffff',
    fontFamily: "'Inter', sans-serif",
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  actionsGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
    flexShrink: 0,
  },
  iconCircle: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(200, 169, 110, 0.25)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  badge: {
    position: 'absolute',
    top: '-3px',
    right: '-3px',
    backgroundColor: '#c8a96e',
    color: '#0a0a0a',
    fontSize: '0.65rem',
    fontWeight: '700',
    width: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    border: '1.5px solid #0a0a0a',
  },
  userDropdown: {
    position: 'absolute',
    top: 'calc(100% + 10px)',
    right: 0,
    backgroundColor: '#121212',
    borderRadius: '10px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.55)',
    border: '1px solid rgba(200, 169, 110, 0.3)',
    overflow: 'hidden',
    zIndex: 1050,
    minWidth: '220px',
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
  },
  userDropdownHeader: {
    padding: '0.85rem 1rem',
    fontWeight: '600',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#c8a96e',
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: '1rem',
    letterSpacing: '0.04em',
  },
  userDropdownItem: {
    padding: '0.75rem 1rem',
    cursor: 'pointer',
    color: 'rgba(255, 255, 255, 0.85)',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.82rem',
    transition: 'background-color 0.2s',
  },
  ctaButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.6rem 1.3rem',
    backgroundColor: '#c8a96e',
    color: '#0a0a0a',
    border: 'none',
    borderRadius: '2px',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.78rem',
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
    whiteSpace: 'nowrap',
  },
  hamburgerBtn: {
    display: 'none',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.3rem',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileSearchDrawer: {
    padding: '0.75rem 1rem 1rem',
    backgroundColor: 'rgba(18, 18, 18, 0.98)',
    borderTop: '1px solid rgba(200, 169, 110, 0.2)',
    borderBottom: '1px solid rgba(200, 169, 110, 0.3)',
  },
  mobileMenu: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#121212',
    borderBottom: '1px solid rgba(200, 169, 110, 0.3)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
    padding: '1.25rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    maxHeight: 'calc(100vh - 68px)',
    overflowY: 'auto',
  },
  mobileMenuItem: {
    background: 'none',
    border: 'none',
    color: '#ffffff',
    fontFamily: "'Inter', sans-serif",
    fontSize: '0.95rem',
    fontWeight: 500,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    textAlign: 'left',
    padding: '0.6rem 0',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    cursor: 'pointer',
  },
};
