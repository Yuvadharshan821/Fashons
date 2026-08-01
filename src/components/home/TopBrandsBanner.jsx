import React from 'react';
import { useProducts } from '../../context/ProductContext';
import { motion } from 'framer-motion';

const TopBrandsBanner = () => {
  const { brands } = useProducts();

  if (!brands || brands.length === 0) return null;

  return (
    <section style={{ margin: '50px 0', backgroundColor: 'var(--surface)', padding: '36px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <span style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase' }}>
          OFFICIAL PARTNERS
        </span>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginTop: '4px' }}>TOP BRAND BARGAINS</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '20px', alignItems: 'center' }}>
        {brands.map(brand => (
          <motion.div
            key={brand.id}
            whileHover={{ scale: 1.05 }}
            style={{
              backgroundColor: 'var(--bg-main)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              textAlign: 'center',
              border: '1px solid var(--border-color)',
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '900',
              fontSize: '18px',
              margin: '0 auto 8px'
            }}>
              {(brand.brandName || brand.name || 'B').charAt(0).toUpperCase()}
            </div>
            <div style={{ fontSize: '13px', fontWeight: '700' }}>{brand.brandName || brand.name}</div>
            <div style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: '700', marginTop: '2px' }}>Min 40% OFF</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default TopBrandsBanner;
