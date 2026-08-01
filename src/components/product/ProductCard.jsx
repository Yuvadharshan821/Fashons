import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductContext';
import { FaHeart, FaRegHeart, FaShoppingBag, FaExchangeAlt } from 'react-icons/fa';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { compareList, toggleCompare } = useProducts();

  const [isHovered, setIsHovered] = useState(false);

  // If status is Hidden or Out of Stock on user view, hide component
  if (product.status === 'Hidden' || product.status === 'Out of Stock') {
    return null;
  }

  const isLiked = isInWishlist(product.id);
  const isCompared = compareList.some(item => item.id === product.id);

  const title = product.name || product.title || "Product";
  const primaryImg = product.image || product.images?.[0] || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80';
  const secondaryImg = product.hoverImage || product.images?.[1] || primaryImg;

  return (
    <motion.div
      className="product-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      style={{ perspective: '1000px' }}
    >
      {/* Image Container with 2-Image Flip Effect when Cursor Touches */}
      <div style={{ position: 'relative', width: '100%', height: '260px', overflow: 'hidden', backgroundColor: 'var(--bg-main)' }}>
        <Link to={`/product/${product.id}`} style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}>
          {/* Primary Cover Image */}
          <img
            src={primaryImg}
            alt={title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              position: 'absolute',
              top: 0,
              left: 0,
              opacity: isHovered && secondaryImg !== primaryImg ? 0 : 1,
              transform: isHovered && secondaryImg !== primaryImg ? 'scale(1.05) rotateY(180deg)' : 'scale(1) rotateY(0deg)',
              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              backfaceVisibility: 'hidden'
            }}
          />

          {/* Secondary Hover Image (Flips when cursor touches) */}
          <img
            src={secondaryImg}
            alt={`${title} alternate view`}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              position: 'absolute',
              top: 0,
              left: 0,
              opacity: isHovered || secondaryImg === primaryImg ? (isHovered ? 1 : 0) : 0,
              transform: isHovered ? 'scale(1.05) rotateY(0deg)' : 'scale(1) rotateY(-180deg)',
              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              backfaceVisibility: 'hidden'
            }}
          />
        </Link>

        {/* Discount Badge */}
        {product.discount > 0 && (
          <span
            className="badge-discount"
            style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 2 }}
          >
            {product.discount}% OFF
          </span>
        )}

        {/* Trending Badge */}
        {product.isTrending && (
          <span
            className="badge-trending"
            style={{ position: 'absolute', top: '12px', right: '50px', zIndex: 2 }}
          >
            TRENDING
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={() => toggleWishlist(product)}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            backgroundColor: 'var(--surface)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isLiked ? 'var(--danger)' : 'var(--text-muted)',
            fontSize: '16px',
            zIndex: 3
          }}
          title={isLiked ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          {isLiked ? <FaHeart /> : <FaRegHeart />}
        </button>

        {/* Compare Toggle Icon */}
        <button
          onClick={() => toggleCompare(product)}
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '10px',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: isCompared ? 'var(--primary)' : 'var(--surface)',
            color: isCompared ? '#FFFFFF' : 'var(--text-muted)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            zIndex: 3
          }}
          title="Compare Product"
        >
          <FaExchangeAlt />
        </button>
      </div>

      {/* Product Content Details */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {product.brand}
        </div>

        <Link to={`/product/${product.id}`}>
          <h3
            style={{
              fontSize: '14px',
              fontWeight: '600',
              color: 'var(--text-main)',
              lineHeight: 1.3,
              height: '36px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical'
            }}
          >
            {title}
          </h3>
        </Link>

        {/* Rating Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ backgroundColor: 'var(--success)', color: '#FFFFFF', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: '700' }}>
            {product.rating} ★
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({product.reviewsCount || 42})</span>
        </div>

        {/* Price Display */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
          <span style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-main)' }}>
            ₹{product.finalPrice || product.price}
          </span>
          {product.discount > 0 && (
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
              ₹{product.price}
            </span>
          )}
        </div>

        {/* Add to Bag Button */}
        <button
          onClick={() => addToCart(product, 1, product.sizes?.[0] || 'M', product.colors?.[0] || 'Standard')}
          className="btn-primary"
          style={{ width: '100%', marginTop: '10px', padding: '10px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <FaShoppingBag /> ADD TO BAG
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
