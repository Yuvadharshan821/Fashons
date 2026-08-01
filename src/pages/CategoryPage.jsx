import React, { useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/product/ProductCard';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SkeletonCard from '../components/common/SkeletonCard';
import CompareModal from '../components/product/CompareModal';
import { FaFilter, FaSortAmountDown, FaTh, FaList, FaRedo } from 'react-icons/fa';

const ALL_COLORS = ['Black', 'White', 'Navy Blue', 'Yellow', 'Red', 'Silver', 'Olive Green', 'Peach', 'Teal'];

const CategoryPage = () => {
  const { categoryName } = useParams();
  const [searchParams] = useSearchParams();
  const subcategoryParam = searchParams.get('subcategory') || '';

  const { products, brands, loading } = useProducts();

  // Filter States
  const [selectedSubcategories, setSelectedSubcategories] = useState(subcategoryParam ? [subcategoryParam] : []);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [priceMax, setPriceMax] = useState(20000);
  const [minRating, setMinRating] = useState(0);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [minDiscount, setMinDiscount] = useState(0);
  const [sortBy, setSortBy] = useState('recommended');
  const [viewMode, setViewMode] = useState('grid');

  const formattedCat = categoryName ? categoryName.charAt(0).toUpperCase() + categoryName.slice(1) : 'All';

  // Extract Brand Names from Dynamic Firestore Brands collection
  const dynamicBrandNames = useMemo(() => {
    return brands.map(b => b.brandName || b.name).filter(Boolean);
  }, [brands]);

  // Available Subcategories for current category
  const availableSubcategories = useMemo(() => {
    const categoryProds = products.filter(p => p.category.toLowerCase() === categoryName?.toLowerCase());
    return Array.from(new Set(categoryProds.map(p => p.subcategory).filter(Boolean)));
  }, [products, categoryName]);

  // Filtering Logic
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Hide products marked as Out of Stock or Hidden
      if (p.status === 'Hidden' || p.status === 'Out of Stock') {
        return false;
      }
      // Category match
      if (categoryName && categoryName.toLowerCase() !== 'all' && p.category.toLowerCase() !== categoryName.toLowerCase()) {
        return false;
      }
      // Subcategory match
      if (selectedSubcategories.length > 0 && !selectedSubcategories.includes(p.subcategory)) {
        return false;
      }
      // Brand match (dynamic match against p.brand)
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) {
        return false;
      }
      // Price filter
      if ((p.finalPrice || p.price) > priceMax) {
        return false;
      }
      // Rating filter
      if (p.rating < minRating) {
        return false;
      }
      // Color match
      if (selectedColors.length > 0 && !p.colors?.some(c => selectedColors.includes(c))) {
        return false;
      }
      // Size match
      if (selectedSizes.length > 0 && !p.sizes?.some(s => selectedSizes.includes(s))) {
        return false;
      }
      // Discount filter
      if ((p.discount || 0) < minDiscount) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      const priceA = a.finalPrice || a.price;
      const priceB = b.finalPrice || b.price;
      if (sortBy === 'price-low') return priceA - priceB;
      if (sortBy === 'price-high') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'discount') return (b.discount || 0) - (a.discount || 0);
      return 0;
    });
  }, [products, categoryName, selectedSubcategories, selectedBrands, priceMax, minRating, selectedColors, selectedSizes, minDiscount, sortBy]);

  const toggleSubcategory = (sub) => {
    setSelectedSubcategories(prev =>
      prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]
    );
  };

  const toggleBrand = (brandName) => {
    setSelectedBrands(prev =>
      prev.includes(brandName) ? prev.filter(b => b !== brandName) : [...prev, brandName]
    );
  };

  const toggleColor = (color) => {
    setSelectedColors(prev =>
      prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
    );
  };

  const resetFilters = () => {
    setSelectedSubcategories([]);
    setSelectedBrands([]);
    setPriceMax(20000);
    setMinRating(0);
    setSelectedColors([]);
    setSelectedSizes([]);
    setMinDiscount(0);
    setSortBy('recommended');
  };

  return (
    <div className="container" style={{ paddingBottom: '50px' }}>
      <Breadcrumbs />

      {/* Title Header */}
      <div style={{ margin: '16px 0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800' }}>
            {formattedCat} Fashion & Lifestyle <span style={{ fontSize: '16px', color: 'var(--text-muted)', fontWeight: '500' }}>({filteredProducts.length} items)</span>
          </h1>
        </div>

        {/* Sort & View Mode Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <FaSortAmountDown style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontWeight: '600' }}>Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-input"
              style={{ width: '180px', padding: '8px 12px', fontSize: '13px' }}
            >
              <option value="recommended">Recommended</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
              <option value="newest">Newest Arrivals</option>
              <option value="discount">Better Discount</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '4px', backgroundColor: 'var(--surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '4px' }}>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                padding: '6px 10px',
                borderRadius: '4px',
                backgroundColor: viewMode === 'grid' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'grid' ? '#FFFFFF' : 'var(--text-muted)'
              }}
            >
              <FaTh />
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                padding: '6px 10px',
                borderRadius: '4px',
                backgroundColor: viewMode === 'list' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'list' ? '#FFFFFF' : 'var(--text-muted)'
              }}
            >
              <FaList />
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout: Sidebar Filters + Products Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '30px' }}>

        {/* Sidebar Filters */}
        <aside style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px', height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaFilter style={{ color: 'var(--primary)' }} /> FILTERS
            </h3>
            <button onClick={resetFilters} style={{ background: 'none', color: 'var(--primary)', fontSize: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaRedo style={{ fontSize: '10px' }} /> CLEAR ALL
            </button>
          </div>

          {/* Subcategories Filter */}
          {availableSubcategories.length > 0 && (
            <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '10px' }}>Subcategories</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '150px', overflowY: 'auto' }}>
                {availableSubcategories.map(sub => (
                  <label key={sub} style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedSubcategories.includes(sub)}
                      onChange={() => toggleSubcategory(sub)}
                    />
                    <span>{sub}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Dynamic Brands Filter (Loaded from Firestore 'brands' collection) */}
          <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '10px' }}>
              Brand ({dynamicBrandNames.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
              {dynamicBrandNames.map(brandName => (
                <label key={brandName} style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brandName)}
                    onChange={() => toggleBrand(brandName)}
                  />
                  <span>{brandName}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Slider Filter */}
          <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '10px' }}>
              Max Price: ₹{priceMax.toLocaleString()}
            </h4>
            <input
              type="range"
              min="500"
              max="20000"
              step="500"
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
          </div>

          {/* Rating Filter */}
          <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '10px' }}>Minimum Rating</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[4, 3, 2].map(star => (
                <label key={star} style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="ratingFilter"
                    checked={minRating === star}
                    onChange={() => setMinRating(star)}
                  />
                  <span>{star}★ & above</span>
                </label>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '10px' }}>Color</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {ALL_COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => toggleColor(color)}
                  style={{
                    padding: '4px 10px',
                    fontSize: '11px',
                    borderRadius: 'var(--radius-full)',
                    border: selectedColors.includes(color) ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                    backgroundColor: selectedColors.includes(color) ? 'var(--primary-light)' : 'transparent',
                    color: selectedColors.includes(color) ? 'var(--primary)' : 'var(--text-main)',
                    fontWeight: '600'
                  }}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

        </aside>

        {/* Product Cards Container */}
        <div>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(240px, 1fr))' : '1fr',
                gap: '20px'
              }}
            >
              {filteredProducts.map(prod => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          ) : (
            <div style={{ backgroundColor: 'var(--surface)', padding: '60px', textAlign: 'center', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>No Products Found</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>Try broadening your filter criteria or select a different brand.</p>
              <button onClick={resetFilters} className="btn-primary">
                RESET FILTERS
              </button>
            </div>
          )}
        </div>

      </div>

      <CompareModal />
    </div>
  );
};

export default CategoryPage;
