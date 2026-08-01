import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';

const Breadcrumbs = ({ currentItem = '' }) => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  return (
    <nav style={{ padding: '14px 0', fontSize: '12px', color: 'var(--text-muted)' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <Link to="/" style={{ color: 'var(--text-main)', fontWeight: '600' }}>Home</Link>
        {pathnames.map((name, index) => {
          const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1 && !currentItem;
          const formattedName = decodeURIComponent(name).charAt(0).toUpperCase() + decodeURIComponent(name).slice(1);

          return (
            <React.Fragment key={routeTo}>
              <FaChevronRight style={{ fontSize: '9px', color: 'var(--text-light)' }} />
              {isLast ? (
                <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{formattedName}</span>
              ) : (
                <Link to={routeTo} style={{ color: 'var(--text-main)', fontWeight: '600' }}>{formattedName}</Link>
              )}
            </React.Fragment>
          );
        })}
        {currentItem && (
          <>
            <FaChevronRight style={{ fontSize: '9px', color: 'var(--text-light)' }} />
            <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{currentItem}</span>
          </>
        )}
      </div>
    </nav>
  );
};

export default Breadcrumbs;
