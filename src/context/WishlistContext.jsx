import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import { toast } from 'react-toastify';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { currentUser, userProfile, updateUserProfileData, openAuthModal } = useAuth();
  const { addToCart } = useCart();

  const [wishlist, setWishlist] = useState([]);

  // Sync wishlist with authenticated user profile & Firestore user document
  useEffect(() => {
    if (currentUser) {
      if (userProfile?.wishlist && Array.isArray(userProfile.wishlist)) {
        setWishlist(userProfile.wishlist);
      }
    } else {
      // Clear wishlist when user logs out
      setWishlist([]);
    }
  }, [currentUser, userProfile?.uid]);

  // Persist wishlist to Firestore whenever wishlist state changes for logged in user
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`user_wishlist_${currentUser.uid}`, JSON.stringify(wishlist));
      updateUserProfileData({ wishlist: wishlist });
    }
  }, [wishlist, currentUser]);

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId);
  };

  // Toggle Wishlist - REQUIRES AUTHENTICATION
  const toggleWishlist = (product) => {
    if (!currentUser) {
      toast.warn("Please log in or register to save items to your Wishlist!");
      openAuthModal();
      return false;
    }

    if (isInWishlist(product.id)) {
      setWishlist(prev => prev.filter(item => item.id !== product.id));
      toast.info(`Removed ${product.name || product.title} from Wishlist`);
    } else {
      setWishlist(prev => [...prev, product]);
      toast.success(`Saved ${product.name || product.title} to Wishlist! ❤️`);
    }
    return true;
  };

  // Remove from Wishlist - REQUIRES AUTHENTICATION
  const removeFromWishlist = (productId) => {
    if (!currentUser) {
      openAuthModal();
      return;
    }

    setWishlist(prev => prev.filter(item => item.id !== productId));
    toast.info("Item removed from Wishlist");
  };

  // Move Wishlist Item to Cart - REQUIRES AUTHENTICATION
  const moveWishlistItemToCart = (product, size, color) => {
    if (!currentUser) {
      openAuthModal();
      return;
    }

    const success = addToCart(product, size, color, 1);
    if (success) {
      removeFromWishlist(product.id);
    }
  };

  // Move All to Cart - REQUIRES AUTHENTICATION
  const moveAllToCart = () => {
    if (!currentUser) {
      openAuthModal();
      return;
    }

    wishlist.forEach(prod => {
      addToCart(prod);
    });
    setWishlist([]);
    toast.success("Moved all wishlist items to Bag!");
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        moveWishlistItemToCart,
        moveAllToCart
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
