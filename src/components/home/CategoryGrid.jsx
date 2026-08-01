import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../utils/seedData';
import { motion } from 'framer-motion';

const FALLBACK_MEN_IMG = "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80";

const CategoryGrid = () => {
  return (
    <section style={{ margin: '40px 0' }}>
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
          SHOP BY CATEGORY
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Explore our wide range of curated fashion & lifestyle collections</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '20px' }}>
        {CATEGORIES.map((cat) => (
          <motion.div
            key={cat.id}
            whileHover={{ scale: 1.06 }}
            transition={{ duration: 0.2 }}
          >
            <Link
              to={`/category/${cat.name.toLowerCase()}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                textDecoration: 'none'
              }}
            >
              <div
                style={{
                  width: '110px',
                  height: '110px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '3px solid var(--primary-light)',
                  boxShadow: 'var(--shadow-md)',
                  marginBottom: '10px',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK_MEN_IMG;
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-main)' }}>
                {cat.name}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default CategoryGrid;
