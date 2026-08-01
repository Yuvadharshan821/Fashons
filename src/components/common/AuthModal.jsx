import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FaGoogle, FaPhoneAlt, FaEnvelope, FaLock, FaUser, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const AuthModal = ({ isOpen, onClose }) => {
  const {
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    sendPhoneOTP,
    resetPassword
  } = useAuth();

  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    otp: ''
  });
  const [loading, setLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [otpSent, setOtpSent] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(formData.email, formData.password);
        onClose();
      } else if (mode === 'register') {
        await registerWithEmail(formData.name, formData.email, formData.password, formData.phone);
        onClose();
      } else if (mode === 'forgot') {
        await resetPassword(formData.email);
        setMode('login');
      } else if (mode === 'phone') {
        if (!otpSent) {
          const res = await sendPhoneOTP(formData.phone, 'recaptcha-container');
          setConfirmationResult(res);
          setOtpSent(true);
        } else {
          await confirmationResult.confirm(formData.otp);
          onClose();
        }
      }
    } catch (err) {
      console.error("Auth submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await loginWithGoogle();
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AnimatePresence>
      <div className="modal-overlay" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="modal-content"
          style={{ maxWidth: '440px' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'none',
              fontSize: '18px',
              color: 'var(--text-muted)'
            }}
          >
            <FaTimes />
          </button>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              fontSize: '22px',
              marginBottom: '12px'
            }}>
              🛍️
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: '800' }}>
              {mode === 'login' && 'Welcome Back to Yuva-Fashion World'}
              {mode === 'register' && 'Create Your Yuva-Fashion Account'}
              {mode === 'phone' && 'Phone OTP Login'}
              {mode === 'forgot' && 'Reset Password'}
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Discover 100,000+ top fashion & lifestyle collections
            </p>
          </div>

          <div id="recaptcha-container"></div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '6px' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <FaUser style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                    required
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '6px' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <FaEnvelope style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                    required
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register') && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '600' }}>Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      style={{ background: 'none', color: 'var(--primary)', fontSize: '12px', fontWeight: '600' }}
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <FaLock style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                    required
                  />
                </div>
              </div>
            )}

            {mode === 'phone' && (
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '6px' }}>Phone Number (with +91)</label>
                <div style={{ position: 'relative' }}>
                  <FaPhoneAlt style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    name="phone"
                    placeholder="+91 9876543210"
                    value={formData.phone}
                    onChange={handleChange}
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                    required
                    disabled={otpSent}
                  />
                </div>
                {otpSent && (
                  <div style={{ marginTop: '14px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '6px' }}>Enter 6-Digit OTP</label>
                    <input
                      type="text"
                      name="otp"
                      placeholder="123456"
                      value={formData.otp}
                      onChange={handleChange}
                      className="form-input"
                      required
                    />
                  </div>
                )}
              </div>
            )}

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
              {loading ? 'Processing...' : (
                mode === 'login' ? 'LOGIN' :
                mode === 'register' ? 'CREATE ACCOUNT' :
                mode === 'forgot' ? 'SEND RESET LINK' :
                otpSent ? 'VERIFY OTP' : 'SEND OTP'
              )}
            </button>
          </form>

          {/* Social Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>OR</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
          </div>

          {/* Alternative Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button onClick={handleGoogleSignIn} className="btn-secondary" style={{ width: '100%' }}>
              <FaGoogle style={{ color: '#EA4335' }} /> Continue with Google
            </button>
          </div>

          {/* Footer toggle link */}
          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>
            {mode === 'login' ? (
              <>New to Yuva-Fashion World? <button type="button" onClick={() => setMode('register')} style={{ background: 'none', color: 'var(--primary)', fontWeight: '700' }}>Register Now</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => setMode('login')} style={{ background: 'none', color: 'var(--primary)', fontWeight: '700' }}>Login</button></>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;
