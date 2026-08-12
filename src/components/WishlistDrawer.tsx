import React from 'react';
import { Product } from '../types';
import { Heart, X, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistIds: string[];
  products: Product[];
  currency: string;
  onRemoveWishlist: (productId: string) => void;
  onAddToCart: (productId: string, size?: string | null) => void;
  onClearWishlist: () => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  wishlistIds,
  products,
  currency,
  onRemoveWishlist,
  onAddToCart,
  onClearWishlist,
}) => {
  if (!isOpen) return null;

  const productMap = new Map<string, Product>();
  products.forEach((p) => productMap.set(p.id, p));

  const wishlistProducts = wishlistIds
    .map((id) => productMap.get(id))
    .filter((p): p is Product => p !== undefined);

  const formatMoney = (amount: number) => {
    return `${currency} ${Math.round(amount).toLocaleString('en-UG')}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-[var(--paper-raised)] border-l-2 border-[var(--rule)] shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b-2 border-transparent border-gradient-brand flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <h3 className="font-display text-xl font-medium text-[var(--ink)]">
                Wishlist ({wishlistProducts.length})
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-[var(--steel)] hover:bg-[var(--rule)] transition-colors"
              aria-label="Close wishlist"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="p-4 sm:p-6 flex-1 overflow-y-auto space-y-4">
            {wishlistProducts.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <Heart className="w-12 h-12 text-[var(--steel)] opacity-40 mx-auto" />
                <p className="font-display text-lg text-[var(--ink)]">Your wishlist is empty</p>
                <p className="text-xs text-[var(--steel)] font-mono-custom max-w-xs mx-auto">
                  Click the heart icon on any product to save items you love for later.
                </p>
              </div>
            ) : (
              wishlistProducts.map((product) => {
                const img = product.images?.[0]?.src || product.image || '';
                return (
                  <div
                    key={product.id}
                    className="p-3 bg-[var(--paper)] rounded-2xl border border-[var(--rule)] flex gap-3 items-center hover:border-indigo-500/30 transition-all shadow-2xs"
                  >
                    <img
                      src={img}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded-xl border border-[var(--rule)] bg-[var(--paper-raised)] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display font-medium text-sm text-[var(--ink)] truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs font-mono-custom font-bold text-[var(--iron)] mt-0.5">
                        {formatMoney(product.price)}
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const defaultSize = product.sizes?.[0] || null;
                            onAddToCart(product.id, defaultSize);
                            onRemoveWishlist(product.id);
                          }}
                          className="px-3 py-1 bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--grape)] rounded-full font-mono-custom text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>Add to Cart</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveWishlist(product.id)}
                          className="p-1.5 text-rose-500 hover:text-red-700 transition-colors"
                          title="Remove from Wishlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {wishlistProducts.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-[var(--rule)] space-y-3 bg-[var(--paper)]">
              <button
                onClick={onClearWishlist}
                className="w-full font-mono-custom text-xs text-[var(--steel)] hover:text-rose-500 underline text-center"
              >
                Clear all wishlist items
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
