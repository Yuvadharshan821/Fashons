import React from 'react';
import Breadcrumbs from '../components/common/Breadcrumbs';

const AboutPage = () => {
  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <div style={{ maxWidth: '800px', margin: '30px auto', backgroundColor: 'var(--surface)', padding: '40px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', lineHeight: 1.7 }}>
        <h1 style={{ fontSize: '28px', fontWeight: '900', color: 'var(--primary)', marginBottom: '16px', textAlign: 'center' }}>
          ABOUT YUVA-FASHION WORLD
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--text-muted)', marginBottom: '20px' }}>
          Yuva-Fashion World is an emerging fashion & lifestyle platform delivering high quality apparel, footwear, accessories, beauty, and electronics across India. We bring together top brands with instant UPI payments and real-time order tracking.
        </p>

        <h3 style={{ fontSize: '18px', fontWeight: '800', margin: '24px 0 10px' }}>OUR VISION</h3>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
          To make online fashion shopping effortless, trustworthy, and delightful for everyone. With our real-time Firestore catalog, 100% original product guarantee, and simple UPI payments, we continue to innovate fashion retail.
        </p>
      </div>
    </div>
  );
};

export default AboutPage;
