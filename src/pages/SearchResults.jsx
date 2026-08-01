import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/product/ProductCard';
import Breadcrumbs from '../components/common/Breadcrumbs';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const { products } = useProducts();

  const matchingProducts = query.trim()
    ? products.filter(p =>
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.brand.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        p.subcategory?.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <Breadcrumbs />

      <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '20px 0' }}>
        SEARCH RESULTS FOR "{query}" <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: '500' }}>({matchingProducts.length} results)</span>
      </h1>

      {matchingProducts.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
          {matchingProducts.map(prod => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      ) : (
        <div style={{ backgroundColor: 'var(--surface)', padding: '60px', textAlign: 'center', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
          <h3>We couldn't find any matches for "{query}"</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Please check the spelling or try searching for brands like Nike, Roadster, Puma, or categories like Shirts, Dresses, Shoes.
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
