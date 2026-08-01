import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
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
  FaTimes
} from 'react-icons/fa';

const CartPage = () => {
  const navigate = useNavigate();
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

  if (cartItems.length === 0 && savedForLater.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🛍️</div>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>Hey, your bag is empty!</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
          There is nothing in your bag. Let's add some fashion items!
        </p>
        <Link to="/category/men" className="btn-primary" style={{ padding: '14px 32px' }}>
          ADD ITEMS FROM WISHLIST / CATALOG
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

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1fr)', gap: '40px' }}>

        {/* Left Column: Cart Items List */}
        <div>

          {/* Available Offer Banner */}
          <div style={{ backgroundColor: 'var(--primary-light)', border: '1px dashed var(--primary)', padding: '14px 18px', borderRadius: 'var(--radius-md)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FaTag style={{ color: 'var(--primary)', fontSize: '18px' }} />
            <div style={{ fontSize: '13px' }}>
              <span style={{ fontWeight: '700', color: 'var(--primary)' }}>Available Offer:</span> 10% Instant Discount on HDFC Bank Cards & Flat 20% off with coupon <strong>MYNTRA20</strong>.
            </div>
          </div>

          {/* Cart Item Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cartItems.map((item, idx) => (
              <div
                key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}-${idx}`}
                style={{
                  backgroundColor: 'var(--surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  padding: '16px',
                  display: 'flex',
                  gap: '16px',
                  position: 'relative'
                }}
              >
                {/* Product Thumbnail */}
                <img
                  src={item.product.images[0]}
                  alt={item.product.title}
                  style={{ width: '90px', height: '110px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                />

                {/* Info */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        {item.product.brand}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedColor)}
                        style={{ background: 'none', color: 'var(--text-muted)', fontSize: '14px' }}
                      >
                        <FaTimes />
                      </button>
                    </div>

                    <Link to={`/product/${item.product.id}`} style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-main)', marginTop: '2px', display: 'block' }}>
                      {item.product.title}
                    </Link>

                    {/* Selected Attributes */}
                    <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                      <span>Size: <strong>{item.selectedSize}</strong></span>
                      <span>Color: <strong>{item.selectedColor}</strong></span>
                    </div>
                  </div>

                  {/* Price & Quantity Controls */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                        style={{ padding: '4px 8px', background: 'none', fontSize: '10px' }}
                      >
                        <FaMinus />
                      </button>
                      <span style={{ padding: '0 8px', fontSize: '12px', fontWeight: '700' }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                        style={{ padding: '4px 8px', background: 'none', fontSize: '10px' }}
                      >
                        <FaPlus />
                      </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <span style={{ fontSize: '16px', fontWeight: '800' }}>₹{item.product.finalPrice * item.quantity}</span>
                      {item.product.price > item.product.finalPrice && (
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>₹{item.product.price * item.quantity}</span>
                      )}
                    </div>
                  </div>

                  {/* Save for later button */}
                  <button
                    onClick={() => moveToSaveForLater(item)}
                    style={{ background: 'none', color: 'var(--primary)', fontSize: '12px', fontWeight: '700', alignSelf: 'flex-start', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <FaBookmark /> Save for later
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Save for Later Section */}
          {savedForLater.length > 0 && (
            <div style={{ marginTop: '40px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '16px' }}>SAVED FOR LATER ({savedForLater.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {savedForLater.map((sItem, idx) => (
                  <div key={idx} style={{ backgroundColor: 'var(--surface)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img src={sItem.product.images[0]} alt="" style={{ width: '50px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: '700' }}>{sItem.product.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '800' }}>₹{sItem.product.finalPrice}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => moveFromSaveForLaterToCart(sItem)}
                      className="btn-outline-primary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      MOVE TO BAG
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Coupon & Order Summary */}
        <div>

          {/* Coupon Code Accordion Box */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px' }}>
              COUPONS & PROMOTIONS
            </h3>

            {appliedCoupon ? (
              <div style={{ backgroundColor: 'var(--primary-light)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--primary)' }}>{appliedCoupon.code} Applied!</span>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{appliedCoupon.description}</div>
                </div>
                <button onClick={removeCoupon} style={{ background: 'none', color: 'var(--danger)', fontSize: '12px', fontWeight: '700' }}>REMOVE</button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Enter Coupon Code (e.g. MYNTRA20)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="form-input"
                  style={{ textTransform: 'uppercase', fontSize: '13px' }}
                />
                <button type="submit" className="btn-outline-primary" style={{ padding: '0 16px', fontSize: '12px' }}>
                  APPLY
                </button>
              </form>
            )}

            {/* Quick Coupons List */}
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {COUPONS.map(c => (
                <div key={c.id} style={{ fontSize: '11px', color: 'var(--text-muted)', borderLeft: '2px solid var(--primary)', paddingLeft: '8px' }}>
                  Code <strong>{c.code}</strong> - {c.description}
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              PRICE DETAILS ({cartItems.length} Items)
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Total MRP</span>
                <span>₹{totalMRP}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Discount on MRP</span>
                <span style={{ color: 'var(--success)' }}>-₹{discountOnMRP}</span>
              </div>

              {couponDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Coupon Discount</span>
                  <span style={{ color: 'var(--success)' }}>-₹{couponDiscount}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>GST / Tax (18%)</span>
                <span>+₹{gstAmount}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Shipping Fee</span>
                <span>{shippingCharge === 0 ? <strong style={{ color: 'var(--success)' }}>FREE</strong> : `₹${shippingCharge}`}</span>
              </div>

              <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '8px 0' }}></div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '900' }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--primary)' }}>₹{grandTotal}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary"
              style={{ width: '100%', padding: '14px', marginTop: '20px', fontSize: '15px', borderRadius: 'var(--radius-sm)' }}
            >
              PLACE ORDER <FaArrowRight />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default CartPage;
