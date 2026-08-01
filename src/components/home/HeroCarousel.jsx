import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BANNERS } from '../../utils/seedData';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const HeroCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);

  const banner = BANNERS[currentIndex];

  return (
    <div style={{ position: 'relative', width: '100%', height: '420px', overflow: 'hidden', borderRadius: 'var(--radius-lg)', margin: '20px 0' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={banner.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.7), rgba(0,0,0,0.2)), url(${banner.image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            padding: '0 60px'
          }}
        >
          <div style={{ color: '#FFFFFF', maxWidth: '550px' }}>
            <span style={{ backgroundColor: 'var(--primary)', padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px', display: 'inline-block' }}>
              EXCLUSIVE OFFER
            </span>
            <h1 style={{ fontSize: '38px', fontWeight: '800', lineHeight: 1.2, marginBottom: '12px', color: '#FFFFFF' }}>
              {banner.title}
            </h1>
            <p style={{ fontSize: '16px', opacity: 0.9, marginBottom: '24px', fontWeight: '500' }}>
              {banner.subtitle}
            </p>
            <Link
              to={`/category/${banner.ctaCategory.toLowerCase()}`}
              className="btn-primary"
              style={{ fontSize: '15px', padding: '14px 32px' }}
            >
              {banner.ctaText}
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        style={{
          position: 'absolute',
          left: '20px',
          top: '50%',
          transform: 'translateY(-50%)',
          backgroundColor: 'rgba(255,255,255,0.8)',
          color: 'var(--text-main)',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10
        }}
      >
        <FaChevronLeft />
      </button>

      <button
        onClick={nextSlide}
        style={{
          position: 'absolute',
          right: '20px',
          top: '50%',
          transform: 'translateY(-50%)',
          backgroundColor: 'rgba(255,255,255,0.8)',
          color: 'var(--text-main)',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10
        }}
      >
        <FaChevronRight />
      </button>

      {/* Dots Indicator */}
      <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 10 }}>
        {BANNERS.map((b, idx) => (
          <div
            key={b.id}
            onClick={() => setCurrentIndex(idx)}
            style={{
              width: idx === currentIndex ? '24px' : '10px',
              height: '10px',
              borderRadius: '5px',
              backgroundColor: idx === currentIndex ? 'var(--primary)' : 'rgba(255,255,255,0.6)',
              cursor: 'pointer',
              transition: 'var(--transition)'
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;
