import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchUserOrders, updateOrderStatusInDB } from '../firebase/services';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { formatDate } from '../utils/formatters';
import {
  FaBox,
  FaTruck,
  FaCheckCircle,
  FaFileInvoice,
  FaBan,
  FaUndo,
  FaTimes
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const STATUS_STEPS = ['Packed', 'Shipped', 'Delivered'];

const OrdersPage = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      if (currentUser) {
        const userOrders = await fetchUserOrders(currentUser.uid);
        setOrders(userOrders);
      } else {
        // Fallback demo order for guest preview
        setOrders([
          {
            id: 'ord-demo-1',
            orderId: 'MYN-KX892A-01',
            createdAt: new Date().toISOString(),
            status: 'Shipped',
            totalAmount: 2449,
            paymentMethod: 'Paid Online (UPI)',
            customerName: 'Ananya Sharma',
            shippingAddress: {
              street: 'Flat 402, Sunshine Apartments, Indiranagar',
              city: 'Bengaluru',
              state: 'Karnataka',
              pincode: '560038'
            },
            items: [
              {
                product: {
                  title: 'Men Slim Fit Cotton Casual Shirt',
                  brand: 'Roadster',
                  finalPrice: 899,
                  images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80']
                },
                selectedSize: 'L',
                selectedColor: 'Navy Blue',
                quantity: 1
              }
            ]
          }
        ]);
      }
      setLoading(false);
    };
    loadOrders();
  }, [currentUser]);

  const handleCancelOrder = async (orderId) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      try {
        await updateOrderStatusInDB(orderId, 'Cancelled');
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Cancelled' } : o));
        toast.info("Order has been cancelled.");
      } catch (err) {
        toast.error("Failed to cancel order.");
      }
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '20px 0' }}>MY ORDERS & TRACKING</h1>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div style={{ backgroundColor: 'var(--surface)', padding: '60px', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--border-color)' }}>
          <FaBox style={{ fontSize: '48px', color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3>No Orders Found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {orders.map(order => {
            const currentStepIdx = STATUS_STEPS.indexOf(order.status);
            const isCancelled = order.status === 'Cancelled';

            return (
              <div key={order.id} style={{ backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', padding: '24px' }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '20px' }}>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: '800', color: 'var(--primary)' }}>
                      ORDER #{order.orderId || order.id}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Placed on: {formatDate(order.createdAt)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '800' }}>
                      Total: ₹{order.totalAmount}
                    </span>
                    <button
                      onClick={() => setSelectedInvoiceOrder(order)}
                      className="btn-outline-primary"
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      <FaFileInvoice /> TAX INVOICE
                    </button>
                  </div>
                </div>

                {/* Tracking Progress Bar Timeline */}
                {!isCancelled ? (
                  <div style={{ marginBottom: '24px', backgroundColor: 'var(--bg-main)', padding: '20px', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', marginBottom: '16px' }}>TRACKING TIMELINE</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>

                      {/* Connecting line */}
                      <div style={{ position: 'absolute', top: '15px', left: '10%', right: '10%', height: '3px', backgroundColor: 'var(--border-color)', zIndex: 1 }}></div>

                      {STATUS_STEPS.map((step, idx) => {
                        const isDone = idx <= currentStepIdx;
                        return (
                          <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, position: 'relative' }}>
                            <div
                              style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                backgroundColor: isDone ? 'var(--primary)' : 'var(--surface)',
                                color: isDone ? '#FFFFFF' : 'var(--text-muted)',
                                border: isDone ? 'none' : '2px solid var(--border-color)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '800',
                                fontSize: '12px'
                              }}
                            >
                              {isDone ? <FaCheckCircle /> : idx + 1}
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: isDone ? '700' : '500', marginTop: '6px', color: isDone ? 'var(--text-main)' : 'var(--text-muted)' }}>
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div style={{ backgroundColor: 'rgba(255, 63, 108, 0.1)', color: 'var(--danger)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: '700', marginBottom: '20px' }}>
                    <FaBan /> Order Cancelled
                  </div>
                )}

                {/* Items List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {order.items?.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                      <img src={item.product.images[0]} alt="" style={{ width: '60px', height: '70px', objectFit: 'cover', borderRadius: '4px' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '14px', fontWeight: '700' }}>{item.product.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          Size: {item.selectedSize} | Color: {item.selectedColor} | Qty: {item.quantity}
                        </div>
                      </div>
                      <div style={{ fontSize: '15px', fontWeight: '800' }}>₹{item.product.finalPrice * item.quantity}</div>
                    </div>
                  ))}
                </div>

                {/* Bottom Actions */}
                {!isCancelled && order.status !== 'Delivered' && (
                  <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      style={{ background: 'none', color: 'var(--danger)', fontSize: '13px', fontWeight: '700' }}
                    >
                      <FaBan /> Cancel Order
                    </button>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* Invoice Printable Modal */}
      {selectedInvoiceOrder && (
        <div className="modal-overlay" onClick={() => setSelectedInvoiceOrder(null)}>
          <div className="modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--primary)', paddingBottom: '12px', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '900', color: 'var(--primary)' }}>MYNTRA TAX INVOICE</h2>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>GSTIN: 29AAAAA0000A1Z5</div>
              </div>
              <button onClick={() => setSelectedInvoiceOrder(null)} style={{ background: 'none' }}><FaTimes /></button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '16px' }}>
              <div>
                <strong>Order ID:</strong> #{selectedInvoiceOrder.orderId || selectedInvoiceOrder.id}<br />
                <strong>Order Date:</strong> {formatDate(selectedInvoiceOrder.createdAt)}
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>Billed To:</strong><br />
                {selectedInvoiceOrder.customerName}<br />
                {selectedInvoiceOrder.shippingAddress?.street}, {selectedInvoiceOrder.shippingAddress?.city}
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '20px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-main)', textAlign: 'left' }}>
                  <th style={{ padding: '8px' }}>Item Description</th>
                  <th style={{ padding: '8px' }}>Qty</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Price</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoiceOrder.items?.map((it, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '8px' }}>{it.product.title} ({it.selectedSize})</td>
                    <td style={{ padding: '8px' }}>{it.quantity}</td>
                    <td style={{ padding: '8px', textAlign: 'right' }}>₹{it.product.finalPrice * it.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ textAlign: 'right', fontSize: '16px', fontWeight: '900', color: 'var(--primary)', marginBottom: '20px' }}>
              Grand Total Paid: ₹{selectedInvoiceOrder.totalAmount}
            </div>

            <button onClick={() => window.print()} className="btn-primary" style={{ width: '100%' }}>
              PRINT / DOWNLOAD INVOICE PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
