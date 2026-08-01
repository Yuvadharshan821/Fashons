import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { calculateGST } from '../utils/formatters';
import { toast } from 'react-toastify';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { userProfile, updateUserProfileData } = useAuth();
  
  const [cartItems, setCartItems] = useState(() => {
    const localCart = localStorage.getItem('myntra_cart');
    return localCart ? JSON.parse(localCart) : [];
  });

  const [savedForLater, setSavedForLater] = useState(() => {
    const localSave = localStorage.getItem('myntra_saved_later');
    return localSave ? JSON.parse(localSave) : [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Sync state with local storage and Firebase user profile
  useEffect(() => {
    localStorage.setItem('myntra_cart', JSON.stringify(cartItems));
    if (userProfile) {
      updateUserProfileData({ cart: cartItems });
    }
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('myntra_saved_later', JSON.stringify(savedForLater));
  }, [savedForLater]);

  // Add product to Cart
  const addToCart = (product, selectedSize = null, selectedColor = null, quantity = 1) => {
    const size = selectedSize || (product.sizes ? product.sizes[0] : 'Free Size');
    const color = selectedColor || (product.colors ? product.colors[0] : 'Standard');

    setCartItems(prevItems => {
      const existingIndex = prevItems.findIndex(
        item => item.product.id === product.id && item.selectedSize === size && item.selectedColor === color
      );

      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex].quantity += quantity;
        toast.info(`Updated ${product.title} quantity in Bag`);
        return updated;
      } else {
        toast.success(`Added ${product.title} to Bag!`);
        return [...prevItems, { product, selectedSize: size, selectedColor: color, quantity }];
      }
    });
  };

  // Remove from Cart
  const removeFromCart = (productId, size, color) => {
    setCartItems(prev => prev.filter(
      item => !(item.product.id === productId && item.selectedSize === size && item.selectedColor === color)
    ));
    toast.info("Item removed from Bag");
  };

  // Update quantity
  const updateQuantity = (productId, size, color, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }
    setCartItems(prev => prev.map(item => {
      if (item.product.id === productId && item.selectedSize === size && item.selectedColor === color) {
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  // Move item to Save For Later
  const moveToSaveForLater = (cartItem) => {
    removeFromCart(cartItem.product.id, cartItem.selectedSize, cartItem.selectedColor);
    setSavedForLater(prev => [...prev, cartItem]);
    toast.info("Moved item to Save For Later");
  };

  // Move back to Cart from Save For Later
  const moveFromSaveForLaterToCart = (item) => {
    setSavedForLater(prev => prev.filter(
      i => !(i.product.id === item.product.id && i.selectedSize === item.selectedSize)
    ));
    addToCart(item.product, item.selectedSize, item.selectedColor, item.quantity);
  };

  // Clear Cart after checkout
  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    localStorage.removeItem('myntra_cart');
  };

  // Apply Coupon
  const applyCouponCode = (coupon) => {
    const totalMRP = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    if (totalMRP < coupon.minOrderValue) {
      toast.error(`Coupon valid on minimum order value of ₹${coupon.minOrderValue}`);
      return false;
    }
    setAppliedCoupon(coupon);
    toast.success(`Coupon ${coupon.code} applied successfully!`);
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast.info("Coupon removed");
  };

  // Calculations
  const totalMRP = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const totalFinalPrice = cartItems.reduce((acc, item) => acc + (item.product.finalPrice * item.quantity), 0);
  const discountOnMRP = totalMRP - totalFinalPrice;

  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountPercent) {
      couponDiscount = Math.round((totalFinalPrice * appliedCoupon.discountPercent) / 100);
    } else if (appliedCoupon.flatDiscount) {
      couponDiscount = appliedCoupon.flatDiscount;
    }
  }

  const subtotalAfterCoupon = Math.max(0, totalFinalPrice - couponDiscount);
  const gstAmount = calculateGST(subtotalAfterCoupon);
  const shippingCharge = subtotalAfterCoupon > 999 || cartItems.length === 0 ? 0 : 99;
  const grandTotal = subtotalAfterCoupon + gstAmount + shippingCharge;
  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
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
        totalItemsCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        moveToSaveForLater,
        moveFromSaveForLaterToCart,
        clearCart,
        applyCouponCode,
        removeCoupon
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
