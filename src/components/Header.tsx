import React, { useState } from 'react';
import { ShoppingBag, Sun, Moon, Menu, X, ShieldCheck, Lock, Heart, PackageCheck } from 'lucide-react';

interface HeaderProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  cartCount: number;
  openCart: () => void;
  shopName: string;
  isAdmin?: boolean;
  onOpenAdminAuth?: () => void;
  onLogoutAdmin?: () => void;
  wishlistCount?: number;
  onOpenWishlist?: () => void;
  onOpenOrderLookup?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  toggleTheme,
  cartCount,
  openCart,
  shopName,
  isAdmin = false,
  onOpenAdminAuth,
  onLogoutAdmin,
  wishlistCount = 0,
  onOpenWishlist,
  onOpenOrderLookup,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const closeNav = () => setMobileNavOpen(false);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--header-bg)] border-b-2 border-transparent border-gradient-brand shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between">
        {/* Logo */}
        <a 
          href="#" 
          className="font-display font-bold text-base sm:text-2xl tracking-tight brand-text hover:opacity-90 transition-opacity whitespace-nowrap overflow-hidden text-ellipsis max-w-[220px] sm:max-w-none"
        >
          {shopName}
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 font-mono-custom text-sm tracking-wide">
          <a href="#shop" className="hover:text-[var(--iron)] transition-colors">Shop</a>
          <a href="#about" className="hover:text-[var(--grape)] transition-colors">About</a>
          <a href="#location" className="hover:text-[var(--sky)] transition-colors">Location</a>
          <a href="#faq" className="hover:text-[var(--moss)] transition-colors">FAQ & Contact</a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Admin Toggle Button */}
          {isAdmin ? (
            <button
              onClick={onLogoutAdmin}
              className="flex items-center gap-1.5 font-mono-custom text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition-all"
              title="Click to Exit Admin Mode"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin Mode</span>
            </button>
          ) : (
            <button
              onClick={onOpenAdminAuth}
              className="flex items-center gap-1 font-mono-custom text-xs font-medium px-2.5 py-1.5 rounded-full text-[var(--steel)] hover:text-[var(--ink)] hover:bg-[var(--paper-raised)] transition-all"
              title="Admin Login to edit store"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}

          <button
            onClick={toggleTheme}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[var(--ink)] flex items-center justify-center text-lg hover:bg-[var(--grape)] hover:text-white hover:border-transparent transition-all transform hover:-rotate-12"
            aria-label="Toggle Theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-purple-900" />}
          </button>

          {/* Track Order Button */}
          {onOpenOrderLookup && (
            <button
              onClick={onOpenOrderLookup}
              className="hidden lg:flex items-center gap-1.5 font-mono-custom text-xs font-medium px-3 py-2 rounded-full border border-[var(--rule)] hover:bg-[var(--paper-raised)] transition-all"
              title="Track Order / Receipts"
            >
              <PackageCheck className="w-4 h-4 text-indigo-500" />
              <span>Track Order</span>
            </button>
          )}

          {/* Wishlist Button */}
          {onOpenWishlist && (
            <button
              onClick={onOpenWishlist}
              className="flex items-center gap-1.5 font-mono-custom text-xs font-medium px-3 py-2 rounded-full border border-[var(--rule)] hover:bg-rose-500/10 hover:border-rose-500/30 text-rose-500 transition-all"
              title="Open Wishlist"
            >
              <Heart className="w-4 h-4 fill-rose-500" />
              <span className="hidden sm:inline">Saved</span>
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                {wishlistCount}
              </span>
            </button>
          )}

          <button
            onClick={openCart}
            className="flex items-center gap-2 font-mono-custom text-xs sm:text-sm font-medium px-3.5 py-2 rounded-full border-2 border-[var(--ink)] hover:btn-brand hover:border-transparent transition-all"
            aria-label="Open Shopping Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart</span>
            <span className="ml-0.5 px-2 py-0.5 rounded-full bg-[var(--iron)] text-white text-xs font-bold">
              {cartCount}
            </span>
          </button>

          {/* Mobile Nav Toggle */}
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[var(--ink)] flex items-center justify-center hover:bg-[var(--rule)] transition-colors"
            aria-label="Toggle Mobile Menu"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileNavOpen && (
        <div className="md:hidden bg-[var(--paper-raised)] border-b-2 border-[var(--rule)] px-6 py-4 flex flex-col gap-4 font-mono-custom text-sm">
          <a href="#shop" onClick={closeNav} className="py-2 border-b border-[var(--rule)] hover:text-[var(--iron)]">Shop Collection</a>
          <a href="#about" onClick={closeNav} className="py-2 border-b border-[var(--rule)] hover:text-[var(--grape)]">About Workshop</a>
          <a href="#location" onClick={closeNav} className="py-2 border-b border-[var(--rule)] hover:text-[var(--sky)]">Shop Location</a>
          <a href="#faq" onClick={closeNav} className="py-2 border-b border-[var(--rule)] hover:text-[var(--moss)]">FAQ & Shipping</a>
          
          <div className="pt-2 flex items-center justify-between">
            {isAdmin ? (
              <button
                onClick={() => {
                  closeNav();
                  onLogoutAdmin?.();
                }}
                className="text-xs font-bold text-emerald-400 flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" /> Exit Admin Mode
              </button>
            ) : (
              <button
                onClick={() => {
                  closeNav();
                  onOpenAdminAuth?.();
                }}
                className="text-xs font-medium text-[var(--steel)] flex items-center gap-1.5 hover:text-[var(--ink)]"
              >
                <Lock className="w-4 h-4" /> Admin Login
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

