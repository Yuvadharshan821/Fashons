import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/product/ProductCard';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { FaHeart, FaShoppingBag } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const WishlistPage = () => {
  const { wishlist, moveAllToCart } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <FaHeart style={{ fontSize: '64px', color: 'var(--danger)', marginBottom: '16px' }} />
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>Your Wishlist is Empty</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
          Save items that you like in your wishlist to review or buy them later.
        </p>
        <Link to="/category/women" className="btn-primary" style={{ padding: '14px 32px' }}>
          CONTINUE SHOPPING
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>
          MY WISHLIST <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: '500' }}>({wishlist.length} items)</span>
        </h1>

        <button onClick={moveAllToCart} className="btn-primary" style={{ fontSize: '13px' }}>
          <FaShoppingBag /> MOVE ALL TO BAG
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
        {wishlist.map(prod => (
          <ProductCard key={prod.id} product={prod} />
        ))}
      </div>
    </div>
  );
};

export default WishlistPage;
