import React from 'react';
import { REVIEWS } from '../../utils/seedData';
import { FaStar, FaQuoteLeft } from 'react-icons/fa';

const ReviewsCarousel = () => {
  return (
    <section style={{ margin: '50px 0' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800' }}>WHAT OUR CUSTOMERS SAY</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Over 5 Million happy fashion lovers across India</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {REVIEWS.map(rev => (
          <div
            key={rev.id}
            style={{
              backgroundColor: 'var(--surface)',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-sm)',
              position: 'relative'
            }}
          >
            <FaQuoteLeft style={{ fontSize: '24px', color: 'var(--primary-light)', position: 'absolute', top: '20px', right: '20px' }} />
            <div style={{ display: 'flex', gap: '4px', color: 'var(--star-yellow)', marginBottom: '12px' }}>
              {[...Array(rev.rating)].map((_, i) => (
                <FaStar key={i} />
              ))}
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-main)', fontStyle: 'italic', marginBottom: '16px', lineHeight: 1.5 }}>
              "{rev.comment}"
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700' }}>{rev.user}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{rev.date}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ReviewsCarousel;
