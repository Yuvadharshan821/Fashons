import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  deleteDoc,
  query,
  where,
  onSnapshot,
  writeBatch,
  orderBy,
  limit
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase.config";
import { INITIAL_PRODUCTS, CATEGORIES, BRANDS, COUPONS, BANNERS, REVIEWS } from "../utils/seedData";

// Utility for racing a promise with a timeout to prevent network hangs
const withTimeout = (promise, ms = 2000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("Firestore timeout")), ms))
  ]);
};

// User Profile helper
export const getUserProfile = async (uid) => {
  try {
    const userRef = doc(db, "users", uid);
    const snap = await withTimeout(getDoc(userRef), 2000);
    if (snap.exists()) {
      return snap.data();
    }
    return null;
  } catch (error) {
    console.warn("User profile fetch note:", error.message);
    return null;
  }
};

export const createOrUpdateUserDoc = async (user, additionalData = {}) => {
  if (!user) return;
  try {
    const userRef = doc(db, "users", user.uid);
    const snap = await withTimeout(getDoc(userRef), 2000);

    if (!snap.exists()) {
      const newUser = {
        uid: user.uid,
        name: user.displayName || additionalData.name || user.email?.split('@')[0] || "Shopper",
        email: user.email || "",
        phone: user.phoneNumber || additionalData.phone || "",
        photoURL: user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
        role: additionalData.email === "admin@gmail.com" || additionalData.role === "admin" ? "admin" : "user",
        wishlist: [],
        cart: [],
        orders: [],
        addresses: [],
        createdAt: new Date().toISOString()
      };
      await setDoc(userRef, newUser);
      return newUser;
    } else {
      if (Object.keys(additionalData).length > 0) {
        await updateDoc(userRef, additionalData);
      }
      return snap.data();
    }
  } catch (err) {
    console.warn("createOrUpdateUserDoc note:", err.message);
    return {
      uid: user.uid,
      name: user.displayName || additionalData.name || "Shopper",
      email: user.email || "",
      role: "user"
    };
  }
};

// Seed initial products and ensure all standard brands exist in Firestore 'brands' collection
export const seedDatabaseIfEmpty = async () => {
  try {
    const productsRef = collection(db, "products");
    const snap = await withTimeout(getDocs(productsRef), 1500);

    if (snap.empty) {
      console.log("Seeding Firestore with initial products for Yuva-Fashion World...");
      for (const prod of INITIAL_PRODUCTS) {
        const docRef = doc(db, "products", prod.id);
        const item = {
          id: prod.id,
          name: prod.name || prod.title,
          brand: prod.brand || "Roadster",
          category: prod.category,
          price: Number(prod.price),
          rating: Number(prod.rating) || 4.5,
          description: prod.description,
          image: prod.image || prod.images[0],
          status: prod.status || "Available",
          createdAt: prod.createdAt || new Date().toISOString()
        };
        await setDoc(docRef, item);
      }
      console.log("Product seeding completed!");
    }

    // Ensure all standard brands exist in Firestore 'brands' collection
    const defaultBrandNames = ["Nike", "Puma", "Roadster", "DressBerry", "Fossil", "Sony", "Levi's", "MAC", "Hopscotch", "Home Centre", "Adidas"];
    const brandsRef = collection(db, "brands");
    const brandsSnap = await withTimeout(getDocs(brandsRef), 1500);
    const existingNames = brandsSnap.docs.map(d => d.data().brandName || d.data().name);

    for (const bName of defaultBrandNames) {
      if (!existingNames.includes(bName)) {
        const bDoc = doc(collection(db, "brands"));
        await setDoc(bDoc, {
          id: bDoc.id,
          brandName: bName,
          createdAt: new Date().toISOString()
        });
      }
    }

    // Ensure reviews collection is seeded if empty
    const reviewsRef = collection(db, "reviews");
    const reviewsSnap = await withTimeout(getDocs(reviewsRef), 1500);
    if (reviewsSnap.empty) {
      for (const rev of REVIEWS) {
        const rDoc = doc(collection(db, "reviews"));
        await setDoc(rDoc, {
          id: rDoc.id,
          uid: "seed-user",
          userName: rev.user,
          rating: Number(rev.rating),
          review: rev.comment,
          createdAt: new Date(Date.now() - (Math.floor(Math.random() * 7) * 86400000)).toISOString()
        });
      }
    }
  } catch (err) {
    console.warn("Firestore seed note: using local fallback data", err.message);
  }
};

// Real-time listener for Reviews collection in Firestore
export const subscribeToReviewsDB = (onUpdate, limitCount = null) => {
  try {
    const reviewsRef = collection(db, "reviews");
    let q = query(reviewsRef, orderBy("createdAt", "desc"));
    if (limitCount) {
      q = query(reviewsRef, orderBy("createdAt", "desc"), limit(limitCount));
    }
    return onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              uid: data.uid || "guest",
              userName: data.userName || data.user || "Customer",
              rating: Number(data.rating) || 5,
              review: data.review || data.comment || "",
              createdAt: data.createdAt || new Date().toISOString()
            };
          });
          onUpdate(list);
        } else {
          onUpdate([]);
        }
      },
      (error) => {
        console.warn("Firestore reviews snapshot warning:", error.message);
        onUpdate([]);
      }
    );
  } catch (err) {
    console.warn("Reviews listener error:", err.message);
    onUpdate([]);
    return () => {};
  }
};

export const addReviewToDB = async ({ uid, userName, rating, review }) => {
  try {
    const reviewRef = doc(collection(db, "reviews"));
    const reviewObj = {
      id: reviewRef.id,
      uid: uid || "anonymous",
      userName: userName.trim(),
      rating: Number(rating),
      review: review.trim(),
      createdAt: new Date().toISOString()
    };
    await setDoc(reviewRef, reviewObj);
    return reviewObj;
  } catch (err) {
    console.error("Error adding review to Firestore:", err);
    throw err;
  }
};

// Real-time listener for Brands collection in Firestore
export const subscribeToBrandsDB = (onUpdate) => {
  try {
    const brandsRef = collection(db, "brands");
    return onSnapshot(
      brandsRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              brandName: data.brandName || data.name || "Brand",
              createdAt: data.createdAt || new Date().toISOString()
            };
          });
          onUpdate(list);
        } else {
          onUpdate([]);
        }
      },
      (error) => {
        console.warn("Firestore brands snapshot warning:", error.message);
        onUpdate([]);
      }
    );
  } catch (err) {
    console.warn("Brands listener error:", err.message);
    onUpdate([]);
    return () => {};
  }
};

// Brand Management CRUD Operations
export const addBrandToDB = async (brandName) => {
  try {
    const brandRef = doc(collection(db, "brands"));
    const brandData = {
      id: brandRef.id,
      brandName: brandName.trim(),
      createdAt: new Date().toISOString()
    };
    await setDoc(brandRef, brandData);
    return brandData;
  } catch (err) {
    console.error("Error adding brand to Firestore:", err);
    throw err;
  }
};

export const updateBrandInDB = async (brandId, newBrandName) => {
  try {
    const brandRef = doc(db, "brands", brandId);
    await updateDoc(brandRef, { brandName: newBrandName.trim(), updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error("Error updating brand in Firestore:", err);
    throw err;
  }
};

export const deleteBrandFromDB = async (brandId) => {
  try {
    await deleteDoc(doc(db, "brands", brandId));
  } catch (err) {
    console.error("Error deleting brand from Firestore:", err);
    throw err;
  }
};

// Real-time listener for Products collection in Firestore
export const subscribeToProductsDB = (onUpdate) => {
  try {
    const productsRef = collection(db, "products");
    return onSnapshot(
      productsRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const prods = snapshot.docs.map(doc => {
            const data = doc.data();
            const priceNum = Number(data.price) || 0;
            const discountNum = Number(data.discount) || 0;
            const computedFinalPrice = data.finalPrice || (discountNum > 0 ? Math.round(priceNum - (priceNum * discountNum / 100)) : priceNum);

            return {
              id: doc.id,
              name: data.name || data.title || "Product",
              title: data.name || data.title || "Product",
              brand: data.brand || "Roadster",
              category: data.category || "General",
              subcategory: data.subcategory || "Casual",
              price: priceNum,
              discount: discountNum,
              finalPrice: computedFinalPrice,
              rating: Number(data.rating) || 4.5,
              reviewsCount: data.reviewsCount || 0,
              description: data.description || "",
              image: data.image || (data.images ? data.images[0] : ""),
              images: data.images || [data.image],
              status: data.status || "Available",
              sizes: Array.isArray(data.sizes) ? data.sizes : (typeof data.sizes === 'string' ? data.sizes.split(',').map(s => s.trim()) : ["S", "M", "L", "XL"]),
              colors: Array.isArray(data.colors) ? data.colors : (typeof data.colors === 'string' ? data.colors.split(',').map(c => c.trim()) : ["Standard"]),
              stock: Number(data.stock) || 50,
              isTrending: Boolean(data.isTrending),
              isBestSeller: Boolean(data.isBestSeller),
              createdAt: data.createdAt || new Date().toISOString()
            };
          });
          onUpdate(prods);
        } else {
          onUpdate([]);
        }
      },
      (error) => {
        console.warn("Firestore products snapshot warning:", error.message);
        onUpdate([]);
      }
    );
  } catch (err) {
    console.warn("Realtime listener error:", err.message);
    onUpdate([]);
    return () => {};
  }
};

// Real-time listener for Orders collection in Firestore
export const subscribeToOrdersDB = (onUpdate) => {
  try {
    const ordersRef = collection(db, "orders");
    return onSnapshot(
      ordersRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const orders = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              orderId: data.orderId || doc.id,
              customerName: data.customerName || "Customer",
              products: data.products || data.items || [],
              items: data.products || data.items || [],
              totalPrice: Number(data.totalPrice || data.totalAmount || 0),
              totalAmount: Number(data.totalPrice || data.totalAmount || 0),
              paymentMethod: data.paymentMethod || "UPI Payment",
              orderTime: data.orderTime || data.createdAt || new Date().toISOString(),
              createdAt: data.createdAt || data.orderTime || new Date().toISOString(),
              status: data.status || "Pending",
              shippingAddress: data.shippingAddress || {}
            };
          });
          onUpdate(orders);
        } else {
          onUpdate([]);
        }
      },
      (error) => {
        console.warn("Orders snapshot warning:", error.message);
        onUpdate([]);
      }
    );
  } catch (err) {
    console.warn("Orders listener error:", err.message);
    onUpdate([]);
    return () => {};
  }
};

// Real-time listener for Users collection in Firestore
export const subscribeToUsersCountDB = (onUpdate) => {
  try {
    const usersRef = collection(db, "users");
    return onSnapshot(
      usersRef,
      (snapshot) => {
        onUpdate(snapshot.size || 0);
      },
      (error) => {
        console.warn("Users snapshot warning:", error.message);
        onUpdate(0);
      }
    );
  } catch (err) {
    console.warn("Users listener error:", err.message);
    onUpdate(0);
    return () => {};
  }
};

// Add Product to Firestore with full fields support
export const addProductToDB = async (productData) => {
  try {
    const newDocRef = doc(collection(db, "products"));
    const priceNum = Number(productData.price) || 0;
    const discountNum = Number(productData.discount) || 0;
    const computedFinal = productData.finalPrice || (discountNum > 0 ? Math.round(priceNum - (priceNum * discountNum / 100)) : priceNum);
    const primaryImg = productData.image || productData.images?.[0] || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80';
    const hoverImg = productData.hoverImage || productData.images?.[1] || primaryImg;

    const product = {
      id: newDocRef.id,
      name: productData.name || productData.title,
      title: productData.name || productData.title,
      brand: productData.brand || "Roadster",
      category: productData.category || "Men",
      subcategory: productData.subcategory || "Casual",
      price: priceNum,
      discount: discountNum,
      finalPrice: computedFinal,
      rating: Number(productData.rating) || 4.5,
      description: productData.description || "",
      image: primaryImg,
      hoverImage: hoverImg,
      images: [primaryImg, hoverImg],
      colors: Array.isArray(productData.colors) ? productData.colors : (productData.colors ? String(productData.colors).split(',').map(s => s.trim()) : ["Standard"]),
      sizes: Array.isArray(productData.sizes) ? productData.sizes : (productData.sizes ? String(productData.sizes).split(',').map(s => s.trim()) : ["S", "M", "L", "XL"]),
      stock: Number(productData.stock) !== undefined ? Number(productData.stock) : 10,
      status: productData.status || "Available",
      isTrending: Boolean(productData.isTrending),
      isBestSeller: Boolean(productData.isBestSeller),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await setDoc(newDocRef, product);
    return product;
  } catch (err) {
    console.error("Error adding product to Firestore:", err);
    throw err;
  }
};

// Validate a single product object based on strict rules
export const validateProductItem = (item, itemIndex) => {
  const errors = [];
  const requiredFields = ['name', 'brand', 'category', 'subcategory', 'price', 'image', 'hoverImage', 'stock', 'status'];

  requiredFields.forEach(field => {
    if (item[field] === undefined || item[field] === null || item[field] === '') {
      errors.push(`Missing required field '${field}'`);
    }
  });

  const priceNum = Number(item.price);
  if (isNaN(priceNum) || priceNum <= 0) {
    errors.push(`Price must be > 0 (got ${item.price})`);
  }

  const stockNum = Number(item.stock);
  if (isNaN(stockNum) || stockNum < 0) {
    errors.push(`Stock must be >= 0 (got ${item.stock})`);
  }

  if (item.rating !== undefined && item.rating !== null && item.rating !== '') {
    const ratingNum = Number(item.rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      errors.push(`Rating must be between 1 and 5 (got ${item.rating})`);
    }
  }

  if (item.discount !== undefined && item.discount !== null && item.discount !== '') {
    const discountNum = Number(item.discount);
    if (isNaN(discountNum) || discountNum < 0 || discountNum > 100) {
      errors.push(`Discount must be between 0 and 100 (got ${item.discount})`);
    }
  }

  const isUrl = (str) => typeof str === 'string' && (str.startsWith('http://') || str.startsWith('https://'));
  if (item.image && !isUrl(item.image)) {
    errors.push(`image must be a valid HTTP/HTTPS URL`);
  }
  if (item.hoverImage && !isUrl(item.hoverImage)) {
    errors.push(`hoverImage must be a valid HTTP/HTTPS URL`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    itemIndex,
    name: item.name || `Item #${itemIndex}`
  };
};

// Batch Bulk Import with WriteBatch, Duplicate Detection, and Auto Brand Creation
export const executeBulkProductImport = async (validItems, onProgress) => {
  const startTime = Date.now();
  let uploadedCount = 0;
  let skippedDuplicateCount = 0;
  let failedCount = 0;
  const errorDetails = [];

  // Step 1: Fetch Existing Products & Brands for Duplicate Check & Auto Brand Creation
  const existingProductsSnap = await getDocs(collection(db, "products"));
  const existingProducts = existingProductsSnap.docs.map(d => d.data());

  const existingBrandsSnap = await getDocs(collection(db, "brands"));
  const existingBrandNames = new Set(existingBrandsSnap.docs.map(d => (d.data().brandName || d.data().name || '').toLowerCase()));

  // Set to track brand names we create during this batch execution
  const newlyCreatedBrands = new Set();

  const total = validItems.length;

  // Process items in chunks of 400 for writeBatch() limits
  const CHUNK_SIZE = 400;
  for (let c = 0; c < validItems.length; c += CHUNK_SIZE) {
    const chunk = validItems.slice(c, c + CHUNK_SIZE);
    const batch = writeBatch(db);
    let itemsInBatch = 0;

    for (let i = 0; i < chunk.length; i++) {
      const rawItem = chunk[i];
      const overallIndex = c + i + 1;

      const itemName = (rawItem.name || '').trim();
      const itemBrand = (rawItem.brand || '').trim();

      // Duplicate Check: Same name AND same brand (case-insensitive)
      const isDuplicate = existingProducts.some(p =>
        (p.name || p.title || '').trim().toLowerCase() === itemName.toLowerCase() &&
        (p.brand || '').trim().toLowerCase() === itemBrand.toLowerCase()
      );

      if (isDuplicate) {
        skippedDuplicateCount++;
        errorDetails.push(`Item #${overallIndex} ("${itemName}" by ${itemBrand}): Duplicate product skipped.`);
      } else {
        // Auto Brand Creation if brand does not exist
        if (itemBrand && !existingBrandNames.has(itemBrand.toLowerCase()) && !newlyCreatedBrands.has(itemBrand.toLowerCase())) {
          try {
            const brandDocRef = doc(collection(db, "brands"));
            batch.set(brandDocRef, {
              id: brandDocRef.id,
              brandName: itemBrand,
              createdAt: new Date().toISOString()
            });
            newlyCreatedBrands.add(itemBrand.toLowerCase());
            existingBrandNames.add(itemBrand.toLowerCase());
          } catch (err) {
            console.warn(`Failed auto brand creation for ${itemBrand}:`, err.message);
          }
        }

        // Construct Product Document according to rules & defaults
        const priceNum = Number(rawItem.price) || 0;
        const discountNum = rawItem.discount !== undefined ? Number(rawItem.discount) : 0;
        const finalPrice = Math.round(priceNum - (priceNum * discountNum / 100));

        const colorsArr = Array.isArray(rawItem.colors)
          ? rawItem.colors
          : (typeof rawItem.colors === 'string' ? rawItem.colors.split(',').map(s => s.trim()).filter(Boolean) : ["Standard"]);

        const sizesArr = Array.isArray(rawItem.sizes)
          ? rawItem.sizes
          : (typeof rawItem.sizes === 'string' ? rawItem.sizes.split(',').map(s => s.trim()).filter(Boolean) : ["S", "M", "L", "XL"]);

        const productDocRef = doc(collection(db, "products"));
        const productObj = {
          id: productDocRef.id,
          name: itemName,
          title: itemName,
          brand: itemBrand,
          category: rawItem.category,
          subcategory: rawItem.subcategory || "General",
          price: priceNum,
          discount: discountNum,
          finalPrice: finalPrice,
          rating: rawItem.rating !== undefined ? Number(rawItem.rating) : 4,
          description: rawItem.description || "",
          image: rawItem.image,
          hoverImage: rawItem.hoverImage || rawItem.image,
          images: [rawItem.image, rawItem.hoverImage || rawItem.image],
          colors: colorsArr,
          sizes: sizesArr,
          stock: rawItem.stock !== undefined ? Number(rawItem.stock) : 10,
          status: rawItem.status || "Available",
          isTrending: Boolean(rawItem.isTrending),
          isBestSeller: Boolean(rawItem.isBestSeller),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        batch.set(productDocRef, productObj);
        itemsInBatch++;
        uploadedCount++;

        // Add to existingProducts array so intra-batch duplicates are also caught
        existingProducts.push(productObj);
      }

      if (typeof onProgress === 'function') {
        onProgress({
          current: overallIndex,
          total,
          percentage: Math.round((overallIndex / total) * 100),
          uploadedCount,
          skippedDuplicateCount,
          failedCount
        });
      }
    }

    if (itemsInBatch > 0) {
      await batch.commit();
    }
  }

  const endTime = Date.now();
  const timeTakenSeconds = ((endTime - startTime) / 1000).toFixed(2);

  return {
    total,
    uploadedCount,
    skippedDuplicateCount,
    failedCount,
    timeTakenSeconds,
    errorDetails
  };
};

// Update Product in Firestore
export const updateProductInDB = async (productId, updatedFields) => {
  try {
    const productRef = doc(db, "products", productId);
    const updates = { ...updatedFields, updatedAt: new Date().toISOString() };
    if (typeof updates.colors === 'string') {
      updates.colors = updates.colors.split(',').map(c => c.trim());
    }
    if (typeof updates.sizes === 'string') {
      updates.sizes = updates.sizes.split(',').map(s => s.trim());
    }
    if (updates.price !== undefined || updates.discount !== undefined) {
      const priceNum = Number(updates.price);
      const discountNum = Number(updates.discount || 0);
      if (!isNaN(priceNum)) {
        updates.finalPrice = discountNum > 0 ? Math.round(priceNum - (priceNum * discountNum / 100)) : priceNum;
      }
    }
    if (updates.image || updates.hoverImage) {
      const mainImg = updates.image;
      const hvrImg = updates.hoverImage || mainImg;
      if (mainImg) updates.images = [mainImg, hvrImg];
    }
    await updateDoc(productRef, updates);
  } catch (err) {
    console.error("Error updating product in Firestore:", err);
    throw err;
  }
};

// Delete Product from Firestore
export const deleteProductFromDB = async (productId) => {
  try {
    await deleteDoc(doc(db, "products", productId));
  } catch (err) {
    console.error("Error deleting product from Firestore:", err);
    throw err;
  }
};

// Orders API - Store completed orders in Firestore 'orders' collection
export const createOrderInDB = async (orderData) => {
  try {
    const orderRef = doc(collection(db, "orders"));
    const order = {
      id: orderRef.id,
      orderId: orderData.orderId || orderRef.id,
      customerName: orderData.customerName || "Customer",
      products: orderData.products || orderData.items || [],
      totalPrice: Number(orderData.totalPrice || orderData.totalAmount || 0),
      paymentMethod: orderData.paymentMethod || "UPI (admin@upi)",
      orderTime: new Date().toISOString(),
      status: orderData.status || "Pending",
      shippingAddress: orderData.shippingAddress || {}
    };
    await setDoc(orderRef, order);
    return order;
  } catch (err) {
    console.warn("Error placing order in Firestore:", err.message);
    return orderData;
  }
};

export const fetchUserOrders = async (uid) => {
  try {
    const q = query(collection(db, "orders"), where("userId", "==", uid));
    const snap = await withTimeout(getDocs(q), 2000);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.warn("Fetch user orders note:", err.message);
    return [];
  }
};

export const fetchAllOrdersAdmin = async () => {
  try {
    const snap = await withTimeout(getDocs(collection(db, "orders")), 2000);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.warn("Fetch admin orders note:", err.message);
    return [];
  }
};

export const updateOrderStatusInDB = async (orderId, newStatus) => {
  try {
    const orderRef = doc(db, "orders", orderId);
    await updateDoc(orderRef, { status: newStatus, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error("Error updating order status:", err);
    throw err;
  }
};

// Storage upload helper
export const uploadImageToStorage = async (file, folder = "products") => {
  if (!file) return null;
  try {
    const fileRef = ref(storage, `${folder}/${Date.now()}_${file.name}`);
    await uploadBytes(fileRef, file);
    return await getDownloadURL(fileRef);
  } catch (err) {
    console.warn("Storage upload fallback: using local blob url", err);
    return URL.createObjectURL(file);
  }
};
