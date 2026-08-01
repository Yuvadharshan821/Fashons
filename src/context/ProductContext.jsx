import React, { createContext, useContext, useState, useEffect } from 'react';
import { subscribeToProductsDB, subscribeToBrandsDB, seedDatabaseIfEmpty } from '../firebase/services';
import { INITIAL_PRODUCTS, BRANDS } from '../utils/seedData';

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState(() => {
    const saved = localStorage.getItem('yuva_search_history');
    return saved ? JSON.parse(saved) : ['Shirts', 'Nike', 'Dress', 'Watches'];
  });

  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    const saved = localStorage.getItem('yuva_recently_viewed');
    return saved ? JSON.parse(saved) : [];
  });

  const [compareList, setCompareList] = useState([]);

  // Subscribe to Firestore 'products' & 'brands' collections in Realtime
  useEffect(() => {
    let unsubProducts = () => {};
    let unsubBrands = () => {};

    const init = async () => {
      setLoading(true);
      await seedDatabaseIfEmpty();

      unsubProducts = subscribeToProductsDB((updatedProducts) => {
        if (updatedProducts && updatedProducts.length > 0) {
          setProducts(updatedProducts);
        } else {
          setProducts(INITIAL_PRODUCTS);
        }
        setLoading(false);
      });

      unsubBrands = subscribeToBrandsDB((updatedBrands) => {
        const defaultBrandObjects = BRANDS.map(b => ({ id: b.id, brandName: b.name, createdAt: new Date().toISOString() }));
        if (updatedBrands && updatedBrands.length > 0) {
          // Merge Firestore brands with default brands & product brands to ensure complete list
          const existingNames = new Set(updatedBrands.map(b => (b.brandName || b.name).toLowerCase()));
          const missingDefaults = defaultBrandObjects.filter(b => !existingNames.has((b.brandName || b.name).toLowerCase()));
          setBrands([...updatedBrands, ...missingDefaults]);
        } else {
          setBrands(defaultBrandObjects);
        }
      });
    };

    init();

    return () => {
      if (typeof unsubProducts === 'function') unsubProducts();
      if (typeof unsubBrands === 'function') unsubBrands();
    };
  }, []);

  // Save Search Query to History
  const addSearchToHistory = (queryStr) => {
    if (!queryStr || !queryStr.trim()) return;
    const trimmed = queryStr.trim();
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 8);
      localStorage.setItem('yuva_search_history', JSON.stringify(updated));
      return updated;
    });
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('yuva_search_history');
  };

  // Add Product to Recently Viewed
  const addRecentlyViewed = (product) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(item => item.id !== product.id);
      const updated = [product, ...filtered].slice(0, 10);
      localStorage.setItem('yuva_recently_viewed', JSON.stringify(updated));
      return updated;
    });
  };

  // Product Comparison list actions (max 3)
  const toggleCompare = (product) => {
    setCompareList(prev => {
      const exists = prev.some(item => item.id === product.id);
      if (exists) {
        return prev.filter(item => item.id !== product.id);
      } else {
        if (prev.length >= 3) {
          alert("You can compare up to 3 products simultaneously.");
          return prev;
        }
        return [...prev, product];
      }
    });
  };

  const clearCompareList = () => setCompareList([]);

  return (
    <ProductContext.Provider
      value={{
        products,
        setProducts,
        brands,
        setBrands,
        loading,
        searchQuery,
        setSearchQuery,
        searchHistory,
        addSearchToHistory,
        clearSearchHistory,
        recentlyViewed,
        addRecentlyViewed,
        compareList,
        toggleCompare,
        clearCompareList
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => useContext(ProductContext);
