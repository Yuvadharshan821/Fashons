import React from 'react';
import HeroCarousel from '../components/home/HeroCarousel';
import CategoryGrid from '../components/home/CategoryGrid';
import FlashSaleSection from '../components/home/FlashSaleSection';
import TopBrandsBanner from '../components/home/TopBrandsBanner';
import ReviewsCarousel from '../components/home/ReviewsCarousel';
import ProductCard from '../components/product/ProductCard';
import SkeletonCard from '../components/common/SkeletonCard';
import CompareModal from '../components/product/CompareModal';
import { useProducts } from '../context/ProductContext';
import { Link } from 'react-router-dom';
import { FaFire, FaAward } from 'react-icons/fa';

const Home = () => {
  const { products, loading } = useProducts();

  // Filter out Hidden or Out of Stock products for User views
  const availableProducts = products.filter(p => p.status !== 'Hidden' && p.status !== 'Out of Stock');
  const trendingProducts = availableProducts.filter(p => p.isTrending).slice(0, 4);
  const bestSellerProducts = availableProducts.filter(p => p.isBestSeller).slice(0, 4);

  return (
    <div className="container" style={{ paddingBottom: '40px' }}>
      {/* Hero Banner Slider */}
      <HeroCarousel />

      {/* Category Icons Grid */}
      <CategoryGrid />

      {/* Flash Sale Section with Realtime Timer */}
      <FlashSaleSection />

      {/* Trending Now Section */}
      <section style={{ margin: '50px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FaFire style={{ color: 'var(--primary)', fontSize: '24px' }} />
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '800' }}>TRENDING NOW AT YUVA FASHION</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Top picks loved by fashion lovers</p>
            </div>
          </div>
          <Link to="/category/men" className="btn-outline-primary" style={{ fontSize: '13px' }}>
            VIEW ALL
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
          {loading
            ? [...Array(4)].map((_, i) => <SkeletonCard key={i} />)
            : trendingProducts.map(prod => <ProductCard key={prod.id} product={prod} />)
          }
        </div>
      </section>

      {/* Offers & Coupon Banner */}
      <div style={{
        margin: '50px 0',
        background: 'linear-gradient(135deg, #FF6B00 0%, #FF3F6C 100%)',
        borderRadius: 'var(--radius-lg)',
        padding: '36px',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px',
        boxShadow: 'var(--shadow-orange)'
      }}>
        <div>
          <span style={{ backgroundColor: '#FFFFFF', color: 'var(--primary)', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '11px', fontWeight: '800' }}>
            SPECIAL OFFER
          </span>
          <h2 style={{ fontSize: '28px', fontWeight: '900', marginTop: '8px', color: '#FFFFFF' }}>FLAT 20% OFF ON YOUR FIRST BAG</h2>
          <p style={{ fontSize: '14px', opacity: 0.9, marginTop: '4px' }}>Use promo code <strong style={{ textDecoration: 'underline' }}>YUVA20</strong> during checkout</p>
        </div>
        <Link to="/category/women" className="btn-secondary" style={{ backgroundColor: '#FFFFFF', color: 'var(--primary)', fontWeight: '800' }}>
          CLAIM OFFER NOW
        </Link>
      </div>

      {/* Best Sellers Section */}
      <section style={{ margin: '50px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FaAward style={{ color: '#FFB400', fontSize: '24px' }} />
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '800' }}>BEST SELLERS</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Highest rated styles on Yuva-Fashion World</p>
            </div>
          </div>
          <Link to="/category/footwear" className="btn-outline-primary" style={{ fontSize: '13px' }}>
            VIEW ALL
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
          {loading
            ? [...Array(4)].map((_, i) => <SkeletonCard key={i} />)
            : bestSellerProducts.map(prod => <ProductCard key={prod.id} product={prod} />)
          }
        </div>
      </section>

      {/* Top Brands Grid */}
      <TopBrandsBanner />

      {/* Verified Reviews Carousel */}
      <ReviewsCarousel />

      {/* Product Comparison Drawer */}
      <CompareModal />
    </div>
  );
};

export default Home;
