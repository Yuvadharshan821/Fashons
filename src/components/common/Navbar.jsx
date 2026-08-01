import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useProducts } from '../../context/ProductContext';
import AuthModal from './AuthModal';
import {
  FaSearch,
  FaHeart,
  FaShoppingBag,
  FaUser,
  FaMoon,
  FaSun,
  FaBars,
  FaTimes,
  FaHistory,
  FaTrash,
  FaCrown,
  FaChevronDown,
  FaLock
} from 'react-icons/fa';

const NAV_CATEGORIES = [
  {
    name: 'Men',
    subcategories: ['Topwear', 'Shirts', 'T-Shirts', 'Bottomwear', 'Jeans', 'Jackets', 'Footwear']
  },
  {
    name: 'Women',
    subcategories: ['Dresses', 'Kurti Sets', 'Tops & Tees', 'Ethnic Wear', 'Footwear', 'Beauty']
  },
  {
    name: 'Kids',
    subcategories: ['Clothing Sets', 'Boy Shirts', 'Girl Dresses', 'Footwear', 'Toys']
  },
  {
    name: 'Footwear',
    subcategories: ['Sports Shoes', 'Sneakers', 'Casual Shoes', 'Heels', 'Sandals']
  },
  {
    name: 'Beauty',
    subcategories: ['Makeup', 'Skincare', 'Fragrances', 'Haircare']
  },
  {
    name: 'Accessories',
    subcategories: ['Watches', 'Sunglasses', 'Bags & Wallets', 'Jewelry']
  },
  {
    name: 'Electronics',
    subcategories: ['Audio', 'Headphones', 'Smartwatches', 'Speakers']
  },
  {
    name: 'Home',
    subcategories: ['Decor', 'Cushion Covers', 'Bedding', 'Lighting']
  },
  {
    name: 'Sports',
    subcategories: ['Fitness Equipment', 'Activewear', 'Gym Accessories']
  }
];

const Navbar = () => {
  const navigate = useNavigate();
  const { userProfile, isAdmin, logout, isAuthModalOpen, closeAuthModal, openAuthModal } = useAuth();
  const { totalItemsCount } = useCart();
  const { wishlist } = useWishlist();
  const { isDarkMode, toggleTheme } = useTheme();
  const {
    products,
    searchQuery,
    setSearchQuery,
    searchHistory,
    addSearchToHistory,
    clearSearchHistory
  } = useProducts();

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const searchRef = useRef(null);

  // Close search suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter matching search suggestions (only Available items)
  const matchingProducts = searchQuery.trim()
    ? products.filter(p => p.status !== 'Hidden' && p.status !== 'Out of Stock')
        .filter(p =>
          (p.name || p.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.brand || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.category || '').toLowerCase().includes(searchQuery.toLowerCase())
        ).slice(0, 5)
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      addSearchToHistory(searchQuery);
      setIsSearchFocused(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSelectHistory = (term) => {
    setSearchQuery(term);
    addSearchToHistory(term);
    setIsSearchFocused(false);
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  return (
    <>
      <header className="glass-header">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '80px', gap: '20px' }}>

          {/* Left: Mobile Toggle & Brand Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="mobile-only"
              style={{ background: 'none', fontSize: '20px', color: 'var(--text-main)', display: 'none' }}
            >
              {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>

            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                background: 'linear-gradient(135deg, #FF6B00, #FF3F6C)',
                color: '#FFFFFF',
                fontWeight: '900',
                fontSize: '18px',
                padding: '6px 14px',
                borderRadius: '8px',
                letterSpacing: '0.5px',
                boxShadow: 'var(--shadow-orange)',
                whiteSpace: 'nowrap'
              }}>
                YUVA-FASHION WORLD
              </div>
            </Link>
          </div>

          {/* Center: Category Links with Mega Menu */}
          <nav style={{ display: 'flex', gap: '24px', alignItems: 'center', height: '100%' }} className="desktop-only">
            {NAV_CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                onMouseEnter={() => setActiveMegaMenu(cat.name)}
                onMouseLeave={() => setActiveMegaMenu(null)}
                style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center' }}
              >
                <Link
                  to={`/category/${cat.name.toLowerCase()}`}
                  style={{
                    fontSize: '13px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    color: activeMegaMenu === cat.name ? 'var(--primary)' : 'var(--text-main)',
                    borderBottom: activeMegaMenu === cat.name ? '3px solid var(--primary)' : '3px solid transparent',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'var(--transition)'
                  }}
                >
                  {cat.name}
                </Link>

                {/* Mega Menu Dropdown */}
                {activeMegaMenu === cat.name && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '80px',
                      left: '-20px',
                      backgroundColor: 'var(--surface)',
                      boxShadow: 'var(--shadow-lg)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
                      padding: '20px 24px',
                      minWidth: '220px',
                      zIndex: 1100,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>
                      Popular Subcategories
                    </span>
                    {cat.subcategories.map(sub => (
                      <Link
                        key={sub}
                        to={`/category/${cat.name.toLowerCase()}?subcategory=${encodeURIComponent(sub)}`}
                        style={{ fontSize: '13px', color: 'var(--text-main)', fontWeight: '500' }}
                        onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                        onMouseLeave={(e) => e.target.style.color = 'var(--text-main)'}
                      >
                        {sub}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Right Center: Search Bar with Autocomplete */}
          <div ref={searchRef} style={{ position: 'relative', flex: 1, maxWidth: '380px' }}>
            <form onSubmit={handleSearchSubmit}>
              <div style={{ position: 'relative' }}>
                <FaSearch style={{ position: 'absolute', left: '14px', top: '13px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Search Yuva-Fashion World..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  className="form-input"
                  style={{
                    paddingLeft: '40px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--bg-main)',
                    fontSize: '13px'
                  }}
                />
              </div>
            </form>

            {/* Live Search Suggestions Dropdown */}
            {isSearchFocused && (
              <div
                style={{
                  position: 'absolute',
                  top: '46px',
                  left: 0,
                  right: 0,
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  zIndex: 1200,
                  padding: '12px 0',
                  maxHeight: '360px',
                  overflowY: 'auto'
                }}
              >
                {/* Search History */}
                {!searchQuery && searchHistory.length > 0 && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 16px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
                      <span>RECENT SEARCHES</span>
                      <button onClick={clearSearchHistory} style={{ background: 'none', color: 'var(--danger)', fontSize: '11px' }}>
                        <FaTrash /> Clear
                      </button>
                    </div>
                    {searchHistory.map((term, index) => (
                      <div
                        key={index}
                        onClick={() => handleSelectHistory(term)}
                        style={{
                          padding: '10px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          cursor: 'pointer',
                          fontSize: '13px'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <FaHistory style={{ color: 'var(--text-muted)', fontSize: '12px' }} />
                        <span>{term}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Matching Products Suggestions */}
                {searchQuery && matchingProducts.length > 0 && (
                  <div>
                    <div style={{ padding: '6px 16px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' }}>
                      MATCHING PRODUCTS
                    </div>
                    {matchingProducts.map(prod => (
                      <Link
                        key={prod.id}
                        to={`/product/${prod.id}`}
                        onClick={() => setIsSearchFocused(false)}
                        style={{
                          padding: '10px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          transition: 'var(--transition)'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <img src={prod.image || prod.images?.[0]} alt={prod.name} style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover' }} />
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                          <div style={{ fontSize: '13px', fontWeight: '600', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                            {prod.name || prod.title}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: '700' }}>
                            ₹{prod.finalPrice || prod.price}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {searchQuery && matchingProducts.length === 0 && (
                  <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    No products found matching "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Icons: Theme, Wishlist, Cart, Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              style={{
                background: 'none',
                fontSize: '18px',
                color: isDarkMode ? '#FFD700' : 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-main)'
              }}
              title="Toggle Dark/Light Mode"
            >
              {isDarkMode ? <FaSun /> : <FaMoon />}
            </button>

            {/* Wishlist Icon */}
            <Link to="/wishlist" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              <FaHeart style={{ fontSize: '18px', color: 'var(--text-main)' }} />
              <span style={{ fontSize: '10px', fontWeight: '700', marginTop: '2px' }}>Wishlist</span>
              {wishlist.length > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-4px',
                    backgroundColor: 'var(--danger)',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: '800',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Icon */}
            <Link to="/cart" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              <FaShoppingBag style={{ fontSize: '18px', color: 'var(--text-main)' }} />
              <span style={{ fontSize: '10px', fontWeight: '700', marginTop: '2px' }}>Bag</span>
              {totalItemsCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-4px',
                    backgroundColor: 'var(--primary)',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: '800',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {totalItemsCount}
                </span>
              )}
            </Link>

            {/* User Profile / Admin Menu */}
            <div
              style={{ position: 'relative' }}
              onMouseEnter={() => setIsProfileDropdownOpen(true)}
              onMouseLeave={() => setIsProfileDropdownOpen(false)}
            >
              {userProfile ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                  <img
                    src={userProfile.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
                    alt={userProfile.name}
                    style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <span style={{ fontSize: '10px', fontWeight: '700', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '2px' }}>
                    {isAdmin && <FaCrown style={{ color: '#FFD700' }} />} Profile <FaChevronDown style={{ fontSize: '8px' }} />
                  </span>
                </div>
              ) : (
                <button
                  onClick={() => setIsAuthOpen(true)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'none' }}
                >
                  <FaUser style={{ fontSize: '18px', color: 'var(--text-main)' }} />
                  <span style={{ fontSize: '10px', fontWeight: '700', marginTop: '2px' }}>Profile</span>
                </button>
              )}

              {/* Profile Dropdown */}
              {isProfileDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '40px',
                    right: 0,
                    backgroundColor: 'var(--surface)',
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    width: '220px',
                    padding: '12px 0',
                    zIndex: 1300
                  }}
                >
                  {userProfile && (
                    <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-color)', marginBottom: '8px' }}>
                      <div style={{ fontSize: '14px', fontWeight: '700' }}>{userProfile.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{userProfile.email}</div>
                      {isAdmin && (
                        <span className="badge-discount" style={{ marginTop: '4px', display: 'inline-block' }}>ADMIN USER</span>
                      )}
                    </div>
                  )}

                  <Link to="/profile" style={{ display: 'block', padding: '8px 16px', fontSize: '13px', color: 'var(--text-main)', fontWeight: '500' }}>
                    My Profile
                  </Link>
                  <Link to="/orders" style={{ display: 'block', padding: '8px 16px', fontSize: '13px', color: 'var(--text-main)', fontWeight: '500' }}>
                    My Orders & Tracking
                  </Link>
                  <Link to="/wishlist" style={{ display: 'block', padding: '8px 16px', fontSize: '13px', color: 'var(--text-main)', fontWeight: '500' }}>
                    My Wishlist
                  </Link>

                  {isAdmin ? (
                    <Link to="/admin" style={{ display: 'block', padding: '8px 16px', fontSize: '13px', color: 'var(--primary)', fontWeight: '700' }}>
                      👑 Admin Dashboard
                    </Link>
                  ) : (
                    <Link to="/admin-login" style={{ display: 'block', padding: '8px 16px', fontSize: '13px', color: 'var(--primary)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FaLock /> Admin Login
                    </Link>
                  )}

                  {userProfile && (
                    <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '8px', paddingTop: '8px' }}>
                      <button
                        onClick={logout}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '8px 16px',
                          fontSize: '13px',
                          color: 'var(--danger)',
                          fontWeight: '600',
                          background: 'none'
                        }}
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthOpen || isAuthModalOpen} onClose={() => { setIsAuthOpen(false); closeAuthModal(); }} />
    </>
  );
};

export default Navbar;
