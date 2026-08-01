// Format currency in Indian Rupees (₹)
export const formatPrice = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);
};

// Calculate discounted price
export const calculateFinalPrice = (price, discountPercent) => {
  if (!discountPercent || discountPercent <= 0) return price;
  const discountAmount = (price * discountPercent) / 100;
  return Math.round(price - discountAmount);
};

// Format date to readable string
export const formatDate = (dateInput) => {
  if (!dateInput) return '';
  const date = dateInput.toDate ? dateInput.toDate() : new Date(dateInput);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// Unique Order ID generator
export const generateOrderId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `MYN-${timestamp}-${randomStr}`;
};

// GST / Tax calculator (18% standard ecommerce rate)
export const calculateGST = (subtotal) => {
  return Math.round(subtotal * 0.18);
};
