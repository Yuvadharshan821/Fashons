import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribeToReviewsDB, addReviewToDB } from '../firebase/services';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { FaStar, FaRegStar, FaQuoteLeft, FaPen, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';

const ReviewsPage = () => {
  const { currentUser, userProfile, openAuthModal } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pagination State
  const [visibleCount, setVisibleCount] = useState(8);

  useEffect(() => {
    if (userProfile?.name) {
      setUserName(userProfile.name);
    } else if (currentUser?.displayName) {
      setUserName(currentUser.displayName);
    }
  }, [userProfile, currentUser]);

  // Subscribe to all reviews in real time
  useEffect(() => {
    const unsub = subscribeToReviewsDB((liveReviews) => {
      setReviews(liveReviews || []);
      setLoading(false);
    });

    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const handleOpenForm = () => {
    if (!currentUser) {
      toast.warn("Please log in or register to submit a customer review!");
      openAuthModal();
      return;
    }
    setShowForm(prev => !prev);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.warn("Please log in or register to submit a customer review!");
      openAuthModal();
      return;
    }

    if (!userName.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    if (!reviewText.trim()) {
      toast.error("Please enter a review message.");
      return;
    }

    if (rating < 1 || rating > 5) {
      toast.error("Rating must be between 1 and 5 stars.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addReviewToDB({
        uid: currentUser.uid,
        userName: userName.trim(),
        rating: Number(rating),
        review: reviewText.trim()
      });

      toast.success("Thank you! Your customer review has been published.");
      setReviewText('');
      setShowForm(false);
    } catch (err) {
      toast.error("Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Metrics Calculation
  const totalCount = reviews.length;
  const avgRating = totalCount > 0
    ? (reviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) / totalCount).toFixed(1)
    : '5.0';

  const getRatingCount = (star) => reviews.filter(r => Math.round(Number(r.rating)) === star).length;

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      {/* Page Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', margin: '20px 0 30px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', textTransform: 'uppercase' }}>CUSTOMER REVIEWS & RATINGS</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Real experiences from verified shoppers across India
          </p>
        </div>

        <button
          onClick={handleOpenForm}
          className="btn-primary"
          style={{ padding: '12px 24px', fontSize: '13px' }}
        >
          <FaPen /> {showForm ? "CLOSE FORM" : "WRITE A REVIEW"}
        </button>
      </div>

      {/* Rating Breakdown & Overview Card */}
      <div style={{ backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '24px', marginBottom: '30px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '30px', alignItems: 'center' }}>
        {/* Overall Rating Display */}
        <div style={{ textAlign: 'center', borderRight: '1px solid var(--border-color)', paddingRight: '20px' }}>
          <div style={{ fontSize: '48px', fontWeight: '900', color: 'var(--text-main)', lineHeight: 1 }}>{avgRating}</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', color: 'var(--star-yellow)', fontSize: '18px', margin: '8px 0' }}>
            {[1, 2, 3, 4, 5].map(star => (
              <FaStar key={star} style={{ color: star <= Math.round(avgRating) ? 'var(--star-yellow)' : '#DDD' }} />
            ))}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Based on {totalCount} verified reviews</div>
        </div>

        {/* Rating Breakdown Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {[5, 4, 3, 2, 1].map(star => {
            const count = getRatingCount(star);
            const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
            return (
              <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px' }}>
                <span style={{ width: '30px', fontWeight: '700' }}>{star} ★</span>
                <div style={{ flex: 1, height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', backgroundColor: 'var(--primary)', transition: 'width 0.3s ease' }}></div>
                </div>
                <span style={{ width: '40px', color: 'var(--text-muted)', textAlign: 'right' }}>{count} ({pct}%)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review Submission Form Drawer */}
      {showForm && (
        <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: '12px', border: '2px solid var(--primary)', marginBottom: '30px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', color: 'var(--text-main)' }}>Share Your Shopping Experience</h3>
          <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px', color: 'var(--text-muted)' }}>YOUR RATING</label>
              <div style={{ display: 'flex', gap: '8px', fontSize: '24px', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{ color: star <= (hoverRating || rating) ? 'var(--star-yellow)' : '#DDD', transition: 'color 0.15s ease' }}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px', color: 'var(--text-muted)' }}>YOUR NAME</label>
              <input
                type="text"
                value={userName}
                onChange={e => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="form-input"
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px', color: 'var(--text-muted)' }}>YOUR REVIEW MESSAGE</label>
              <textarea
                rows={4}
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
                placeholder="Write your honest review about product quality, sizing, shipping, or overall experience..."
                className="form-input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
              style={{ padding: '14px', fontSize: '14px', width: '100%', justifyContent: 'center' }}
            >
              {isSubmitting ? <><FaSpinner className="spin" /> SUBMITTING REVIEW...</> : "POST CUSTOMER REVIEW"}
            </button>
          </form>
        </div>
      )}

      {/* Reviews Grid List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Loading reviews from Firestore...</div>
      ) : reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <FaQuoteLeft style={{ fontSize: '48px', color: 'var(--text-muted)', marginBottom: '12px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: '800' }}>No Customer Reviews Yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>Be the first verified customer to leave a review!</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {reviews.slice(0, visibleCount).map((rev) => (
              <div
                key={rev.id}
                style={{
                  backgroundColor: 'var(--surface)',
                  padding: '24px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-sm)',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '4px', color: 'var(--star-yellow)' }}>
                      {[...Array(Number(rev.rating) || 5)].map((_, i) => (
                        <FaStar key={i} />
                      ))}
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--success)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <FaCheckCircle /> Verified Buyer
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: 'var(--text-main)', fontStyle: 'italic', marginBottom: '16px', lineHeight: 1.5 }}>
                    "{rev.review}"
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-main)' }}>{rev.userName}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Pagination */}
          {reviews.length > visibleCount && (
            <div style={{ textAlign: 'center', marginTop: '36px' }}>
              <button
                onClick={() => setVisibleCount(prev => prev + 8)}
                className="btn-secondary"
                style={{ padding: '12px 32px', fontSize: '13px' }}
              >
                LOAD MORE REVIEWS ({reviews.length - visibleCount} REMAINING)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReviewsPage;
