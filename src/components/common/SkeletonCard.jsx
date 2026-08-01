import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="product-card" style={{ height: '380px', display: 'flex', flexDirection: 'column' }}>
      <div className="skeleton" style={{ height: '240px', width: '100%' }}></div>
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        <div className="skeleton" style={{ height: '14px', width: '40%' }}></div>
        <div className="skeleton" style={{ height: '18px', width: '85%' }}></div>
        <div className="skeleton" style={{ height: '16px', width: '60%', marginTop: 'auto' }}></div>
      </div>
    </div>
  );
};

export default SkeletonCard;
