import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import ProductCard from '../components/product/ProductCard';
import CompareModal from '../components/product/CompareModal';
import {
  FaStar,
  FaHeart,
  FaRegHeart,
  FaShoppingBag,
  FaTruck,
  FaUndo,
  FaShieldAlt,
  FaShareAlt,
  FaCheckCircle,
  FaPlus,
  FaMinus,
  FaExchangeAlt,
  FaTimes
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const ProductDetail = () => {
  const { id } = useParams();
  const { products, addRecentlyViewed } = useProducts();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const product = products.find(p => p.id === id) || products[0];

  const [activeImage, setActiveImage] = useState(product?.images?.[0]);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0] || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [deliveryResult, setDeliveryResult] = useState(null);

  // Review Form state
  const [reviewsList, setReviewsList] = useState(product?.reviewsList || [
    { id: 1, name: "Karan Johar", rating: 5, comment: "Exceptional quality fabric and perfect slim fit!", date: "Yesterday" },
    { id: 2, name: "Sneha Reddy", rating: 4, comment: "True to size and very comfortable for long hours.", date: "3 days ago" }
  ]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  // Zoom Image modal state
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveImage(product.images?.[0]);
      setSelectedSize(product.sizes?.[0] || 'M');
      setSelectedColor(product.colors?.[0] || 'Standard');
      addRecentlyViewed(product);
      window.scrollTo(0, 0);
    }
  }, [id, product]);

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setDeliveryResult(`Get it by ${new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toDateString()}`);
    } else {
      toast.error("Please enter a valid 6-digit pincode");
    }
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const rev = {
      id: Date.now(),
      name: "You (Verified Buyer)",
      rating: newRating,
      comment: newComment,
      date: "Just now"
    };
    setReviewsList([rev, ...reviewsList]);
    setNewComment('');
    toast.success("Thank you! Your review has been published.");
  };

  const handleShareCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Product link copied to clipboard!");
    setIsShareOpen(false);
  };

  const relatedProducts = products.filter(
    p => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const isLiked = isInWishlist(product.id);

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs currentItem={product.title} />

      {/* Product Details Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '40px', marginTop: '20px' }}>

        {/* Left: Gallery & Zoom Preview */}
        <div style={{ display: 'flex', gap: '16px' }}>

          {/* Vertical Thumbnails */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {product.images?.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt=""
                onClick={() => setActiveImage(img)}
                style={{
                  width: '64px',
                  height: '76px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  border: activeImage === img ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                  opacity: activeImage === img ? 1 : 0.7
                }}
              />
            ))}
          </div>

          {/* Main Large Image with Click Zoom */}
          <div style={{ flex: 1, position: 'relative', height: '520px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', backgroundColor: 'var(--bg-main)' }}>
            <img
              src={activeImage}
              alt={product.title}
              onClick={() => setIsZoomOpen(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }}
            />

            <button
              onClick={() => setIsShareOpen(true)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--surface)',
                boxShadow: 'var(--shadow-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-main)'
              }}
              title="Share Product"
            >
              <FaShareAlt />
            </button>
          </div>
        </div>

        {/* Right: Info & Purchase Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {product.brand}
            </h2>
            <h1 style={{ fontSize: '24px', fontWeight: '700', marginTop: '4px', lineHeight: 1.3 }}>
              {product.title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
              <div className="rating-badge" style={{ fontSize: '13px' }}>
                <span>{product.rating}</span> <FaStar />
              </div>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' }}>
                {product.reviewsCount} Ratings & Verified Reviews
              </span>
            </div>
          </div>

          <div style={{ height: '1px', backgroundColor: 'var(--border-color)' }}></div>

          {/* Price Tag */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
              <span style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)' }}>
                ₹{product.finalPrice}
              </span>
              {product.price > product.finalPrice && (
                <span style={{ fontSize: '18px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                  ₹{product.price}
                </span>
              )}
              {product.discount > 0 && (
                <span style={{ fontSize: '18px', color: 'var(--danger)', fontWeight: '800' }}>
                  ({product.discount}% OFF)
                </span>
              )}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--success)', fontWeight: '700', marginTop: '4px' }}>
              inclusive of all taxes + FREE Delivery on orders above ₹999
            </p>
          </div>

          {/* Size Selector */}
          {product.sizes && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: '700' }}>SELECT SIZE</span>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '700', cursor: 'pointer' }}>SIZE CHART</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '50%',
                      border: selectedSize === size ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                      backgroundColor: selectedSize === size ? 'var(--primary-light)' : 'var(--surface)',
                      color: selectedSize === size ? 'var(--primary)' : 'var(--text-main)',
                      fontWeight: '800',
                      fontSize: '13px'
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selector */}
          {product.colors && (
            <div>
              <span style={{ fontSize: '13px', fontWeight: '700', display: 'block', marginBottom: '8px' }}>SELECT COLOR</span>
              <div style={{ display: 'flex', gap: '10px' }}>
                {product.colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-full)',
                      border: selectedColor === color ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                      backgroundColor: selectedColor === color ? 'var(--primary-light)' : 'var(--surface)',
                      color: selectedColor === color ? 'var(--primary)' : 'var(--text-main)',
                      fontSize: '12px',
                      fontWeight: '700'
                    }}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Modifier */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '13px', fontWeight: '700' }}>QUANTITY</span>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={{ padding: '8px 14px', background: 'none', color: 'var(--text-main)' }}
              >
                <FaMinus style={{ fontSize: '10px' }} />
              </button>
              <span style={{ padding: '0 12px', fontWeight: '700', fontSize: '14px' }}>{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                style={{ padding: '8px 14px', background: 'none', color: 'var(--text-main)' }}
              >
                <FaPlus style={{ fontSize: '10px' }} />
              </button>
            </div>
          </div>

          {/* Action Buttons: Add to Bag & Wishlist */}
          <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
            <button
              onClick={() => addToCart(product, selectedSize, selectedColor, quantity)}
              className="btn-primary"
              style={{ flex: 2, padding: '16px', fontSize: '15px', borderRadius: 'var(--radius-md)' }}
            >
              <FaShoppingBag /> ADD TO BAG
            </button>

            <button
              onClick={() => toggleWishlist(product)}
              className="btn-secondary"
              style={{ flex: 1, padding: '16px', fontSize: '14px', borderRadius: 'var(--radius-md)' }}
            >
              {isLiked ? <FaHeart style={{ color: 'var(--danger)' }} /> : <FaRegHeart />} WISHLIST
            </button>
          </div>

          {/* Delivery & Pincode Checker */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '700', marginBottom: '12px' }}>
              <FaTruck style={{ color: 'var(--primary)' }} /> DELIVERY OPTIONS
            </div>
            <form onSubmit={handlePincodeCheck} style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="form-input"
                style={{ fontSize: '13px' }}
              />
              <button type="submit" className="btn-outline-primary" style={{ padding: '0 16px', fontSize: '12px' }}>
                CHECK
              </button>
            </form>
            {deliveryResult && (
              <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--success)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FaCheckCircle /> {deliveryResult}
              </div>
            )}

            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaShieldAlt /> 100% Original Products Guaranteed
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaUndo /> Pay on Delivery available & 14 days easy returns
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: '800', marginBottom: '8px' }}>PRODUCT DETAILS</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              {product.description}
            </p>
          </div>

        </div>

      </div>

      {/* Ratings & Customer Reviews Section */}
      <section style={{ marginTop: '60px', paddingTop: '40px', borderTop: '1px solid var(--border-color)' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>RATINGS & REVIEWS</h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: '40px' }}>

          {/* Write a Review Box */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', height: 'fit-content' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Write a Customer Review</h3>
            <form onSubmit={handleAddReview} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px' }}>Rating</label>
                <div style={{ display: 'flex', gap: '8px', fontSize: '20px', color: 'var(--star-yellow)', cursor: 'pointer' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <FaStar
                      key={star}
                      onClick={() => setNewRating(star)}
                      style={{ opacity: star <= newRating ? 1 : 0.3 }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px' }}>Your Review</label>
                <textarea
                  rows={4}
                  placeholder="What did you like or dislike about this product?"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="form-input"
                  style={{ fontSize: '13px' }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                SUBMIT REVIEW
              </button>
            </form>
          </div>

          {/* Reviews List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {reviewsList.map(rev => (
              <div key={rev.id} style={{ backgroundColor: 'var(--surface)', padding: '18px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '700' }}>{rev.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{rev.date}</span>
                </div>
                <div className="rating-badge" style={{ fontSize: '11px', padding: '2px 6px', marginBottom: '8px', display: 'inline-flex' }}>
                  {rev.rating} <FaStar style={{ fontSize: '9px' }} />
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-main)', lineHeight: 1.5 }}>
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section style={{ marginTop: '60px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '24px' }}>SIMILAR PRODUCTS YOU MAY LIKE</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
            {relatedProducts.map(prod => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}

      {/* Zoom Image Modal */}
      {isZoomOpen && (
        <div className="modal-overlay" onClick={() => setIsZoomOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '800px', padding: '0', background: 'transparent', boxShadow: 'none', textAlign: 'center' }}>
            <img src={activeImage} alt="" style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: 'var(--radius-lg)' }} />
          </div>
        </div>
      )}

      {/* Share Modal */}
      {isShareOpen && (
        <div className="modal-overlay" onClick={() => setIsShareOpen(false)}>
          <div className="modal-content" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Share Product</h3>
              <button onClick={() => setIsShareOpen(false)} style={{ background: 'none' }}><FaTimes /></button>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>Share this style with your friends & family</p>
            <button onClick={handleShareCopy} className="btn-primary" style={{ width: '100%' }}>
              COPY PRODUCT LINK
            </button>
          </div>
        </div>
      )}

      <CompareModal />
    </div>
  );
};

export default ProductDetail;
