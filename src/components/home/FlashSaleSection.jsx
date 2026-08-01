import React, { useState, useEffect } from 'react';
import ProductCard from '../product/ProductCard';
import { useProducts } from '../../context/ProductContext';
import { FaClock, FaBolt } from 'react-icons/fa';

const FlashSaleSection = () => {
  const { products } = useProducts();
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 42, seconds: 19 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flashProducts = products.filter(p => p.discount >= 40).slice(0, 4);

  return (
    <section style={{ margin: '40px 0', backgroundColor: 'var(--surface)', padding: '28px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            backgroundColor: 'var(--primary)',
            color: '#FFFFFF',
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px'
          }}>
            <FaBolt />
          </div>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Flash Sale Deals</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Top deals ending soon. Grab before stock runs out!</p>
          </div>
        </div>

        {/* Real-time Countdown Timer Box */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'var(--primary-light)', padding: '8px 16px', borderRadius: 'var(--radius-md)' }}>
          <FaClock style={{ color: 'var(--primary)', fontSize: '16px' }} />
          <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-main)' }}>Ends in:</span>
          <div style={{ display: 'flex', gap: '6px', fontWeight: '800', fontSize: '15px', color: 'var(--primary)' }}>
            <span style={{ backgroundColor: 'var(--primary)', color: '#FFFFFF', padding: '4px 8px', borderRadius: '4px' }}>
              {String(timeLeft.hours).padStart(2, '0')}
            </span>
            :
            <span style={{ backgroundColor: 'var(--primary)', color: '#FFFFFF', padding: '4px 8px', borderRadius: '4px' }}>
              {String(timeLeft.minutes).padStart(2, '0')}
            </span>
            :
            <span style={{ backgroundColor: 'var(--primary)', color: '#FFFFFF', padding: '4px 8px', borderRadius: '4px' }}>
              {String(timeLeft.seconds).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {flashProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default FlashSaleSection;
