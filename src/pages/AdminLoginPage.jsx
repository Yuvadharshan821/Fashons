import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaEnvelope, FaShieldAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { toggleDemoAdminRole, isAdmin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAdminLogin = (e) => {
    e.preventDefault();
    setError('');

    // Validate hardcoded credentials: admin@gmail.com / 123456
    if (email.trim().toLowerCase() === 'admin@gmail.com' && password.trim() === '123456') {
      toast.success("🔑 Admin Login Successful!");
      if (!isAdmin) {
        toggleDemoAdminRole();
      }
      navigate('/admin-dashboard');
    } else {
      const errMsg = "Invalid Admin Credentials! Use admin@gmail.com / 123456";
      setError(errMsg);
      toast.error(errMsg);
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '60px auto', backgroundColor: '#1E1E1E', padding: '36px', borderRadius: '12px', border: '1px solid #333333', boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }}>
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: 'rgba(255, 107, 0, 0.15)',
          color: '#FF6B00',
          fontSize: '26px',
          marginBottom: '12px'
        }}>
          <FaShieldAlt />
        </div>
        <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#FFFFFF' }}>Admin Portal Login</h1>
        <p style={{ fontSize: '13px', color: '#888888', marginTop: '4px' }}>
          Yuva-Fashion World Store Data Management
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(255, 63, 108, 0.15)', color: '#FF3F6C', padding: '12px', borderRadius: '6px', fontSize: '13px', fontWeight: '700', marginBottom: '20px', textAlign: 'center' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div>
          <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px', color: '#CCCCCC' }}>Admin Email</label>
          <div style={{ position: 'relative' }}>
            <FaEnvelope style={{ position: 'absolute', left: '14px', top: '15px', color: '#666666' }} />
            <input
              type="email"
              placeholder="admin@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '40px', backgroundColor: '#141414', borderColor: '#333333', color: '#FFFFFF' }}
              required
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px', color: '#CCCCCC' }}>Admin Password</label>
          <div style={{ position: 'relative' }}>
            <FaLock style={{ position: 'absolute', left: '14px', top: '15px', color: '#666666' }} />
            <input
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '40px', backgroundColor: '#141414', borderColor: '#333333', color: '#FFFFFF' }}
              required
            />
          </div>
        </div>

        <div style={{ backgroundColor: '#141414', padding: '12px 14px', borderRadius: '6px', fontSize: '11px', color: '#888888', lineHeight: 1.5, border: '1px solid #282828' }}>
          🔒 <strong>Hardcoded Admin Credentials:</strong><br />
          Email: <code style={{ color: '#FF6B00' }}>admin@gmail.com</code> | Password: <code style={{ color: '#FF6B00' }}>123456</code>
        </div>

        <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', marginTop: '6px' }}>
          LOG IN TO ADMIN DASHBOARD
        </button>
      </form>
    </div>
  );
};

export default AdminLoginPage;
