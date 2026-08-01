import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaCrown, FaStore, FaSignOutAlt, FaShieldAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const AdminLayout = () => {
  const navigate = useNavigate();
  const { userProfile, logout, toggleDemoAdminRole } = useAuth();

  const handleAdminLogout = () => {
    if (userProfile?.role === 'admin') {
      toggleDemoAdminRole();
    }
    toast.info("Logged out from Admin Control Panel");
    navigate('/admin-login');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#141414', color: '#F0F0F0', fontFamily: 'var(--font-body)' }}>
      {/* Admin Panel Header */}
      <header style={{ backgroundColor: '#1E1E1E', borderBottom: '2px solid #FF6B00', padding: '16px 24px', position: 'sticky', top: 0, zIndex: 1000 }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          
          {/* Logo & Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              backgroundColor: '#FF6B00',
              color: '#FFFFFF',
              fontWeight: '900',
              fontSize: '16px',
              padding: '6px 12px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <FaShieldAlt /> YUVA ADMIN PANEL
            </div>
            <span style={{ fontSize: '12px', color: '#888888', fontWeight: '600' }}>Store Data Management Portal</span>
          </div>

          {/* Right Admin Info & Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '13px', color: '#AAAAAA', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FaCrown style={{ color: '#FFD700' }} /> Connected: <strong style={{ color: '#FFFFFF' }}>admin@gmail.com</strong>
            </span>

            <Link
              to="/"
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: '700',
                padding: '8px 14px',
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                textDecoration: 'none'
              }}
            >
              <FaStore /> View Customer Store
            </Link>

            <button
              onClick={handleAdminLogout}
              style={{
                backgroundColor: '#FF3F6C',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: '700',
                padding: '8px 14px',
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                border: 'none'
              }}
            >
              <FaSignOutAlt /> Admin Logout
            </button>
          </div>

        </div>
      </header>

      {/* Main Admin Management Workspace */}
      <main style={{ padding: '30px 20px', maxWidth: '1400px', margin: '0 auto' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
