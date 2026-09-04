import React, { useState, useEffect } from 'react';
import { Search, Plus, Check, Sparkles, ShieldCheck, Zap, HeartHandshake } from 'lucide-react';
import { api } from '../api/api';
import { useCart } from '../context/CartContext';

const CATEGORIES = ['All', 'Dairy', 'Fruits', 'Vegetables', 'Grains', 'Bakery', 'Snacks', 'Beverages'];

export default function Storefront() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [addedPopupId, setAddedPopupId] = useState(null);

  const { cart, addToCart } = useCart();

  useEffect(() => {
    fetchProducts();
  }, [search, category]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts({
        search: search.trim(),
        category: category === 'All' ? '' : category
      });
      if (res.success) {
        setProducts(res.products);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (product) => {
    addToCart(product, 1);
    setAddedPopupId(product.id);
    setTimeout(() => setAddedPopupId(null), 1200);
  };

  const getCartQuantity = (productId) => {
    const item = cart.find((i) => i.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #14532d 100%)',
          borderRadius: '24px',
          padding: '48px 40px',
          color: 'white',
          marginBottom: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          boxShadow: 'var(--shadow-md)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ maxWidth: '650px', zIndex: 2 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(4px)',
              padding: '6px 14px',
              borderRadius: '999px',
              fontSize: '0.85rem',
              fontWeight: 700,
              marginBottom: '12px'
            }}
          >
            <Sparkles size={16} color="#fbbf24" />
            <span>Farm-Fresh Indian Groceries Everyday</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '14px' }}>
            Daily Essentials, Freshly Picked & Delivered.
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#cbd5e1', lineHeight: 1.6 }}>
            Explore hand-selected dairy, fresh farm produce, grains, bakery treats, and pantry essentials at direct wholesale prices.
          </p>
        </div>

        {/* Feature Highlights */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginTop: '10px',
            zIndex: 2
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.08)', padding: '12px 16px', borderRadius: '12px' }}>
            <Zap size={22} color="#fbbf24" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Fast Delivery</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Within 30-45 mins</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.08)', padding: '12px 16px', borderRadius: '12px' }}>
            <ShieldCheck size={22} color="#4ade80" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>100% Quality</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Certified freshness</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.08)', padding: '12px 16px', borderRadius: '12px' }}>
            <HeartHandshake size={22} color="#60a5fa" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Best Prices</div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Direct from farms</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Section */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {/* Search Bar */}
          <div style={{ position: 'relative', flex: '1', minWidth: '280px' }}>
            <Search
              size={20}
              color="var(--text-light)"
              style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '46px', height: '48px', fontSize: '1rem', borderRadius: 'var(--radius-lg)' }}
              placeholder="Search products, fruits, milk, atta, snacks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            overflowX: 'auto',
            paddingBottom: '8px',
            scrollbarWidth: 'none'
          }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '8px 20px',
                borderRadius: '999px',
                fontWeight: 600,
                fontSize: '0.85rem',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
                border: category === cat ? '2px solid var(--primary)' : '1px solid var(--border)',
                background: category === cat ? 'var(--primary)' : 'white',
                color: category === cat ? 'white' : 'var(--text-main)',
                boxShadow: category === cat ? '0 4px 10px rgba(22, 163, 74, 0.2)' : 'none'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '12px' }}>🌱 Loading fresh groceries...</div>
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '14px' }}>🔍</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>
            No products found
          </h3>
          <p>Try searching for a different item or switch category filters.</p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '24px'
          }}
        >
          {products.map((p) => {
            const inCartQty = getCartQuantity(p.id);
            const isOutOfStock = p.quantity <= 0;
            const isLowStock = p.quantity > 0 && p.quantity <= p.min_stock;

            return (
              <div
                key={p.id}
                className="card"
                style={{
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  opacity: isOutOfStock ? 0.65 : 1
                }}
              >
                {/* Product Image */}
                <div
                  style={{
                    position: 'relative',
                    borderRadius: 'var(--radius)',
                    overflow: 'hidden',
                    height: '180px',
                    marginBottom: '14px',
                    background: '#f1f5f9'
                  }}
                >
                  <img
                    src={p.image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500'}
                    alt={p.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    loading="lazy"
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      background: 'rgba(255,255,255,0.92)',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--text-main)',
                      backdropFilter: 'blur(2px)'
                    }}
                  >
                    {p.category}
                  </div>
                </div>

                {/* Details */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3
                    style={{
                      fontSize: '1rem',
                      fontWeight: 700,
                      marginBottom: '6px',
                      lineHeight: 1.3
                    }}
                  >
                    {p.name}
                  </h3>

                  {/* Stock tag */}
                  <div style={{ marginBottom: '12px' }}>
                    {isOutOfStock ? (
                      <span className="badge badge-red">Out of Stock</span>
                    ) : isLowStock ? (
                      <span className="badge badge-amber">Only {p.quantity} left</span>
                    ) : (
                      <span className="badge badge-green">In Stock</span>
                    )}
                  </div>

                  {/* Price and Cart Action */}
                  <div
                    style={{
                      marginTop: 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid var(--border)',
                      paddingTop: '12px'
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Price</span>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                        ₹{p.price}
                      </div>
                    </div>

                    <button
                      className={`btn ${addedPopupId === p.id ? 'btn-secondary' : 'btn-primary'}`}
                      style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                      disabled={isOutOfStock || inCartQty >= p.quantity}
                      onClick={() => handleAdd(p)}
                    >
                      {addedPopupId === p.id ? (
                        <>
                          <Check size={16} color="#16a34a" />
                          <span>Added!</span>
                        </>
                      ) : inCartQty > 0 ? (
                        <>
                          <span>({inCartQty})</span>
                          <Plus size={16} />
                        </>
                      ) : (
                        <>
                          <Plus size={16} />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
