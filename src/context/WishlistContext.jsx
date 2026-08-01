import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import { toast } from 'react-toastify';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { userProfile, updateUserProfileData } = useAuth();
  const { addToCart } = useCart();

  const [wishlist, setWishlist] = useState(() => {
    const local = localStorage.getItem('myntra_wishlist');
    return local ? JSON.parse(local) : [];
  });

  useEffect(() => {
    localStorage.setItem('myntra_wishlist', JSON.stringify(wishlist));
    if (userProfile) {
      updateUserProfileData({ wishlist });
    }
  }, [wishlist]);

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId);
  };

  const toggleWishlist = (product) => {
    if (isInWishlist(product.id)) {
      setWishlist(prev => prev.filter(item => item.id !== product.id));
      toast.info(`Removed ${product.title} from Wishlist`);
    } else {
      setWishlist(prev => [...prev, product]);
      toast.success(`Saved ${product.title} to Wishlist! ❤️`);
    }
  };

  const removeFromWishlist = (productId) => {
    setWishlist(prev => prev.filter(item => item.id !== productId));
    toast.info("Item removed from Wishlist");
  };

  const moveWishlistItemToCart = (product, size, color) => {
    addToCart(product, size, color, 1);
    removeFromWishlist(product.id);
  };

  const moveAllToCart = () => {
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
