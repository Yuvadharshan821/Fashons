export const INITIAL_PRODUCTS = [
  {
    id: "prod-1",
    name: "Men Slim Fit Cotton Casual Shirt",
    title: "Men Slim Fit Cotton Casual Shirt",
    brand: "Roadster",
    description: "Pure cotton slim fit casual shirt with button-down collar and curved hemline. Perfect for daily wear and evening outings.",
    price: 1999,
    discount: 55,
    finalPrice: 899,
    category: "Men",
    subcategory: "Shirts",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Navy Blue", "Olive Green", "White"],
    rating: 4.4,
    reviewsCount: 328,
    stock: 45,
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: true,
    isBestSeller: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod-2",
    name: "Women Floral Printed A-Line Dress",
    title: "Women Floral Printed A-Line Dress",
    brand: "DressBerry",
    description: "Elegant floral print A-line dress featuring a V-neckline, puff sleeves, and flared hem. Crafted from breathable rayon fabric.",
    price: 2499,
    discount: 60,
    finalPrice: 999,
    category: "Women",
    subcategory: "Dresses",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Yellow", "Peach", "Floral"],
    rating: 4.6,
    reviewsCount: 512,
    stock: 30,
    image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: true,
    isBestSeller: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod-3",
    name: "Air Max Men Lightweight Running Shoes",
    title: "Air Max Men Lightweight Running Shoes",
    brand: "Nike",
    description: "Designed for peak performance with responsive air cushion technology, breathable mesh upper, and durable rubber outsole.",
    price: 8995,
    discount: 25,
    finalPrice: 6746,
    category: "Footwear",
    subcategory: "Sports Shoes",
    sizes: ["7", "8", "9", "10", "11"],
    colors: ["Black/White", "Grey/Neon", "All Black"],
    rating: 4.8,
    reviewsCount: 1240,
    stock: 20,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: true,
    isBestSeller: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod-4",
    name: "Kids Cotton Printed T-Shirt & Shorts Set",
    title: "Kids Cotton Printed T-Shirt & Shorts Set",
    brand: "Hopscotch",
    description: "Soft bio-washed 100% cotton set with fun graphic prints. Ensures maximum comfort for active play.",
    price: 1299,
    discount: 50,
    finalPrice: 649,
    category: "Kids",
    subcategory: "Clothing Sets",
    sizes: ["2-3Y", "3-4Y", "5-6Y", "7-8Y"],
    colors: ["Sky Blue", "Red", "Yellow"],
    rating: 4.3,
    reviewsCount: 180,
    stock: 50,
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: false,
    isBestSeller: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod-5",
    name: "Matte Liquid Lipstick Set (Pack of 4)",
    title: "Matte Liquid Lipstick Set (Pack of 4)",
    brand: "MAC",
    description: "Long-lasting, smudge-proof matte liquid lipstick set enriched with Vitamin E for hydrating all-day wear.",
    price: 3499,
    discount: 30,
    finalPrice: 2449,
    category: "Beauty",
    subcategory: "Makeup",
    sizes: ["Standard"],
    colors: ["Nude & Red Edition"],
    rating: 4.7,
    reviewsCount: 890,
    stock: 35,
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: true,
    isBestSeller: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod-6",
    name: "Stainless Steel Chronograph Men Watch",
    title: "Stainless Steel Chronograph Men Watch",
    brand: "Fossil",
    description: "Classic analog chronograph watch with dark blue dial, date window, and solid stainless steel silver strap.",
    price: 11995,
    discount: 40,
    finalPrice: 7197,
    category: "Accessories",
    subcategory: "Watches",
    sizes: ["One Size"],
    colors: ["Silver/Blue"],
    rating: 4.6,
    reviewsCount: 410,
    stock: 15,
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: true,
    isBestSeller: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod-7",
    name: "Wireless ANC Over-Ear Headphones",
    title: "Wireless ANC Over-Ear Headphones",
    brand: "Sony",
    description: "Industry-leading noise cancelling bluetooth headphones with 30-hour battery life and touch controls.",
    price: 19990,
    discount: 20,
    finalPrice: 15992,
    category: "Electronics",
    subcategory: "Audio",
    sizes: ["One Size"],
    colors: ["Black", "Silver"],
    rating: 4.9,
    reviewsCount: 1520,
    stock: 12,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: true,
    isBestSeller: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod-8",
    name: "Soft Velvet Cushion Covers (Set of 5)",
    title: "Soft Velvet Cushion Covers (Set of 5)",
    brand: "Home Centre",
    description: "Luxurious velvet cushion covers with invisible zipper closure. Enhances living room aesthetic effortlessly.",
    price: 1499,
    discount: 50,
    finalPrice: 749,
    category: "Home",
    subcategory: "Decor",
    sizes: ["16x16 inch"],
    colors: ["Teal", "Mustard Gold", "Grey"],
    rating: 4.5,
    reviewsCount: 230,
    stock: 40,
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: false,
    isBestSeller: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "prod-9",
    name: "Non-Slip Eco Yoga Mat with Carry Strap",
    title: "Non-Slip Eco Yoga Mat with Carry Strap",
    brand: "Puma",
    description: "6mm extra thick high-density TPE yoga mat providing superior cushioning and non-slip grip surface.",
    price: 2299,
    discount: 35,
    finalPrice: 1494,
    category: "Sports",
    subcategory: "Fitness Equipment",
    sizes: ["Standard 6ft x 2ft"],
    colors: ["Purple", "Teal Blue"],
    rating: 4.7,
    reviewsCount: 340,
    stock: 25,
    image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80"
    ],
    status: "Available",
    isTrending: true,
    isBestSeller: false,
    createdAt: new Date().toISOString()
  }
];

export const CATEGORIES = [
  { id: "cat-1", name: "Men", image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80" },
  { id: "cat-2", name: "Women", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=400&q=80" },
  { id: "cat-3", name: "Kids", image: "https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=400&q=80" },
  { id: "cat-4", name: "Footwear", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80" },
  { id: "cat-5", name: "Beauty", image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80" },
  { id: "cat-6", name: "Accessories", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80" },
  { id: "cat-7", name: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80" },
  { id: "cat-8", name: "Home", image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80" },
  { id: "cat-9", name: "Sports", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=400&q=80" }
];

export const BRANDS = [
  { id: "b1", name: "Nike", logo: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80" },
  { id: "b2", name: "Puma", logo: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=200&q=80" },
  { id: "b3", name: "Roadster", logo: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=200&q=80" },
  { id: "b4", name: "DressBerry", logo: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=200&q=80" },
  { id: "b5", name: "Fossil", logo: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=200&q=80" },
  { id: "b6", name: "Sony", logo: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80" }
];

export const COUPONS = [
  { id: "c1", code: "YUVA20", discountPercent: 20, minOrderValue: 999, description: "Get 20% OFF on orders above ₹999 at Yuva-Fashion World" },
  { id: "c2", code: "WELCOME100", flatDiscount: 100, minOrderValue: 499, description: "Flat ₹100 OFF on your first purchase" },
  { id: "c3", code: "FESTIVE500", flatDiscount: 500, minOrderValue: 2999, description: "Flat ₹500 OFF on orders above ₹2,999" }
];

export const BANNERS = [
  {
    id: "ban-1",
    title: "YUVA FESTIVE STYLE SALE",
    subtitle: "50-80% OFF ON TOP FASHION BRANDS",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=80",
    ctaText: "EXPLORE NOW",
    ctaCategory: "Women"
  },
  {
    id: "ban-2",
    title: "PREMIUM FOOTWEAR EDITION",
    subtitle: "MIN 40% OFF ON NIKE, PUMA & ADIDAS",
    image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1600&q=80",
    ctaText: "SHOP FOOTWEAR",
    ctaCategory: "Footwear"
  },
  {
    id: "ban-3",
    title: "TECH & ACCESSORIES HUB",
    subtitle: "UP TO 60% OFF ON AUDIO & WATCHES",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=80",
    ctaText: "GRAB DEALS",
    ctaCategory: "Electronics"
  }
];

export const REVIEWS = [
  { id: "r1", user: "Ananya Sharma", rating: 5, comment: "Super fast delivery! The quality of the Yuva-Fashion World collection exceeds expectations.", date: "2 days ago" },
  { id: "r2", user: "Rohan Verma", rating: 5, comment: "Love the shopping experience on Yuva-Fashion World. Seamless checkout and authentic shoes!", date: "1 week ago" },
  { id: "r3", user: "Priya Patel", rating: 4, comment: "Great dress design, fits perfectly. Highly recommend Yuva-Fashion World!", date: "2 weeks ago" }
];
