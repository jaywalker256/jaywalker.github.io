import React from 'react';
import { Product, CartItem } from '../types';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  products: Product[];
  currency: string;
  onUpdateQty: (id: string, size: string | null, delta: number) => void;
  onRemoveItem: (id: string, size: string | null) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  products,
  currency,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const productMap = new Map<string, Product>();
  products.forEach((p) => productMap.set(p.id, p));

  const subtotal = cartItems.reduce((sum, item) => {
    const p = productMap.get(item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);

  const formatMoney = (amount: number) => {
    return `${currency} ${Math.round(amount).toLocaleString('en-UG')}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-fadeIn"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-[var(--paper-raised)] border-l-2 border-[var(--rule)] shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b-2 border-transparent border-gradient-brand flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[var(--iron)]" />
              <h3 className="font-display text-xl font-medium text-[var(--ink)]">Your Cart</h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-[var(--steel)] hover:bg-[var(--rule)] transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 divide-y divide-[var(--rule)]">
            {cartItems.length === 0 ? (
              <div className="text-center py-12 text-[var(--steel)] space-y-3 font-mono-custom text-sm">
                <ShoppingBag className="w-10 h-10 mx-auto text-gray-400" />
                <p>Your cart is empty.</p>
                <p className="text-xs text-[var(--pink)]">Go find something well made.</p>
              </div>
            ) : (
              cartItems.map((item) => {
                const p = productMap.get(item.id);
                if (!p) return null;
                const img = p.images && p.images.length > 0 ? p.images[0].src : p.image;

                return (
                  <div key={`${item.id}-${item.size}`} className="pt-4 first:pt-0 flex gap-4 items-center">
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[var(--paper)] shrink-0 border border-[var(--rule)]">
                      {img ? (
                        <img src={img} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div
                          className="w-full h-full"
                          style={{ background: p.accent }}
                        />
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="font-display text-sm font-medium text-[var(--ink)] truncate">
                        {p.name}
                      </div>
                      {item.size && (
                        <span className="inline-block font-mono-custom text-[11px] text-[var(--pink)] font-semibold uppercase">
                          Size: {item.size}
                        </span>
                      )}

                      <div className="mt-2 flex items-center justify-between">
                        {/* Stepper */}
                        <div className="flex items-center gap-2 border border-[var(--rule)] rounded-full px-2.5 py-1 bg-[var(--paper)]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.size, -1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--rule)] active:scale-90 transition-transform"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono-custom text-xs font-bold w-5 text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.size, 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--rule)] active:scale-90 transition-transform"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id, item.size)}
                          className="p-2 text-[var(--pink)] hover:text-red-600 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Item Total */}
                    <div className="font-mono-custom text-sm font-semibold text-[var(--ink)] self-start">
                      {formatMoney(p.price * item.qty)}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Subtotal */}
          <div className="p-6 border-t border-[var(--rule)] bg-[var(--paper)] space-y-4">
            <div className="flex items-center justify-between font-mono-custom text-base">
              <span className="text-[var(--steel)]">Subtotal</span>
              <span className="font-bold text-[var(--ink)]">{formatMoney(subtotal)}</span>
            </div>

            <button
              disabled={cartItems.length === 0}
              onClick={onProceedToCheckout}
              className="w-full btn-brand font-mono-custom text-sm font-semibold py-3.5 px-6 rounded-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
