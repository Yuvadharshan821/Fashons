import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
      <div style={{ fontSize: '72px', fontWeight: '900', color: 'var(--primary)', lineHeight: 1 }}>404</div>
      <h2 style={{ fontSize: '24px', fontWeight: '800', margin: '16px 0 8px' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
        We couldn't find the page you were looking for. It might have been moved or deleted.
      </p>
      <Link to="/" className="btn-primary" style={{ padding: '14px 32px' }}>
        RETURN TO HOMEPAGE
      </Link>
    </div>
  );
};

export default NotFound;
