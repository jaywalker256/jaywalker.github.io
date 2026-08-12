import React from 'react';
import { ShieldCheck, Plus, LogOut, Package, RefreshCw, MapPin, KeyRound, Sparkles } from 'lucide-react';

interface AdminBarProps {
  isAdmin: boolean;
  onAddProduct: () => void;
  onLogoutAdmin: () => void;
  onResetCatalog?: () => void;
  onOpenPickupPoints?: () => void;
  onChangePassword?: () => void;
  onOpenAboutModal?: () => void;
  onOpenOrders?: () => void;
  unreviewedOrdersCount?: number;
}

export const AdminBar: React.FC<AdminBarProps> = ({
  isAdmin,
  onAddProduct,
  onLogoutAdmin,
  onResetCatalog,
  onOpenPickupPoints,
  onChangePassword,
  onOpenAboutModal,
  onOpenOrders,
  unreviewedOrdersCount = 0,
}) => {
  if (!isAdmin) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-900 via-purple-950 to-slate-900 text-white px-3 sm:px-4 py-2 border-b border-indigo-500/30 shadow-md relative z-30">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-mono-custom">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full font-bold border border-emerald-500/30">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 animate-pulse shrink-0" />
            <span className="whitespace-nowrap">ADMIN ACTIVE</span>
          </span>
          <span className="hidden md:inline text-slate-300">
            Full admin control active across all devices.
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap">
          {onOpenOrders && (
            <button
              type="button"
              onClick={onOpenOrders}
              className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white px-3 py-1.5 rounded-lg font-semibold transition-all shadow-xs relative"
              title="Review & Manage All Customer Orders across all devices"
            >
              <Package className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span>Customer Orders</span>
              {unreviewedOrdersCount > 0 && (
                <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full animate-pulse">
                  {unreviewedOrdersCount} new
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onAddProduct}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white px-3 py-1.5 rounded-lg font-semibold transition-all shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>+ Add Product</span>
          </button>

          {onOpenAboutModal && (
            <button
              type="button"
              onClick={onOpenAboutModal}
              className="flex items-center gap-1.5 bg-purple-700 hover:bg-purple-600 active:scale-95 text-white px-3 py-1.5 rounded-lg font-semibold transition-all shadow-xs"
              title="Edit Workshop Philosophy Cards & Text"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Workshop Cards</span>
            </button>
          )}

          {onOpenPickupPoints && (
            <button
              type="button"
              onClick={onOpenPickupPoints}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white px-3 py-1.5 rounded-lg font-semibold transition-all shadow-xs"
              title="Edit Store Pickup Points & Delivery Locations"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Pickup Points</span>
            </button>
          )}

          {onChangePassword && (
            <button
              type="button"
              onClick={onChangePassword}
              className="flex items-center gap-1.5 bg-purple-900 hover:bg-purple-800 active:scale-95 text-white px-2.5 py-1.5 rounded-lg font-semibold transition-all shadow-xs"
              title="Change Admin Password"
            >
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              <span>Change Password</span>
            </button>
          )}

          {onResetCatalog && (
            <button
              type="button"
              onClick={onResetCatalog}
              className="hidden lg:flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1.5 rounded-lg transition-colors border border-slate-700"
              title="Reset catalog back to initial default items"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset Default Catalog</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLogoutAdmin}
            className="flex items-center gap-1 bg-slate-800 hover:bg-red-900/60 active:scale-95 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg transition-colors border border-slate-700"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Exit</span>
          </button>
        </div>
      </div>
    </div>
  );
};

