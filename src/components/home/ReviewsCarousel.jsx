import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { subscribeToReviewsDB, addReviewToDB } from '../../firebase/services';
import { FaStar, FaQuoteLeft, FaPen, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';

const ReviewsCarousel = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile, openAuthModal } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userProfile?.name) {
      setUserName(userProfile.name);
    } else if (currentUser?.displayName) {
      setUserName(currentUser.displayName);
    }
  }, [userProfile, currentUser]);

  // Subscribe to Firestore Reviews in Real-Time
  useEffect(() => {
    const unsub = subscribeToReviewsDB((liveReviews) => {
      setTotalCount(liveReviews ? liveReviews.length : 0);
      setReviews(liveReviews ? liveReviews.slice(0, 4) : []);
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

  const avgRating = totalCount > 0
    ? (reviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <section style={{ margin: '50px 0' }}>
      {/* Header Section with Write Review Action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800', textTransform: 'uppercase' }}>WHAT OUR CUSTOMERS SAY</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            ★ {avgRating} / 5.0 Rating from {totalCount} verified shoppers across India
          </p>
        </div>

        <button
          onClick={handleOpenForm}
          className="btn-secondary"
          style={{ padding: '8px 16px', fontSize: '12px' }}
        >
          <FaPen /> {showForm ? "CANCEL" : "WRITE A REVIEW"}
        </button>
      </div>

      {/* Review Submission Form Drawer */}
      {showForm && (
        <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: '12px', border: '2px solid var(--primary)', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '800', marginBottom: '14px', color: 'var(--text-main)' }}>Leave a Customer Review</h3>
          <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: 'var(--text-muted)' }}>STAR RATING</label>
              <div style={{ display: 'flex', gap: '6px', fontSize: '22px', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{ color: star <= (hoverRating || rating) ? 'var(--star-yellow)' : '#DDD' }}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: 'var(--text-muted)' }}>YOUR NAME</label>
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
              <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: 'var(--text-muted)' }}>REVIEW MESSAGE</label>
              <textarea
                rows={3}
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
                placeholder="Share details of your experience with Yuva-Fashion World..."
                className="form-input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
              style={{ padding: '12px', fontSize: '13px', justifyContent: 'center' }}
            >
              {isSubmitting ? <><FaSpinner className="spin" /> SUBMITTING...</> : "SUBMIT REVIEW"}
            </button>
          </form>
        </div>
      )}

      {/* Review Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>No customer reviews yet.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          {reviews.map(rev => (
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
                <FaQuoteLeft style={{ fontSize: '20px', color: 'var(--primary-light)', position: 'absolute', top: '20px', right: '20px' }} />
                <div style={{ display: 'flex', gap: '4px', color: 'var(--star-yellow)', marginBottom: '12px' }}>
                  {[...Array(Number(rev.rating) || 5)].map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>
                <p style={{ fontSize: '14px', color: 'var(--text-main)', fontStyle: 'italic', marginBottom: '16px', lineHeight: 1.5 }}>
                  "{rev.review}"
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: '700' }}>{rev.userName}</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Read More Reviews Navigation Button */}
      <div style={{ textAlign: 'center', marginTop: '28px' }}>
        <button
          onClick={() => navigate('/reviews')}
          className="btn-primary"
          style={{ padding: '12px 32px', fontSize: '13px' }}
        >
          READ MORE REVIEWS ({totalCount} TOTAL)
        </button>
      </div>
    </section>
  );
};

export default ReviewsCarousel;
