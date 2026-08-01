import React, { useState } from 'react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

const FAQS = [
  { q: "How do I track my Yuva-Fashion World order?", a: "You can track your order status in real-time by visiting the 'My Orders' section in your account profile. A step-by-step tracking timeline is updated as soon as your package is packed, shipped, or out for delivery." },
  { q: "What payment options are supported on Checkout?", a: "We support instant UPI Scan & Pay via QR code, direct UPI ID transfer (admin@upi), or phone number transfer (9876543210). Once completed, simply click 'I Have Completed Payment' to confirm your order." },
  { q: "What is Yuva-Fashion World's return & exchange policy?", a: "We offer a 14-day hassle-free return and exchange policy on most fashion items. Ensure items are unused with original tags intact." },
  { q: "How can I apply discount promo codes?", a: "During checkout or in your Shopping Bag page, enter your promo code (e.g. YUVA20 or WELCOME100) into the Coupon box and click Apply." }
];

const FAQPage = () => {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <h1 style={{ fontSize: '26px', fontWeight: '800', margin: '20px 0', textAlign: 'center' }}>FREQUENTLY ASKED QUESTIONS</h1>

      <div style={{ maxWidth: '750px', margin: '30px auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {FAQS.map((faq, idx) => (
          <div
            key={idx}
            style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px', cursor: 'pointer' }}
            onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '15px', fontWeight: '700' }}>
              <span>{faq.q}</span>
              {openIdx === idx ? <FaChevronUp style={{ color: 'var(--primary)' }} /> : <FaChevronDown />}
            </div>
            {openIdx === idx && (
              <p style={{ marginTop: '12px', fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                {faq.a}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQPage;
