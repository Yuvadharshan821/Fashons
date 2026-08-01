import React from 'react';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { FaExchangeAlt, FaShoppingBag, FaStar, FaTimes } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const ComparePage = () => {
  const { compareList, toggleCompare, clearCompareList } = useProducts();
  const { addToCart } = useCart();

  if (compareList.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <FaExchangeAlt style={{ fontSize: '64px', color: 'var(--primary)', marginBottom: '16px' }} />
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>No Products Selected to Compare</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
          Click on the compare icon on product cards to add items for side-by-side comparison.
        </p>
        <Link to="/category/men" className="btn-primary" style={{ padding: '14px 32px' }}>
          EXPLORE CATALOG
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800' }}>PRODUCT COMPARISON ({compareList.length}/3)</h1>
        <button onClick={clearCompareList} className="btn-secondary" style={{ fontSize: '12px' }}>
          CLEAR ALL
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${compareList.length}, 1fr)`, gap: '20px' }}>
        {compareList.map(prod => (
          <div key={prod.id} style={{ backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', padding: '24px', position: 'relative' }}>
            <button
              onClick={() => toggleCompare(prod)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', color: 'var(--danger)', fontSize: '16px' }}
            >
              <FaTimes />
            </button>
            <img src={prod.images[0]} alt="" style={{ width: '100%', height: '260px', objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: '16px' }} />
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase' }}>{prod.brand}</div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', margin: '4px 0 10px' }}>{prod.title}</h3>
            <div style={{ fontSize: '20px', fontWeight: '900', color: 'var(--primary)', marginBottom: '10px' }}>₹{prod.finalPrice}</div>
            <div className="rating-badge" style={{ fontSize: '12px', marginBottom: '16px', display: 'inline-flex' }}>
              {prod.rating} <FaStar style={{ fontSize: '10px' }} /> ({prod.reviewsCount} reviews)
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <div><strong>Category:</strong> {prod.category}</div>
              <div><strong>Subcategory:</strong> {prod.subcategory}</div>
              <div><strong>Available Sizes:</strong> {prod.sizes?.join(', ')}</div>
              <div><strong>Available Colors:</strong> {prod.colors?.join(', ')}</div>
            </div>

            <button
              onClick={() => addToCart(prod)}
              className="btn-primary"
              style={{ width: '100%', padding: '12px', marginTop: '20px' }}
            >
              <FaShoppingBag /> ADD TO BAG
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ComparePage;
