import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { FaUser, FaPhone, FaEnvelope, FaLock, FaCrown, FaCheck } from 'react-icons/fa';
import { toast } from 'react-toastify';

const UserProfilePage = () => {
  const { userProfile, updateUserProfileData, resetPassword, isAdmin, toggleDemoAdminRole } = useAuth();

  const [formData, setFormData] = useState({
    name: userProfile?.name || 'Shopper',
    phone: userProfile?.phone || '',
    photoURL: userProfile?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
  });

  const handleUpdate = async (e) => {
    e.preventDefault();
    await updateUserProfileData(formData);
  };

  const handleResetPass = async () => {
    if (userProfile?.email) {
      await resetPassword(userProfile.email);
    } else {
      toast.info("Password reset link triggered");
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '20px 0' }}>MY ACCOUNT & PROFILE</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: '40px' }}>

        {/* Left Sidebar Profile Card */}
        <div style={{ backgroundColor: 'var(--surface)', padding: '30px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', textAlign: 'center', height: 'fit-content' }}>
          <img
            src={formData.photoURL}
            alt={formData.name}
            style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 16px', border: '3px solid var(--primary)' }}
          />
          <h2 style={{ fontSize: '18px', fontWeight: '800' }}>{formData.name}</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>{userProfile?.email}</p>

          {isAdmin && (
            <div className="badge-discount" style={{ display: 'inline-block', backgroundColor: 'var(--primary)', marginBottom: '16px' }}>
              👑 SYSTEM ADMINISTRATOR
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '16px' }}>
            <button
              onClick={toggleDemoAdminRole}
              className="btn-outline-primary"
              style={{ width: '100%', fontSize: '12px', padding: '10px' }}
            >
              Toggle Demo Admin Mode
            </button>
          </div>
        </div>

        {/* Right Details & Edit Form */}
        <div style={{ backgroundColor: 'var(--surface)', padding: '30px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            Personal Details
          </h3>

          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px' }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <FaUser style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <FaEnvelope style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  value={userProfile?.email || 'customer@myntra.com'}
                  disabled
                  className="form-input"
                  style={{ paddingLeft: '40px', backgroundColor: 'var(--bg-main)' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px' }}>Mobile Phone Number</label>
              <div style={{ position: 'relative' }}>
                <FaPhone style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="+91 9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px' }}>Profile Avatar Image URL</label>
              <input
                type="text"
                value={formData.photoURL}
                onChange={(e) => setFormData({ ...formData, photoURL: e.target.value })}
                className="form-input"
              />
            </div>

            <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                <FaCheck /> SAVE CHANGES
              </button>
              <button type="button" onClick={handleResetPass} className="btn-secondary" style={{ flex: 1 }}>
                <FaLock /> CHANGE PASSWORD
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

export default UserProfilePage;
