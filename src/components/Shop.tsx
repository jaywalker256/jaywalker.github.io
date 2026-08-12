import React, { useState, useMemo } from 'react';
import { Product, Review } from '../types';
import { Search, ShoppingBag, Eye, Edit3, Plus, Trash2, Heart, Star } from 'lucide-react';

interface ShopProps {
  products: Product[];
  currency: string;
  onOpenProduct: (id: string) => void;
  onAddToCart: (id: string, size: string | null) => void;
  stockOverrides: Record<string, any>;
  isAdmin?: boolean;
  onEditProduct?: (product: Product) => void;
  onAddProduct?: () => void;
  onDeleteProduct?: (id: string) => void;
  wishlistIds?: string[];
  onToggleWishlist?: (id: string) => void;
  reviews?: Review[];
}

export const Shop: React.FC<ShopProps> = ({
  products,
  currency,
  onOpenProduct,
  onAddToCart,
  stockOverrides,
  isAdmin = false,
  onEditProduct,
  onAddProduct,
  onDeleteProduct,
  wishlistIds = [],
  onToggleWishlist,
  reviews = [],
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.category));
    return ['all', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = activeCategory === 'all' || p.category === activeCategory;
      const matchSearch =
        searchQuery.trim() === '' ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const getEditionMade = (p: Product): number => {
    const override = stockOverrides[p.id];
    if (typeof override === 'number') return override;
    return p.editionMade;
  };

  const isSoldOut = (p: Product): boolean => {
    if (p.sizeStock) {
      const sizes = p.sizes || Object.keys(p.sizeStock);
      return sizes.every((s) => {
        const override = stockOverrides[p.id];
        const count = override && typeof override === 'object' && override[s] != null ? override[s] : p.sizeStock![s];
        return count <= 0;
      });
    }
    return getEditionMade(p) >= p.editionTotal;
  };

  const getRemainingUnits = (p: Product): number => {
    if (p.sizeStock) {
      const sizes = p.sizes || Object.keys(p.sizeStock);
      return sizes.reduce((sum, s) => {
        const override = stockOverrides[p.id];
        const count = override && typeof override === 'object' && override[s] != null ? override[s] : p.sizeStock![s];
        return sum + Math.max(0, count || 0);
      }, 0);
    }
    return Math.max(0, p.editionTotal - getEditionMade(p));
  };

  const formatMoney = (amount: number) => {
    return `${currency} ${Math.round(amount).toLocaleString('en-UG')}`;
  };

  return (
    <section id="shop" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono-custom text-xs font-semibold text-[var(--pink)] uppercase tracking-wider">
              Small Batch Shop
            </span>
            {isAdmin && (
              <span className="font-mono-custom text-[10px] bg-indigo-500/20 text-indigo-400 font-bold px-2 py-0.5 rounded-md border border-indigo-500/30">
                Admin Mode
              </span>
            )}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-medium brand-text mt-1">
            The Collection
          </h2>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {isAdmin && onAddProduct && (
            <button
              onClick={onAddProduct}
              className="btn-brand px-4 py-2.5 rounded-full font-mono-custom text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md hover:scale-105 transition-transform"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          )}

          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--steel)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pieces..."
              className="w-full font-body text-sm pl-10 pr-4 py-2.5 rounded-full border-2 border-[var(--rule)] bg-[var(--paper-raised)] text-[var(--ink)] focus:outline-none focus:border-[var(--grape)] transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono-custom text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-2 rounded-full border-2 capitalize transition-all ${
                  activeCategory === cat
                    ? 'border-transparent bg-gradient-brand text-white font-semibold'
                    : 'border-[var(--rule)] text-[var(--steel)] hover:border-[var(--grape)] hover:text-[var(--grape)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-[var(--paper-raised)] rounded-2xl border border-[var(--rule)] space-y-4">
          <p className="font-mono-custom text-sm text-[var(--steel)]">
            No products match your search.
          </p>
          {isAdmin && onAddProduct && (
            <button
              onClick={onAddProduct}
              className="btn-brand px-5 py-2.5 rounded-full font-mono-custom text-xs font-semibold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Product</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((p) => {
            const soldOut = isSoldOut(p);
            const remaining = getRemainingUnits(p);
            const lowStock = !soldOut && remaining > 0 && remaining <= 5;
            const editionMade = getEditionMade(p);
            const mainImg = p.images && p.images.length > 0 ? p.images[0].src : p.image;
            const isWishlisted = wishlistIds.includes(p.id);

            const itemReviews = reviews.filter((r) => r.productId === p.id);
            const avgStar =
              itemReviews.length > 0
                ? (itemReviews.reduce((sum, r) => sum + r.rating, 0) / itemReviews.length).toFixed(1)
                : '5.0';

              return (
                <div
                  key={p.id}
                  className={`relative group bg-[var(--paper-raised)] rounded-2xl overflow-hidden border border-[var(--rule)] flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-[var(--grape)]/10 ${
                    soldOut ? 'opacity-80' : ''
                  }`}
                >
                  {/* Wishlist Toggle Button */}
                  {onToggleWishlist && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(p.id);
                      }}
                      className="absolute bottom-3 right-3 z-20 p-2 rounded-full bg-white/90 dark:bg-slate-900/90 text-rose-500 shadow-md hover:scale-110 transition-transform"
                      title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    >
                      <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                    </button>
                  )}
                {/* Admin Quick Action Buttons Overlay */}
                {isAdmin && (
                  <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditProduct?.(p);
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-full shadow-lg transition-all transform hover:scale-110"
                      title="Edit this product as Admin"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {onDeleteProduct && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Delete "${p.name}"?`)) {
                            onDeleteProduct(p.id);
                          }
                        }}
                        className="bg-rose-600 hover:bg-rose-500 text-white p-2 rounded-full shadow-lg transition-all transform hover:scale-110"
                        title="Delete this product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* Image Media Container */}
                <div
                  onClick={() => onOpenProduct(p.id)}
                  className="relative aspect-square cursor-pointer overflow-hidden bg-[var(--paper)] product-image-zoomable"
                >
                  {mainImg ? (
                    <img
                      src={mainImg}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center p-6 text-white text-center font-display text-lg"
                      style={{
                        background: `radial-gradient(circle at 35% 25%, ${p.accent}dd 0%, transparent 70%), linear-gradient(155deg, ${p.accent}77 0%, ${p.accent} 100%)`,
                      }}
                    >
                      {p.name}
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-3 left-3 bg-[var(--badge-bg)] text-[var(--ink)] font-mono-custom text-xs px-2.5 py-1 rounded-full border border-[var(--rule)] font-medium shadow-xs z-10">
                    {remaining > 0 ? `${remaining} units available` : '0 units available'}
                  </div>

                  {soldOut && (
                    <div className="absolute top-3 right-3 bg-[var(--ink)] text-[var(--paper)] font-mono-custom text-xs font-semibold uppercase px-2.5 py-1 rounded-full shadow-md z-10">
                      Sold out
                    </div>
                  )}

                  {lowStock && !soldOut && !isAdmin && (
                    <div className="absolute top-3 right-3 bg-[var(--iron)] text-white font-mono-custom text-xs font-semibold uppercase px-2.5 py-1 rounded-full shadow-md animate-pulse z-10">
                      Only {remaining} left
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-mono-custom text-xs font-semibold gap-2">
                    <Eye className="w-4 h-4" /> Quick View
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-custom text-[11px] font-bold uppercase tracking-widest text-[var(--pink)]">
                        {p.category}
                      </span>
                      {isAdmin && (
                        <button
                          onClick={() => onEditProduct?.(p)}
                          className="font-mono-custom text-[11px] text-[var(--grape)] hover:underline flex items-center gap-1 font-semibold"
                        >
                          <Edit3 className="w-3 h-3" /> Edit Item
                        </button>
                      )}
                    </div>
                    <h3
                      onClick={() => onOpenProduct(p.id)}
                      className="font-display text-lg font-medium text-[var(--ink)] mt-1 cursor-pointer hover:text-[var(--iron)] transition-colors"
                    >
                      {p.name}
                    </h3>
                    <div className="flex items-center gap-1 font-mono-custom text-xs text-amber-500 mt-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold">{avgStar}</span>
                      <span className="text-[var(--steel)] text-[10px]">({itemReviews.length})</span>
                    </div>
                  </div>

                  {/* Quick Size Selector on Card */}
                  {p.sizes && p.sizes.length > 0 && (
                    <div className="space-y-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-between font-mono-custom text-[10px] text-[var(--steel)] uppercase">
                        <span className="font-bold">Select Size:</span>
                        <button
                          type="button"
                          onClick={() => onOpenProduct(p.id)}
                          className="text-[var(--pink)] hover:underline font-semibold"
                        >
                          Size Guide →
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {p.sizes.map((sz) => {
                          const override = stockOverrides[p.id];
                          const stock =
                            override && typeof override === 'object' && override[sz] != null
                              ? override[sz]
                              : p.sizeStock?.[sz] ?? 0;
                          const szSoldOut = stock <= 0;
                          return (
                            <button
                              key={sz}
                              disabled={szSoldOut}
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart(p.id, sz);
                              }}
                              className={`px-3 py-1 rounded-md text-[11px] font-mono-custom font-bold border transition-all ${
                                szSoldOut
                                  ? 'line-through opacity-30 border-gray-300 text-gray-400 cursor-not-allowed'
                                  : 'bg-[var(--paper)] hover:bg-[var(--grape)] hover:text-white border-[var(--rule)] text-[var(--ink)] hover:border-transparent active:scale-95 shadow-2xs'
                              }`}
                              title={szSoldOut ? `${sz} - Out of stock` : `Add size ${sz} to cart`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[var(--rule)] flex items-center justify-between gap-2">
                    <span className="font-mono-custom text-base font-semibold text-[var(--ink)]">
                      {formatMoney(p.price)}
                    </span>

                    <button
                      disabled={soldOut}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(p.id, null);
                      }}
                      className={`font-mono-custom text-xs px-4 py-2 rounded-full border-2 border-[var(--ink)] font-medium transition-all flex items-center gap-1.5 ${
                        soldOut
                          ? 'opacity-50 cursor-not-allowed border-gray-400 text-gray-400'
                          : 'hover:btn-brand hover:border-transparent'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{soldOut ? 'Sold Out' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

