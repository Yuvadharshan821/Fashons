import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrderInDB } from '../firebase/services';
import { generateOrderId } from '../utils/formatters';
import Breadcrumbs from '../components/common/Breadcrumbs';
import confetti from 'canvas-confetti';
import {
  FaMapMarkerAlt,
  FaCheckCircle,
  FaLock,
  FaPlus,
  FaShieldAlt,
  FaQrcode,
  FaMobileAlt,
  FaCopy
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const INITIAL_ADDRESSES = [
  {
    id: 'addr-1',
    name: 'Ananya Sharma',
    phone: '9876543210',
    street: 'Flat 402, Sunshine Apartments, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    type: 'HOME',
    isDefault: true
  }
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cartItems, grandTotal, totalMRP, discountOnMRP, gstAmount, shippingCharge, clearCart } = useCart();
  const { currentUser } = useAuth();

  const [addresses, setAddresses] = useState(INITIAL_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState(INITIAL_ADDRESSES[0].id);
  const [showAddAddressModal, setShowAddAddressModal] = useState(false);

  // Admin Configured UPI Payment Details
  const adminUPI = "admin@upi";
  const adminPhone = "9876543210";

  // New Address Form
  const [newAddr, setNewAddr] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    type: 'HOME'
  });

  const [loading, setLoading] = useState(false);

  const selectedAddress = addresses.find(a => a.id === selectedAddressId) || addresses[0];

  const handleAddAddressSubmit = (e) => {
    e.preventDefault();
    const created = { ...newAddr, id: `addr-${Date.now()}` };
    setAddresses([...addresses, created]);
    setSelectedAddressId(created.id);
    setShowAddAddressModal(false);
    toast.success("New shipping address added!");
  };

  const handleCompletedPayment = async () => {
    if (!selectedAddress) {
      toast.error("Please select a delivery address");
      return;
    }

    setLoading(true);

    try {
      const orderId = generateOrderId();
      const orderData = {
        id: orderId,
        orderId: orderId,
        userId: currentUser?.uid || 'guest-user',
        customerName: selectedAddress.name,
        customerEmail: currentUser?.email || 'customer@gmail.com',
        shippingAddress: selectedAddress,
        products: cartItems.map(item => ({
          id: item.product.id,
          name: item.product.name || item.product.title,
          price: item.product.finalPrice || item.product.price,
          quantity: item.quantity,
          size: item.selectedSize,
          color: item.selectedColor,
          image: item.product.image || item.product.images?.[0]
        })),
        totalPrice: grandTotal,
        paymentMethod: `UPI (Pay to ${adminUPI} / ${adminPhone})`,
        orderTime: new Date().toISOString(),
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      await createOrderInDB(orderData);

      // Trigger Confetti Celebration!
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });

      toast.success("🎉 Payment Successful!");
      toast.info(`Order ${orderId} has been created with status: Pending.`);
      clearCart();
      navigate('/orders');
    } catch (err) {
      console.error("Order creation error:", err);
      toast.error("Failed to complete order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyUPI = () => {
    navigator.clipboard.writeText(adminUPI);
    toast.success("UPI ID copied to clipboard!");
  };

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>Your shopping bag is empty</h2>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '20px 0' }}>SECURE CHECKOUT - YUVA-FASHION WORLD</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1fr)', gap: '40px' }}>

        {/* Left Column: Address Selection & UPI Payment */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

          {/* STEP 1: Select Delivery Address */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaMapMarkerAlt style={{ color: 'var(--primary)' }} /> 1. SELECT SHIPPING ADDRESS
              </h2>
              <button
                onClick={() => setShowAddAddressModal(true)}
                className="btn-outline-primary"
                style={{ fontSize: '12px', padding: '6px 12px' }}
              >
                <FaPlus /> ADD NEW ADDRESS
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {addresses.map(addr => (
                <div
                  key={addr.id}
                  onClick={() => setSelectedAddressId(addr.id)}
                  style={{
                    border: selectedAddressId === addr.id ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                    backgroundColor: selectedAddressId === addr.id ? 'var(--primary-light)' : 'transparent',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    cursor: 'pointer',
                    display: 'flex',
                    gap: '12px'
                  }}
                >
                  <input
                    type="radio"
                    name="addressSelect"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: '700', fontSize: '14px' }}>{addr.name}</span>
                      <span className="badge-discount" style={{ backgroundColor: 'var(--primary)', fontSize: '10px' }}>{addr.type}</span>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {addr.street}, {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: '600', marginTop: '4px' }}>
                      Mobile: {addr.phone}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* STEP 2: UPI Payment Section */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <FaLock style={{ color: 'var(--primary)' }} /> 2. INSTANT UPI PAYMENT
            </h2>

            <div style={{ backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '24px', textAlign: 'center' }}>
              
              {/* QR Scanner Display */}
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <FaQrcode /> Scan & Pay
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Scan this QR code using Google Pay, PhonePe, Paytm, or any UPI app
                </p>
              </div>

              {/* QR Code Image Card */}
              <div style={{
                display: 'inline-block',
                padding: '16px',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-md)',
                border: '2px solid var(--primary-light)',
                marginBottom: '20px'
              }}>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pa=${adminUPI}%26pn=YuvaFashion%26am=${grandTotal}%26cu=INR`}
                  alt="UPI QR Code"
                  style={{ width: '180px', height: '180px', display: 'block', margin: '0 auto' }}
                />
                <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)', marginTop: '8px' }}>
                  PAY ₹{grandTotal}
                </div>
              </div>

              {/* UPI ID & Phone Number Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '380px', margin: '0 auto', textAlign: 'left' }}>
                <div style={{ backgroundColor: 'var(--surface)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', display: 'block' }}>PAY USING UPI ID</span>
                    <strong style={{ fontSize: '14px', color: 'var(--text-main)' }}>{adminUPI}</strong>
                  </div>
                  <button onClick={copyUPI} style={{ background: 'none', color: 'var(--primary)', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FaCopy /> Copy
                  </button>
                </div>

                <div style={{ backgroundColor: 'var(--surface)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <FaMobileAlt style={{ fontSize: '20px', color: 'var(--primary)' }} />
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', display: 'block' }}>UPI PHONE NUMBER</span>
                    <strong style={{ fontSize: '14px' }}>{adminPhone}</strong>
                  </div>
                </div>
              </div>

              {/* Payment Confirmation Button */}
              <div style={{ marginTop: '28px' }}>
                <button
                  onClick={handleCompletedPayment}
                  disabled={loading}
                  className="btn-primary"
                  style={{
                    width: '100%',
                    maxWidth: '400px',
                    padding: '16px',
                    fontSize: '16px',
                    borderRadius: 'var(--radius-sm)',
                    boxShadow: 'var(--shadow-orange)'
                  }}
                >
                  {loading ? 'PROCESSING...' : 'I HAVE COMPLETED PAYMENT'}
                </button>
              </div>

            </div>
          </div>

        </div>

        {/* Right Column: Order Items Summary */}
        <div>
          <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', position: 'sticky', top: '100px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              ORDER SUMMARY ({cartItems.length} Items)
            </h3>

            {/* Items list preview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto', marginBottom: '16px' }}>
              {cartItems.map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', fontSize: '12px' }}>
                  <img src={item.product.image || item.product.images?.[0]} alt="" style={{ width: '40px', height: '48px', objectFit: 'cover', borderRadius: '4px' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>{item.product.name || item.product.title}</div>
                    <div style={{ color: 'var(--text-muted)' }}>Qty: {item.quantity} | Size: {item.selectedSize}</div>
                  </div>
                  <div style={{ fontWeight: '800' }}>₹{(item.product.finalPrice || item.product.price) * item.quantity}</div>
                </div>
              ))}
            </div>

            <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '12px 0' }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
              <span>Total MRP</span>
              <span>₹{totalMRP}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px', color: 'var(--success)' }}>
              <span>Discount</span>
              <span>-₹{discountOnMRP}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
              <span>GST Tax</span>
              <span>+₹{gstAmount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
              <span>Delivery Charges</span>
              <span style={{ color: 'var(--success)' }}>FREE</span>
            </div>

            <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '12px 0' }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '900', color: 'var(--primary)', marginBottom: '20px' }}>
              <span>Payable Amount</span>
              <span>₹{grandTotal}</span>
            </div>

            <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <FaShieldAlt style={{ color: 'var(--success)' }} /> 256-Bit SSL Encrypted Safe Checkout
            </div>
          </div>
        </div>

      </div>

      {/* Add New Address Modal */}
      {showAddAddressModal && (
        <div className="modal-overlay" onClick={() => setShowAddAddressModal(false)}>
          <div className="modal-content" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px' }}>Add Shipping Address</h3>
            <form onSubmit={handleAddAddressSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Full Name"
                value={newAddr.name}
                onChange={e => setNewAddr({ ...newAddr, name: e.target.value })}
                className="form-input"
                required
              />
              <input
                type="text"
                placeholder="10-Digit Mobile Number"
                value={newAddr.phone}
                onChange={e => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="form-input"
                required
              />
              <input
                type="text"
                placeholder="Flat / Street / House No."
                value={newAddr.street}
                onChange={e => setNewAddr({ ...newAddr, street: e.target.value })}
                className="form-input"
                required
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="City"
                  value={newAddr.city}
                  onChange={e => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="form-input"
                  required
                />
                <input
                  type="text"
                  placeholder="State"
                  value={newAddr.state}
                  onChange={e => setNewAddr({ ...newAddr, state: e.target.value })}
                  className="form-input"
                  required
                />
              </div>
              <input
                type="text"
                placeholder="Pincode"
                value={newAddr.pincode}
                onChange={e => setNewAddr({ ...newAddr, pincode: e.target.value })}
                className="form-input"
                required
              />
              <button type="submit" className="btn-primary" style={{ marginTop: '8px' }}>
                SAVE & DELIVER HERE
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
