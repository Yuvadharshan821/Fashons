import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import {
  subscribeToOrdersDB,
  subscribeToUsersCountDB,
  addProductToDB,
  updateProductInDB,
  deleteProductFromDB,
  updateOrderStatusInDB,
  addBrandToDB,
  updateBrandInDB,
  deleteBrandFromDB,
  validateProductItem,
  executeBulkProductImport
} from '../firebase/services';
import { COUPONS } from '../utils/seedData';
import {
  FaCrown,
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaShoppingBag,
  FaBox,
  FaUsers,
  FaCheckCircle,
  FaExclamationTriangle,
  FaEyeSlash,
  FaLock,
  FaTags,
  FaSpinner,
  FaCheck,
  FaBroom,
  FaCheckDouble,
  FaLayerGroup
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { products, brands } = useProducts();

  const [orders, setOrders] = useState([]);
  const [usersCount, setUsersCount] = useState(0);
  const [coupons] = useState(COUPONS);
  const [activeTab, setActiveTab] = useState('products');

  // Brand Management State
  const [newBrandName, setNewBrandName] = useState('');
  const [editingBrand, setEditingBrand] = useState(null);
  const [editBrandNameInput, setEditBrandNameInput] = useState('');

  // Single Add / Edit Product Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [productForm, setProductForm] = useState({
    name: '',
    brand: 'Nike',
    category: 'Men',
    subcategory: 'Shirts',
    price: 1999,
    discount: 20,
    rating: 4.5,
    colors: 'Navy Blue, White, Black',
    sizes: 'S, M, L, XL',
    stock: 50,
    status: 'Available',
    isTrending: false,
    isBestSeller: false,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    hoverImage: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
    description: ''
  });

  // Bulk Product Import Textarea State
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  const [jsonSyntaxError, setJsonSyntaxError] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(null);
  const [importResult, setImportResult] = useState(null);

  // Subscribe to Orders and Users Count from Firestore in Real Time
  useEffect(() => {
    const unsubOrders = subscribeToOrdersDB((liveOrders) => {
      setOrders(liveOrders || []);
    });

    const unsubUsers = subscribeToUsersCountDB((count) => {
      setUsersCount(count || 0);
    });

    return () => {
      if (typeof unsubOrders === 'function') unsubOrders();
      if (typeof unsubUsers === 'function') unsubUsers();
    };
  }, []);

  if (!isAdmin) {
    return (
      <div style={{ padding: '80px 20px', textAlign: 'center', backgroundColor: '#1E1E1E', borderRadius: '12px', border: '1px solid #333333', maxWidth: '500px', margin: '40px auto' }}>
        <FaLock style={{ fontSize: '48px', color: '#FF6B00', marginBottom: '16px' }} />
        <h2 style={{ color: '#FFFFFF', fontSize: '20px', fontWeight: '800' }}>Admin Access Required</h2>
        <p style={{ color: '#AAAAAA', fontSize: '14px', marginBottom: '24px', marginTop: '6px' }}>
          Please log in with Admin credentials to access the store management dashboard.
        </p>
        <button onClick={() => navigate('/admin-login')} className="btn-primary" style={{ padding: '12px 24px' }}>
          GO TO ADMIN LOGIN (admin@gmail.com / 123456)
        </button>
      </div>
    );
  }

  // Metrics Calculation
  const totalRevenue = orders.reduce((acc, o) => acc + Number(o.totalPrice || o.totalAmount || 0), 0);
  const totalOrdersCount = orders.length;
  const totalProductsCount = products.length;
  const registeredUsersCount = usersCount;

  // Brand Form Actions
  const handleAddBrandSubmit = async (e) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    try {
      await addBrandToDB(newBrandName.trim());
      toast.success(`Brand "${newBrandName.trim()}" added to Firestore!`);
      setNewBrandName('');
    } catch (err) {
      toast.error("Failed to add brand to Firestore.");
    }
  };

  const handleUpdateBrandSubmit = async (e) => {
    e.preventDefault();
    if (!editingBrand || !editBrandNameInput.trim()) return;
    try {
      await updateBrandInDB(editingBrand.id, editBrandNameInput.trim());
      toast.success("Brand name updated!");
      setEditingBrand(null);
    } catch (err) {
      toast.error("Failed to update brand name.");
    }
  };

  const handleDeleteBrand = async (brandId) => {
    if (window.confirm("Are you sure you want to delete this brand from Firestore?")) {
      try {
        await deleteBrandFromDB(brandId);
        toast.info("Brand deleted from Firestore.");
      } catch (err) {
        toast.error("Failed to delete brand.");
      }
    }
  };

  // Product Form Actions
  const handleOpenProductModal = (prod = null) => {
    const defaultBrand = brands.length > 0 ? (brands[0].brandName || brands[0].name) : 'Nike';
    if (prod) {
      const pImage = prod.image || prod.images?.[0] || '';
      const hImage = prod.hoverImage || prod.images?.[1] || pImage;
      setEditingProduct(prod);
      setProductForm({
        name: prod.name || prod.title || '',
        brand: prod.brand || defaultBrand,
        category: prod.category || 'Men',
        subcategory: prod.subcategory || 'Shirts',
        price: prod.price || 999,
        discount: prod.discount || 0,
        rating: prod.rating || 4.5,
        colors: Array.isArray(prod.colors) ? prod.colors.join(', ') : (prod.colors || 'Navy Blue, White, Black'),
        sizes: Array.isArray(prod.sizes) ? prod.sizes.join(', ') : (prod.sizes || 'S, M, L, XL'),
        stock: prod.stock || 50,
        status: prod.status || 'Available',
        isTrending: Boolean(prod.isTrending),
        isBestSeller: Boolean(prod.isBestSeller),
        image: pImage,
        hoverImage: hImage,
        description: prod.description || ''
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        name: '',
        brand: defaultBrand,
        category: 'Men',
        subcategory: 'Shirts',
        price: 1999,
        discount: 20,
        rating: 4.5,
        colors: 'Navy Blue, White, Black',
        sizes: 'S, M, L, XL',
        stock: 50,
        status: 'Available',
        isTrending: false,
        isBestSeller: false,
        image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
        hoverImage: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
        description: ''
      });
    }
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const priceNum = Number(productForm.price);
      const discountNum = Number(productForm.discount || 0);
      const finalPrice = discountNum > 0 ? Math.round(priceNum - (priceNum * discountNum / 100)) : priceNum;
      const primaryImg = productForm.image;
      const hoverImg = productForm.hoverImage || primaryImg;

      const prodData = {
        name: productForm.name,
        title: productForm.name,
        brand: productForm.brand,
        category: productForm.category,
        subcategory: productForm.subcategory,
        price: priceNum,
        discount: discountNum,
        finalPrice: finalPrice,
        rating: Number(productForm.rating),
        colors: productForm.colors.split(',').map(s => s.trim()).filter(Boolean),
        sizes: productForm.sizes.split(',').map(s => s.trim()).filter(Boolean),
        stock: Number(productForm.stock),
        status: productForm.status,
        isTrending: Boolean(productForm.isTrending),
        isBestSeller: Boolean(productForm.isBestSeller),
        image: primaryImg,
        hoverImage: hoverImg,
        images: [primaryImg, hoverImg],
        description: productForm.description
      };

      if (editingProduct) {
        await updateProductInDB(editingProduct.id, prodData);
        toast.success("Product updated in Firestore!");
      } else {
        await addProductToDB(prodData);
        toast.success("New Product added to Firestore!");
      }
      setShowProductModal(false);
    } catch (err) {
      toast.error("Failed to save product to Firestore.");
    }
  };

  const handleStatusChange = async (productId, newStatus) => {
    try {
      await updateProductInDB(productId, { status: newStatus });
      toast.success(`Product status updated to ${newStatus}`);
    } catch (err) {
      toast.error("Failed to update product status.");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product from Firestore?")) {
      try {
        await deleteProductFromDB(id);
        toast.info("Product deleted from Firestore.");
      } catch (err) {
        toast.error("Failed to delete product.");
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    await updateOrderStatusInDB(orderId, newStatus);
    toast.success(`Order status updated to ${newStatus}`);
  };

  // Textarea Bulk Import Functions
  const handleClearBulkText = () => {
    setJsonText('');
    setValidationResult(null);
    setJsonSyntaxError('');
    setImportProgress(null);
    setImportResult(null);
  };

  const handleValidateJsonInput = () => {
    setJsonSyntaxError('');
    setValidationResult(null);
    setImportResult(null);

    if (!jsonText.trim()) {
      setJsonSyntaxError("Please paste product JSON text into the textarea.");
      return null;
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      setJsonSyntaxError(`Invalid JSON format: ${err.message}`);
      return null;
    }

    if (!Array.isArray(parsed)) {
      setJsonSyntaxError("Invalid JSON format: Input must be a JSON Array `[...]` containing product objects.");
      return null;
    }

    if (parsed.length === 0) {
      setJsonSyntaxError("JSON Array is empty. Please include product objects.");
      return null;
    }

    // Run item validation
    const validItems = [];
    const invalidItems = [];

    parsed.forEach((item, idx) => {
      const res = validateProductItem(item, idx + 1);
      if (res.isValid) {
        validItems.push(item);
      } else {
        invalidItems.push({
          index: idx + 1,
          name: item.name || `Product #${idx + 1}`,
          errors: res.errors
        });
      }
    });

    const result = {
      total: parsed.length,
      validCount: validItems.length,
      invalidCount: invalidItems.length,
      validItems,
      invalidItems
    };

    setValidationResult(result);
    return result;
  };

  const handleExecuteImport = async () => {
    // Run validation first
    const valRes = handleValidateJsonInput();
    if (!valRes || valRes.validItems.length === 0) {
      toast.error("No valid products available to import.");
      return;
    }

    setIsImporting(true);
    setImportProgress(null);
    setImportResult(null);

    try {
      const summary = await executeBulkProductImport(valRes.validItems, (progress) => {
        setImportProgress(progress);
      });

      // Combine validation invalid count into final failed count
      const finalResult = {
        totalProducts: valRes.total,
        uploadedSuccessfully: summary.uploadedCount,
        skippedDuplicates: summary.skippedDuplicateCount,
        failedCount: summary.failedCount + valRes.invalidCount,
        duplicateCount: summary.skippedDuplicateCount,
        timeTaken: summary.timeTakenSeconds,
        errorDetails: [
          ...valRes.invalidItems.map(inv => `Product #${inv.index} ("${inv.name}") Validation Failure: ${inv.errors.join('; ')}`),
          ...summary.errorDetails
        ]
      };

      setImportResult(finalResult);
      if (summary.uploadedCount > 0) {
        toast.success(`🎉 Uploaded ${summary.uploadedCount} products to Firestore in ${summary.timeTakenSeconds}s!`);
      }
    } catch (err) {
      toast.error(`Import Error: ${err.message}`);
    } finally {
      setIsImporting(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Available') {
      return <span style={{ backgroundColor: '#03A685', color: '#FFF', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '700' }}><FaCheckCircle /> Available</span>;
    } else if (status === 'Out of Stock') {
      return <span style={{ backgroundColor: '#FF9800', color: '#FFF', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '700' }}><FaExclamationTriangle /> Out of Stock</span>;
    } else {
      return <span style={{ backgroundColor: '#FF3F6C', color: '#FFF', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '700' }}><FaEyeSlash /> Hidden</span>;
    }
  };

  return (
    <div>
      {/* Admin Management Workspace Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '900', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FaCrown style={{ color: '#FFD700' }} /> REALTIME STORE DATA MANAGEMENT
          </h1>
          <p style={{ fontSize: '13px', color: '#888888', marginTop: '2px' }}>
            Manage products, bulk text import, brand catalog & order statuses in Firestore
          </p>
        </div>

        {/* Action Buttons: Add Single Product & Bulk Product Import Textarea */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowBulkImportModal(true)}
            style={{
              backgroundColor: '#3B82F6',
              color: '#FFFFFF',
              border: 'none',
              padding: '12px 18px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
            }}
          >
            <FaLayerGroup /> BULK PRODUCT IMPORT
          </button>

          <button onClick={() => handleOpenProductModal()} className="btn-primary" style={{ padding: '12px 20px', fontSize: '13px' }}>
            <FaPlus /> ADD NEW PRODUCT
          </button>
        </div>
      </div>

      {/* Dynamic Real-time Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{ backgroundColor: '#1E1E1E', padding: '20px', borderRadius: '10px', border: '1px solid #333333', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(3, 166, 133, 0.2)', color: '#03A685', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
            ₹
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#888888', fontWeight: '700' }}>TOTAL REVENUE</div>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#FFFFFF' }}>₹{totalRevenue.toLocaleString()}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#1E1E1E', padding: '20px', borderRadius: '10px', border: '1px solid #333333', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255, 107, 0, 0.2)', color: '#FF6B00', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaShoppingBag />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#888888', fontWeight: '700' }}>TOTAL ORDERS</div>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#FFFFFF' }}>{totalOrdersCount}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#1E1E1E', padding: '20px', borderRadius: '10px', border: '1px solid #333333', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255, 180, 0, 0.2)', color: '#FF9800', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaBox />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#888888', fontWeight: '700' }}>STORE PRODUCTS</div>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#FFFFFF' }}>{totalProductsCount}</div>
          </div>
        </div>

        <div style={{ backgroundColor: '#1E1E1E', padding: '20px', borderRadius: '10px', border: '1px solid #333333', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(59, 130, 246, 0.2)', color: '#3B82F6', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaUsers />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#888888', fontWeight: '700' }}>REGISTERED USERS</div>
            <div style={{ fontSize: '20px', fontWeight: '900', color: '#FFFFFF' }}>{registeredUsersCount}</div>
          </div>
        </div>
      </div>

      {/* Admin Control Tabs */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '2px solid #333333', marginBottom: '24px' }}>
        {['products', 'brands', 'orders', 'coupons'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '12px 20px',
              fontSize: '13px',
              fontWeight: '700',
              textTransform: 'uppercase',
              background: 'none',
              color: activeTab === tab ? '#FF6B00' : '#888888',
              borderBottom: activeTab === tab ? '3px solid #FF6B00' : '3px solid transparent',
              marginBottom: '-2px'
            }}
          >
            {tab === 'brands' ? 'Manage Brands' : tab}
          </button>
        ))}
      </div>

      {/* TAB 1: Product Management Table */}
      {activeTab === 'products' && (
        <div style={{ backgroundColor: '#1E1E1E', borderRadius: '12px', border: '1px solid #333333', padding: '20px', overflowX: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#FFFFFF' }}>PRODUCT INVENTORY TABLE ({products.length})</h3>
            <span style={{ fontSize: '12px', color: '#888888' }}>Real-time updates sync automatically to Firestore</span>
          </div>

          {products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#888888', fontSize: '14px' }}>
              No products found in Firestore collection. Use <strong>ADD NEW PRODUCT</strong> or <strong>BULK PRODUCT IMPORT</strong> above to import multiple products.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#141414', textAlign: 'left', color: '#888888' }}>
                  <th style={{ padding: '12px' }}>Product Images (Main & Hover)</th>
                  <th style={{ padding: '12px' }}>Name</th>
                  <th style={{ padding: '12px' }}>Brand</th>
                  <th style={{ padding: '12px' }}>Category / Subcat</th>
                  <th style={{ padding: '12px' }}>Price & Discount</th>
                  <th style={{ padding: '12px' }}>Colors & Sizes</th>
                  <th style={{ padding: '12px' }}>Current Status</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(prod => (
                  <tr key={prod.id} style={{ borderBottom: '1px solid #2A2A2A' }}>
                    <td style={{ padding: '10px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <img src={prod.image || prod.images?.[0]} title="Main Cover Image" alt="" style={{ width: '40px', height: '48px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #FF6B00' }} />
                        <img src={prod.hoverImage || prod.images?.[1] || prod.image} title="Hover Flip Image" alt="" style={{ width: '40px', height: '48px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #333' }} />
                      </div>
                    </td>
                    <td style={{ padding: '10px', fontWeight: '700', color: '#FFFFFF' }}>
                      {prod.name || prod.title}
                      {prod.isTrending && <span className="badge-discount" style={{ marginLeft: '6px', fontSize: '9px' }}>TRENDING</span>}
                    </td>
                    <td style={{ padding: '10px', color: '#FF6B00', fontWeight: '700' }}>{prod.brand}</td>
                    <td style={{ padding: '10px', color: '#CCCCCC' }}>
                      {prod.category} <span style={{ fontSize: '11px', color: '#888' }}>({prod.subcategory || 'General'})</span>
                    </td>
                    <td style={{ padding: '10px', fontWeight: '800', color: '#FF6B00' }}>
                      ₹{prod.finalPrice || prod.price}
                      {prod.discount > 0 && <span style={{ fontSize: '11px', color: '#888', textDecoration: 'line-through', marginLeft: '6px' }}>₹{prod.price}</span>}
                    </td>
                    <td style={{ padding: '10px', fontSize: '11px', color: '#AAA' }}>
                      <div>Colors: {Array.isArray(prod.colors) ? prod.colors.join(', ') : prod.colors}</div>
                      <div>Sizes: {Array.isArray(prod.sizes) ? prod.sizes.join(', ') : prod.sizes}</div>
                    </td>
                    <td style={{ padding: '10px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {getStatusBadge(prod.status || 'Available')}
                        <select
                          value={prod.status || 'Available'}
                          onChange={(e) => handleStatusChange(prod.id, e.target.value)}
                          className="form-input"
                          style={{ padding: '4px 6px', fontSize: '11px', marginTop: '4px', backgroundColor: '#141414', color: '#FFFFFF', borderColor: '#333' }}
                        >
                          <option value="Available">Available</option>
                          <option value="Out of Stock">Out of Stock</option>
                          <option value="Hidden">Hidden</option>
                        </select>
                      </div>
                    </td>
                    <td style={{ padding: '10px', textAlign: 'right' }}>
                      <button onClick={() => handleOpenProductModal(prod)} style={{ background: 'none', color: '#FF6B00', marginRight: '12px', fontWeight: '700' }}>
                        <FaEdit /> Edit
                      </button>
                      <button onClick={() => handleDeleteProduct(prod.id)} style={{ background: 'none', color: '#FF3F6C', fontWeight: '700' }}>
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 2: Dynamic Brand Management Section */}
      {activeTab === 'brands' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: '30px' }}>
          
          {/* Add Brand Form */}
          <div style={{ backgroundColor: '#1E1E1E', padding: '24px', borderRadius: '12px', border: '1px solid #333333', height: 'fit-content' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#FFFFFF', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaTags style={{ color: '#FF6B00' }} /> Add New Brand
            </h3>
            <form onSubmit={handleAddBrandSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '6px', color: '#CCC' }}>Brand Name</label>
                <input
                  type="text"
                  placeholder="e.g. Nike, Adidas, Puma, Levis"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  className="form-input"
                  style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '12px' }}>
                <FaPlus /> ADD BRAND TO FIREBASE
              </button>
            </form>
          </div>

          {/* Manage Existing Brands Table */}
          <div style={{ backgroundColor: '#1E1E1E', padding: '24px', borderRadius: '12px', border: '1px solid #333333' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#FFFFFF', marginBottom: '16px' }}>
              EXISTING BRANDS COLLECTION ({brands.length})
            </h3>
            
            {brands.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#888', padding: '20px' }}>No brands added yet.</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#141414', textAlign: 'left', color: '#888' }}>
                    <th style={{ padding: '10px' }}>Brand Name</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {brands.map(b => (
                    <tr key={b.id} style={{ borderBottom: '1px solid #2A2A2A' }}>
                      <td style={{ padding: '10px', fontWeight: '700', color: '#FFFFFF' }}>
                        {editingBrand?.id === b.id ? (
                          <form onSubmit={handleUpdateBrandSubmit} style={{ display: 'flex', gap: '8px' }}>
                            <input
                              type="text"
                              value={editBrandNameInput}
                              onChange={e => setEditBrandNameInput(e.target.value)}
                              className="form-input"
                              style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#141414', color: '#FFF', borderColor: '#FF6B00' }}
                            />
                            <button type="submit" className="btn-primary" style={{ padding: '4px 10px', fontSize: '11px' }}>SAVE</button>
                            <button type="button" onClick={() => setEditingBrand(null)} style={{ background: 'none', color: '#AAA', fontSize: '11px' }}>CANCEL</button>
                          </form>
                        ) : (
                          b.brandName || b.name
                        )}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>
                        <button
                          onClick={() => {
                            setEditingBrand(b);
                            setEditBrandNameInput(b.brandName || b.name);
                          }}
                          style={{ background: 'none', color: '#FF6B00', marginRight: '12px', fontWeight: '700' }}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button onClick={() => handleDeleteBrand(b.id)} style={{ background: 'none', color: '#FF3F6C', fontWeight: '700' }}>
                          <FaTrash /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      )}

      {/* TAB 3: Customer Orders Table */}
      {activeTab === 'orders' && (
        <div style={{ backgroundColor: '#1E1E1E', borderRadius: '12px', border: '1px solid #333333', padding: '20px', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#FFFFFF', marginBottom: '16px' }}>CUSTOMER ORDERS ({orders.length})</h3>

          {orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#888888', fontSize: '14px' }}>
              No completed orders found in Firestore `orders` collection. Place a test order on the checkout page to see it appear here in real time.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#141414', textAlign: 'left', color: '#888888' }}>
                  <th style={{ padding: '10px' }}>Order ID</th>
                  <th style={{ padding: '10px' }}>Customer</th>
                  <th style={{ padding: '10px' }}>Payment Method</th>
                  <th style={{ padding: '10px' }}>Total Price</th>
                  <th style={{ padding: '10px' }}>Current Status</th>
                  <th style={{ padding: '10px' }}>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #2A2A2A' }}>
                    <td style={{ padding: '10px', fontWeight: '800', color: '#FF6B00' }}>#{order.orderId || order.id}</td>
                    <td style={{ padding: '10px', color: '#FFFFFF' }}>{order.customerName}</td>
                    <td style={{ padding: '10px', color: '#CCCCCC' }}>{order.paymentMethod || 'UPI Payment'}</td>
                    <td style={{ padding: '10px', fontWeight: '800', color: '#FFFFFF' }}>₹{order.totalPrice || order.totalAmount}</td>
                    <td style={{ padding: '10px' }}>
                      <span className="badge-discount" style={{ backgroundColor: '#FF6B00' }}>{order.status || 'Pending'}</span>
                    </td>
                    <td style={{ padding: '10px' }}>
                      <select
                        value={order.status || 'Pending'}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className="form-input"
                        style={{ padding: '4px 8px', fontSize: '12px', width: '130px', backgroundColor: '#141414', color: '#FFFFFF', borderColor: '#333' }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Packed">Packed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 4: Store Coupons */}
      {activeTab === 'coupons' && (
        <div style={{ backgroundColor: '#1E1E1E', borderRadius: '12px', border: '1px solid #333333', padding: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#FFFFFF', marginBottom: '16px' }}>STORE PROMO CODES</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {coupons.map(c => (
              <div key={c.id} style={{ border: '2px dashed #FF6B00', padding: '16px', borderRadius: '8px', backgroundColor: '#141414' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '18px', fontWeight: '900', color: '#FF6B00' }}>{c.code}</span>
                  <span className="badge-discount">ACTIVE</span>
                </div>
                <p style={{ fontSize: '12px', color: '#888888', marginTop: '8px' }}>{c.description}</p>
                <div style={{ fontSize: '11px', fontWeight: '700', marginTop: '4px', color: '#CCCCCC' }}>Min Order: ₹{c.minOrderValue}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NEW BULK PRODUCT IMPORT TEXTAREA MODAL */}
      {showBulkImportModal && (
        <div className="modal-overlay" onClick={() => setShowBulkImportModal(false)}>
          <div className="modal-content" style={{ maxWidth: '850px', backgroundColor: '#1E1E1E', border: '1px solid #333', color: '#FFF', maxHeight: '92vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaLayerGroup style={{ color: '#3B82F6' }} /> Bulk Product Import
              </h3>
              <button onClick={() => setShowBulkImportModal(false)} style={{ background: 'none', color: '#AAA' }}><FaTimes /></button>
            </div>

            {/* Sub-header instruction */}
            <div style={{ fontSize: '12px', color: '#AAA', marginBottom: '12px' }}>
              Paste a JSON array `[...]` containing multiple product objects below. You can validate fields before batch importing directly to Firestore.
            </div>

            {/* Multiline Textarea Input */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <textarea
                rows={20}
                value={jsonText}
                onChange={(e) => {
                  setJsonText(e.target.value);
                  setJsonSyntaxError('');
                  setValidationResult(null);
                }}
                placeholder={`Paste product JSON here...\n\nExample:\n[\n  {\n    "name": "Nike Air Max 270",\n    "brand": "Nike",\n    "category": "Footwear",\n    "subcategory": "Sports Shoes",\n    "price": 8995,\n    "discount": 20,\n    "rating": 4.8,\n    "colors": ["Black", "White"],\n    "sizes": ["8", "9", "10"],\n    "stock": 30,\n    "status": "Available",\n    "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff",\n    "hoverImage": "https://images.unsplash.com/photo-1608231387042-66d1773070a5",\n    "description": "Premium running shoes with responsive cushioning."\n  }\n]`}
                style={{
                  width: '100%',
                  backgroundColor: '#141414',
                  color: '#00FF66',
                  fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                  fontSize: '12px',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid #333',
                  lineHeight: 1.5,
                  resize: 'vertical',
                  boxSizing: 'border-box'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#888', marginTop: '4px' }}>
                <span>Supports pretty formatted JSON & large datasets</span>
                <span>Character Count: <strong>{jsonText.length.toLocaleString()}</strong></span>
              </div>
            </div>

            {/* Syntax Error Box */}
            {jsonSyntaxError && (
              <div style={{ backgroundColor: 'rgba(255, 63, 108, 0.15)', color: '#FF3F6C', padding: '12px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: '700', marginBottom: '16px', border: '1px solid #FF3F6C' }}>
                ⚠️ {jsonSyntaxError}
              </div>
            )}

            {/* Action Control Buttons: Clear, Validate, Import */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
              <button
                onClick={handleClearBulkText}
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #555',
                  color: '#CCC',
                  padding: '10px 16px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <FaBroom /> Clear
              </button>

              <button
                onClick={handleValidateJsonInput}
                style={{
                  backgroundColor: '#FF6B00',
                  border: 'none',
                  color: '#FFF',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 12px rgba(255, 107, 0, 0.3)'
                }}
              >
                <FaCheckDouble /> Validate JSON
              </button>

              <button
                onClick={handleExecuteImport}
                disabled={isImporting || !jsonText.trim()}
                className="btn-primary"
                style={{
                  flex: 1,
                  padding: '10px 20px',
                  fontSize: '13px',
                  backgroundColor: isImporting || !jsonText.trim() ? '#444' : '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {isImporting ? (
                  <><FaSpinner className="spin" /> Importing Products to Firestore...</>
                ) : (
                  <><FaCheck /> Import Products</>
                )}
              </button>
            </div>

            {/* Validation Results Display Box */}
            {validationResult && (
              <div style={{ backgroundColor: '#141414', padding: '16px', borderRadius: '8px', border: '1px solid #333', marginBottom: '20px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#FFF', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Validation Results Summary
                </h4>
                <div style={{ display: 'flex', gap: '20px', fontSize: '13px', fontWeight: '700', marginBottom: '12px' }}>
                  <span style={{ color: '#03A685' }}>✓ Valid products: {validationResult.validCount}</span>
                  <span style={{ color: validationResult.invalidCount > 0 ? '#FF3F6C' : '#888' }}>✗ Invalid products: {validationResult.invalidCount}</span>
                  <span style={{ color: '#888' }}>Total Items: {validationResult.total}</span>
                </div>

                {validationResult.invalidItems.length > 0 && (
                  <div style={{ maxHeight: '140px', overflowY: 'auto', backgroundColor: '#1E1E1E', padding: '10px', borderRadius: '6px', fontSize: '11px', color: '#FF3F6C', display: 'flex', flexDirection: 'column', gap: '6px', border: '1px solid rgba(255,63,108,0.3)' }}>
                    {validationResult.invalidItems.map((inv, idx) => (
                      <div key={idx}>
                        <strong>Item #{inv.index} ("{inv.name}"):</strong> {inv.errors.join('; ')}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Upload Progress Display Bar */}
            {importProgress && (
              <div style={{ marginBottom: '20px', backgroundColor: '#141414', padding: '16px', borderRadius: '8px', border: '1px solid #333' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700', marginBottom: '8px', color: '#FFF' }}>
                  <span>Uploading {importProgress.current} / {importProgress.total}</span>
                  <span style={{ color: '#FF6B00' }}>{importProgress.percentage}%</span>
                </div>
                <div style={{ width: '100%', height: '10px', backgroundColor: '#1E1E1E', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ width: `${importProgress.percentage}%`, height: '100%', backgroundColor: '#FF6B00', transition: 'width 0.2s ease' }}></div>
                </div>
              </div>
            )}

            {/* Detailed Result Report Box */}
            {importResult && (
              <div style={{ backgroundColor: '#141414', padding: '20px', borderRadius: '8px', border: '1px solid #03A685' }}>
                <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#03A685', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FaCheckCircle /> BATCH IMPORT COMPLETE REPORT
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                  <div style={{ backgroundColor: '#1E1E1E', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#888', fontWeight: '700' }}>TOTAL PRODUCTS</div>
                    <div style={{ fontSize: '18px', fontWeight: '900', color: '#FFF' }}>{importResult.totalProducts}</div>
                  </div>
                  <div style={{ backgroundColor: '#1E1E1E', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#888', fontWeight: '700' }}>UPLOADED</div>
                    <div style={{ fontSize: '18px', fontWeight: '900', color: '#03A685' }}>{importResult.uploadedSuccessfully}</div>
                  </div>
                  <div style={{ backgroundColor: '#1E1E1E', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#888', fontWeight: '700' }}>DUPLICATES SKIPPED</div>
                    <div style={{ fontSize: '18px', fontWeight: '900', color: '#FF9800' }}>{importResult.duplicateCount}</div>
                  </div>
                  <div style={{ backgroundColor: '#1E1E1E', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#888', fontWeight: '700' }}>FAILED</div>
                    <div style={{ fontSize: '18px', fontWeight: '900', color: '#FF3F6C' }}>{importResult.failedCount}</div>
                  </div>
                  <div style={{ backgroundColor: '#1E1E1E', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#888', fontWeight: '700' }}>TIME TAKEN</div>
                    <div style={{ fontSize: '18px', fontWeight: '900', color: '#3B82F6' }}>{importResult.timeTaken}s</div>
                  </div>
                </div>

                {importResult.errorDetails.length > 0 && (
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px' }}>LOG DETAILS & SKIPPED ITEMS:</div>
                    <div style={{ maxHeight: '120px', overflowY: 'auto', backgroundColor: '#1E1E1E', padding: '10px', borderRadius: '4px', fontSize: '11px', color: '#FF9800', lineHeight: 1.5 }}>
                      {importResult.errorDetails.map((err, idx) => (
                        <div key={idx}>• {err}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Single Product Add/Edit Modal Form */}
      {showProductModal && (
        <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', backgroundColor: '#1E1E1E', border: '1px solid #333', color: '#FFF', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>
                {editingProduct ? 'Edit Product Details' : 'Add New Product to Store'}
              </h3>
              <button onClick={() => setShowProductModal(false)} style={{ background: 'none', color: '#AAA' }}><FaTimes /></button>
            </div>

            <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Product Name */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. Slim Fit Cotton Casual Shirt"
                  value={productForm.name}
                  onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                  className="form-input"
                  style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                  required
                />
              </div>

              {/* Brand & Category */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Brand Name (Filter)</label>
                  <select
                    value={productForm.brand}
                    onChange={e => setProductForm({ ...productForm, brand: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                    required
                  >
                    {brands.map(b => (
                      <option key={b.id} value={b.brandName || b.name}>
                        {b.brandName || b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Category (Filter)</label>
                  <select
                    value={productForm.category}
                    onChange={e => setProductForm({ ...productForm, category: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Beauty">Beauty</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Home">Home</option>
                    <option value="Sports">Sports</option>
                  </select>
                </div>
              </div>

              {/* Subcategory & MRP Price */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Subcategory (Filter)</label>
                  <input
                    type="text"
                    placeholder="e.g. Shirts, Shoes, Dresses"
                    value={productForm.subcategory}
                    onChange={e => setProductForm({ ...productForm, subcategory: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>MRP Price (₹)</label>
                  <input
                    type="number"
                    value={productForm.price}
                    onChange={e => setProductForm({ ...productForm, price: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                    required
                  />
                </div>
              </div>

              {/* Discount % & Rating */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Discount % (Filter)</label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    placeholder="e.g. 20"
                    value={productForm.discount}
                    onChange={e => setProductForm({ ...productForm, discount: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Rating (1 - 5 Filter)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={productForm.rating}
                    onChange={e => setProductForm({ ...productForm, rating: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                    required
                  />
                </div>
              </div>

              {/* Colors & Sizes Filters */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Available Colors (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Black, White, Navy Blue, Red"
                    value={productForm.colors}
                    onChange={e => setProductForm({ ...productForm, colors: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Available Sizes (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. S, M, L, XL or 7, 8, 9, 10"
                    value={productForm.sizes}
                    onChange={e => setProductForm({ ...productForm, sizes: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                    required
                  />
                </div>
              </div>

              {/* 2 IMAGE URL LINKS FOR CARD CURSOR HOVER FLIP */}
              <div style={{ backgroundColor: '#141414', padding: '14px', borderRadius: '8px', border: '1px solid #333', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span style={{ fontSize: '12px', fontWeight: '800', color: '#FF6B00', textTransform: 'uppercase' }}>
                  🖼️ Product Images (Main View & Hover Flip)
                </span>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Image Link 1: Main Cover View</label>
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/... (Main Image)"
                    value={productForm.image}
                    onChange={e => setProductForm({ ...productForm, image: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#1E1E1E', color: '#FFF', borderColor: '#333' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Image Link 2: Hover Flip View (When Cursor Touches Card)</label>
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/... (Flip Image)"
                    value={productForm.hoverImage}
                    onChange={e => setProductForm({ ...productForm, hoverImage: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#1E1E1E', color: '#FFF', borderColor: '#333' }}
                    required
                  />
                </div>
              </div>

              {/* Stock Count & Status */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Stock Quantity</label>
                  <input
                    type="number"
                    value={productForm.stock}
                    onChange={e => setProductForm({ ...productForm, stock: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Visibility Status</label>
                  <select
                    value={productForm.status}
                    onChange={e => setProductForm({ ...productForm, status: e.target.value })}
                    className="form-input"
                    style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                  >
                    <option value="Available">Available</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              </div>

              {/* Feature Badges Checkboxes */}
              <div style={{ display: 'flex', gap: '20px', backgroundColor: '#141414', padding: '12px', borderRadius: '6px', border: '1px solid #333' }}>
                <label style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#FFF' }}>
                  <input
                    type="checkbox"
                    checked={productForm.isTrending}
                    onChange={e => setProductForm({ ...productForm, isTrending: e.target.checked })}
                  />
                  <span>Mark as Trending</span>
                </label>

                <label style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#FFF' }}>
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={e => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                  />
                  <span>Mark as Best Seller</span>
                </label>
              </div>

              {/* Description */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#CCC' }}>Product Description</label>
                <textarea
                  rows={3}
                  placeholder="Enter detailed product description..."
                  value={productForm.description}
                  onChange={e => setProductForm({ ...productForm, description: e.target.value })}
                  className="form-input"
                  style={{ backgroundColor: '#141414', color: '#FFF', borderColor: '#333' }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '6px', padding: '14px' }}>
                SAVE PRODUCT TO FIRESTORE
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
