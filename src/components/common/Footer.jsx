import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube, FaShieldAlt, FaUndo, FaTruck, FaEnvelope, FaLock } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      toast.success("Thank you for subscribing to Yuva-Fashion World Insider!");
      setNewsletterEmail('');
    }
  };

  return (
    <footer style={{ backgroundColor: 'var(--surface)', borderTop: '1px solid var(--border-color)', marginTop: '60px', paddingTop: '50px', paddingBottom: '30px' }}>
      <div className="container">

        {/* Guarantee Banner */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', paddingBottom: '40px', borderBottom: '1px solid var(--border-color)', marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <FaShieldAlt style={{ fontSize: '32px', color: 'var(--primary)' }} />
            <div>
              <div style={{ fontSize: '14px', fontWeight: '700' }}>100% ORIGINAL</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>guarantee for all products on Yuva-Fashion World</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <FaUndo style={{ fontSize: '32px', color: 'var(--primary)' }} />
            <div>
              <div style={{ fontSize: '14px', fontWeight: '700' }}>Return within 14days</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>of receiving your order</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <FaTruck style={{ fontSize: '32px', color: 'var(--primary)' }} />
            <div>
              <div style={{ fontSize: '14px', fontWeight: '700' }}>Get free delivery</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>for every order above ₹999</div>
            </div>
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '30px', marginBottom: '40px' }}>

          {/* Column 1: ONLINE SHOPPING */}
          <div>
            <h4 style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px' }}>
              ONLINE SHOPPING
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
              <Link to="/category/men">Men</Link>
              <Link to="/category/women">Women</Link>
              <Link to="/category/kids">Kids</Link>
              <Link to="/category/footwear">Footwear</Link>
              <Link to="/category/beauty">Beauty</Link>
              <Link to="/category/accessories">Accessories</Link>
              <Link to="/category/electronics">Electronics</Link>
              <Link to="/category/home">Home & Living</Link>
              <Link to="/category/sports">Sports</Link>
            </div>
          </div>

          {/* Column 2: CUSTOMER POLICIES */}
          <div>
            <h4 style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px' }}>
              CUSTOMER POLICIES
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
              <Link to="/contact">Contact Us</Link>
              <Link to="/faq">FAQ</Link>
              <Link to="/terms">T&C</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/about">About Us</Link>
              <Link to="/orders">Track Orders</Link>
              <Link to="/admin-login" style={{ color: 'var(--primary)', fontWeight: '700' }}><FaLock /> Admin Login</Link>
            </div>
          </div>

          {/* Column 3: EXPERIENCES */}
          <div>
            <h4 style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px' }}>
              USEFUL LINKS
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
              <Link to="/compare">Compare Products</Link>
              <Link to="/wishlist">My Wishlist</Link>
              <Link to="/cart">Shopping Bag</Link>
              <Link to="/profile">My Profile</Link>
            </div>
          </div>

          {/* Column 4: NEWSLETTER & SOCIAL */}
          <div>
            <h4 style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px' }}>
              STAY IN TOUCH
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Subscribe to get special discounts and seasonal offers from Yuva-Fashion World.
            </p>
            <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              <input
                type="email"
                placeholder="Your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="form-input"
                style={{ fontSize: '12px' }}
                required
              />
              <button type="submit" className="btn-primary" style={{ padding: '0 16px', fontSize: '12px' }}>
                <FaEnvelope />
              </button>
            </form>

            <div style={{ display: 'flex', gap: '16px', fontSize: '20px', color: 'var(--text-muted)' }}>
              <a href="https://facebook.com" target="_blank" rel="noreferrer"><FaFacebook /></a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer"><FaTwitter /></a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer"><FaInstagram /></a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer"><FaYoutube /></a>
            </div>
          </div>

        </div>

        {/* Bottom Copyright Bar */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', textAlign: 'center', fontSize: '12px', color: 'var(--text-light)' }}>
          © 2026 Yuva-Fashion World. All rights reserved. Powered by Firebase Firestore.
        </div>

      </div>
    </footer>
  );
};

export default Footer;
