import React from 'react';
import { useProducts } from '../../context/ProductContext';
import { useCart } from '../../context/CartContext';
import { FaTimes, FaExchangeAlt, FaShoppingBag, FaStar } from 'react-icons/fa';

const CompareModal = () => {
  const { compareList, toggleCompare, clearCompareList } = useProducts();
  const { addToCart } = useCart();

  if (compareList.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        padding: '16px 20px',
        zIndex: 1500,
        maxWidth: '500px',
        width: '90%'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '700', color: 'var(--primary)' }}>
          <FaExchangeAlt /> Compare Products ({compareList.length}/3)
        </div>
        <button onClick={clearCompareList} style={{ background: 'none', color: 'var(--text-muted)', fontSize: '14px' }}>
          <FaTimes />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${compareList.length}, 1fr)`, gap: '12px' }}>
        {compareList.map(prod => (
          <div key={prod.id} style={{ position: 'relative', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '10px', textAlign: 'center' }}>
            <button
              onClick={() => toggleCompare(prod)}
              style={{ position: 'absolute', top: '4px', right: '4px', background: 'none', color: 'var(--danger)', fontSize: '11px' }}
            >
              <FaTimes />
            </button>
            <img src={prod.images[0]} alt={prod.title} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px', marginBottom: '6px' }} />
            <div style={{ fontSize: '11px', fontWeight: '700', height: '28px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{prod.title}</div>
            <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)', margin: '4px 0' }}>₹{prod.finalPrice}</div>
            <div className="rating-badge" style={{ fontSize: '10px', padding: '2px 4px', display: 'inline-flex' }}>
              {prod.rating} <FaStar style={{ fontSize: '8px' }} />
            </div>
            <button
              onClick={() => addToCart(prod)}
              className="btn-primary"
              style={{ width: '100%', padding: '4px 6px', fontSize: '10px', marginTop: '8px' }}
            >
              <FaShoppingBag /> ADD
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CompareModal;
