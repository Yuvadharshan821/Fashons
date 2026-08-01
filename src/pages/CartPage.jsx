import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { COUPONS } from '../utils/seedData';
import {
  FaShoppingBag,
  FaTrash,
  FaTag,
  FaArrowRight,
  FaBookmark,
  FaShieldAlt,
  FaPlus,
  FaMinus,
  FaTimes,
  FaLock
} from 'react-icons/fa';

const CartPage = () => {
  const navigate = useNavigate();
  const { currentUser, openAuthModal } = useAuth();
  const {
    cartItems,
    savedForLater,
    appliedCoupon,
    totalMRP,
    totalFinalPrice,
    discountOnMRP,
    couponDiscount,
    gstAmount,
    shippingCharge,
    grandTotal,
    removeFromCart,
    updateQuantity,
    moveToSaveForLater,
    moveFromSaveForLaterToCart,
    applyCouponCode,
    removeCoupon
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const found = COUPONS.find(c => c.code.toUpperCase() === couponInput.trim().toUpperCase());
    if (found) {
      applyCouponCode(found);
      setCouponInput('');
    } else {
      alert("Invalid coupon code. Try MYNTRA20 or WELCOME100.");
    }
  };

  // Unauthenticated Guest View
  if (!currentUser) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center', maxWidth: '500px', margin: '40px auto' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', marginBottom: '20px' }}>
          <FaLock />
        </div>
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '10px' }}>PLEASE LOG IN TO VIEW YOUR BAG</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '28px', lineHeight: 1.6 }}>
          Login to sync your saved items, view your shopping bag, and enjoy quick & secure checkout.
        </p>
        <button onClick={openAuthModal} className="btn-primary" style={{ padding: '14px 36px', fontSize: '14px', width: '100%' }}>
          LOG IN / SIGN UP
        </button>
      </div>
    );
  }

  // Empty Cart View
  if (cartItems.length === 0 && savedForLater.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🛍️</div>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>Hey, your bag is empty!</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
          There is nothing in your bag. Let's add some fashion items!
        </p>
        <Link to="/category/men" className="btn-primary" style={{ padding: '14px 32px' }}>
          EXPLORE CATALOG & ADD ITEMS
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '20px 0' }}>
        SHOPPING BAG <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: '500' }}>({cartItems.length} items)</span>
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '30px' }}>
        
        {/* Left Column: Cart Items List */}
        <div>
          {/* Deliver To Pincode Banner */}
          <div style={{ border: '1px solid var(--border-color)', padding: '16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface)' }}>
            <div>
              <span style={{ fontSize: '13px', fontWeight: '700' }}>Deliver to: </span>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>New Delhi - 110001</span>
            </div>
            <button style={{ background: 'none', color: 'var(--primary)', fontWeight: '700', fontSize: '12px' }}>
              CHANGE PINCODE
            </button>
          </div>

          {/* Cart Items Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cartItems.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '16px',
                  backgroundColor: 'var(--surface)',
                  display: 'flex',
                  gap: '16px',
                  position: 'relative'
                }}
              >
                {/* Product Image */}
                <img
                  src={item.product.image || item.product.images?.[0]}
                  alt={item.product.name}
                  style={{ width: '100px', height: '120px', objectFit: 'contain', backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '4px' }}
                />

                {/* Details */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase' }}>
                      {item.product.brand}
                    </div>
                    <Link to={`/product/${item.product.id}`}>
                      <h4 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-main)', marginTop: '2px' }}>
                        {item.product.name || item.product.title}
                      </h4>
                    </Link>

                    {/* Size & Color Selectors */}
                    <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      <span>Size: <strong>{item.selectedSize}</strong></span>
                      <span>Color: <strong>{item.selectedColor}</strong></span>
                    </div>
                  </div>

                  {/* Quantity Controls & Price */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                        style={{ padding: '6px 10px', background: 'none', color: 'var(--text-main)' }}
                      >
                        <FaMinus style={{ fontSize: '10px' }} />
                      </button>
                      <span style={{ padding: '0 12px', fontSize: '13px', fontWeight: '700' }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                        style={{ padding: '6px 10px', background: 'none', color: 'var(--text-main)' }}
                      >
                        <FaPlus style={{ fontSize: '10px' }} />
                      </button>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-main)' }}>
                        ₹{(item.product.finalPrice || item.product.price) * item.quantity}
                      </div>
                      {item.product.discount > 0 && (
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                          ₹{item.product.price * item.quantity}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Remove & Save for Later Buttons */}
                <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => moveToSaveForLater(item)}
                    style={{ background: 'none', color: 'var(--text-muted)', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}
                    title="Move to Save for Later"
                  >
                    <FaBookmark /> Save
                  </button>
                  <button
                    onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedColor)}
                    style={{ background: 'none', color: 'var(--danger)', fontSize: '14px' }}
                    title="Remove item"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Saved For Later Section */}
          {savedForLater.length > 0 && (
            <div style={{ marginTop: '40px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px' }}>
                SAVED FOR LATER ({savedForLater.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {savedForLater.map(item => (
                  <div key={`${item.product.id}-${item.selectedSize}`} style={{ border: '1px dashed var(--border-color)', padding: '14px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface)' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <img src={item.product.image} alt="" style={{ width: '48px', height: '56px', objectFit: 'contain' }} />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: '700' }}>{item.product.name || item.product.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '800' }}>₹{item.product.finalPrice || item.product.price}</div>
                      </div>
                    </div>
                    <button onClick={() => moveFromSaveForLaterToCart(item)} className="btn-secondary" style={{ padding: '6px 14px', fontSize: '12px' }}>
                      MOVE TO BAG
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Price Summary & Checkout */}
        <div>
          {/* Coupon Form */}
          <div style={{ border: '1px solid var(--border-color)', borderRadius: '10px', padding: '20px', backgroundColor: 'var(--surface)', marginBottom: '20px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '800', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FaTag style={{ color: 'var(--primary)' }} /> COUPONS & PROMOS
            </h4>

            {appliedCoupon ? (
              <div style={{ backgroundColor: 'var(--primary-light)', padding: '12px', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--primary)' }}>{appliedCoupon.code}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Saved ₹{couponDiscount}</span>
                </div>
                <button onClick={removeCoupon} style={{ background: 'none', color: 'var(--danger)' }}><FaTimes /></button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Enter Coupon Code (e.g. MYNTRA20)"
                  value={couponInput}
                  onChange={e => setCouponInput(e.target.value)}
                  className="form-input"
                  style={{ textTransform: 'uppercase', fontSize: '12px' }}
                />
                <button type="submit" className="btn-primary" style={{ padding: '8px 16px', fontSize: '12px' }}>
                  APPLY
                </button>
              </form>
            )}
          </div>

          {/* Price Details Card */}
          <div style={{ border: '1px solid var(--border-color)', borderRadius: '10px', padding: '20px', backgroundColor: 'var(--surface)' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.5px' }}>
              PRICE DETAILS ({cartItems.length} Items)
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total MRP</span>
                <span>₹{totalMRP}</span>
              </div>

              {discountOnMRP > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                  <span>Discount on MRP</span>
                  <span>-₹{discountOnMRP}</span>
                </div>
              )}

              {couponDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                  <span>Coupon Discount</span>
                  <span>-₹{couponDiscount}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Estimated GST (18%)</span>
                <span>₹{gstAmount}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Shipping Convenience Fee</span>
                <span>{shippingCharge === 0 ? <span style={{ color: 'var(--success)', fontWeight: '700' }}>FREE</span> : `₹${shippingCharge}`}</span>
              </div>
            </div>

            {/* Total Amount */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', fontSize: '16px', fontWeight: '800', color: 'var(--text-main)' }}>
              <span>Total Amount</span>
              <span style={{ color: 'var(--primary)', fontSize: '20px' }}>₹{grandTotal}</span>
            </div>

            {/* Place Order CTA Button */}
            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              PROCEED TO CHECKOUT <FaArrowRight />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <FaShieldAlt style={{ color: 'var(--success)' }} /> 100% Safe & Secure Checkout
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CartPage;
