import React, { useState } from 'react';
import { Order, Product } from '../types';
import { generateAutoCustomerMessage, formatPhoneForWhatsApp } from '../utils/autoMessage';
import { sendCustomerUpdateEmail, getCustomerUpdateMailtoUrl } from '../utils/emailNotifier';
import {
  Search,
  X,
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  Download,
  PhoneCall,
  BellRing,
  Edit3,
  Tag,
  Gift,
  MessageSquare,
  Send,
  Copy,
  Check,
  Sparkles,
  Mail,
  Filter,
  CheckSquare,
  Square,
  DollarSign,
  AlertCircle,
  ShoppingBag,
  FileText,
  User,
  ArrowLeft,
  ChevronRight,
  MapPin,
  Calendar,
} from 'lucide-react';

interface OrderLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
  ordersHistory: Order[];
  currency: string;
  onOpenReceipt: (order: Order) => void;
  onUpdateOrderStatus?: (
    orderId: string,
    status: Order['status'],
    note?: string,
    riderPlate?: string,
    riderName?: string,
    riderPhone?: string
  ) => void;
  onToggleOrderReview?: (
    orderId: string,
    isReviewed: boolean,
    adminNotes?: string
  ) => void;
  isAdmin?: boolean;
  products?: Product[];
}

export const OrderLookupModal: React.FC<OrderLookupModalProps> = ({
  isOpen,
  onClose,
  ordersHistory,
  currency,
  onOpenReceipt,
  onUpdateOrderStatus,
  onToggleOrderReview,
  isAdmin = false,
  products = [],
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [searchedError, setSearchedError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNREVIEWED' | 'PROCESSING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'PROMO'>('ALL');
  
  const [editingStatus, setEditingStatus] = useState<Order['status']>('Out for Delivery');
  const [statusNoteInput, setStatusNoteInput] = useState('');
  const [riderPlateInput, setRiderPlateInput] = useState('');
  const [riderNameInput, setRiderNameInput] = useState('');
  const [riderPhoneInput, setRiderPhoneInput] = useState('');
  const [adminNotesInput, setAdminNotesInput] = useState('');
  const [isManagingStatus, setIsManagingStatus] = useState(false);

  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  if (!isOpen) return null;

  const formatMoney = (amount: number) => {
    return `${currency} ${Math.round(amount).toLocaleString('en-UG')}`;
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedMsgId(id);
      setTimeout(() => setCopiedMsgId(null), 2500);
    });
  };

  const populateOrderState = (order: Order) => {
    setSearchedOrder(order);
    setEditingStatus(order.status || 'Processing');
    setStatusNoteInput(order.statusNote || '');
    setRiderPlateInput(order.riderPlate || '');
    setRiderNameInput(order.riderName || '');
    setRiderPhoneInput(order.riderPhone || '');
    setAdminNotesInput(order.adminNotes || '');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim().toUpperCase();
    setSearchedError(null);
    if (!query) {
      setSearchedOrder(null);
      return;
    }

    const found = ordersHistory.find(
      (o) =>
        o.id.toUpperCase() === query ||
        o.phone.includes(query) ||
        (o.email && o.email.toLowerCase().includes(query.toLowerCase())) ||
        o.name.toLowerCase().includes(query.toLowerCase()) ||
        (o.promoCodeApplied && o.promoCodeApplied.toUpperCase().includes(query))
    );

    if (found) {
      populateOrderState(found);
    } else {
      setSearchedOrder(null);
      setSearchedError(`No order found matching "${searchQuery}". Search by Order ID, Customer Name, Phone, or Promo Code.`);
    }
  };

  const handleQuickToggleReview = (e: React.MouseEvent, order: Order) => {
    e.stopPropagation();
    const nextReviewed = !order.isReviewed;
    if (onToggleOrderReview) {
      onToggleOrderReview(order.id, nextReviewed, order.adminNotes);
    }
    if (searchedOrder && searchedOrder.id === order.id) {
      setSearchedOrder({
        ...searchedOrder,
        isReviewed: nextReviewed,
        reviewedAt: nextReviewed ? new Date().toISOString() : undefined,
        reviewedBy: nextReviewed ? 'Store Admin' : undefined,
      });
    }
  };

  const handleSaveAdminNotes = () => {
    if (searchedOrder && onToggleOrderReview) {
      onToggleOrderReview(searchedOrder.id, true, adminNotesInput);
      setSearchedOrder({
        ...searchedOrder,
        isReviewed: true,
        reviewedAt: new Date().toISOString(),
        reviewedBy: 'Store Admin',
        adminNotes: adminNotesInput,
      });
    }
  };

  const handleStatusChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchedOrder && onUpdateOrderStatus) {
      onUpdateOrderStatus(
        searchedOrder.id,
        editingStatus,
        statusNoteInput,
        riderPlateInput,
        riderNameInput,
        riderPhoneInput
      );

      const autoMsg = generateAutoCustomerMessage(
        searchedOrder.id,
        searchedOrder.name,
        editingStatus,
        statusNoteInput,
        riderPlateInput,
        riderNameInput,
        riderPhoneInput,
        searchedOrder.address || searchedOrder.deliveryLabel
      );

      const newMsgRecord = {
        id: `MSG-${Date.now().toString(36).toUpperCase()}`,
        timestamp: new Date().toISOString(),
        status: editingStatus,
        title: autoMsg.title,
        message: autoMsg.message,
        sender: 'Store Admin' as const,
        riderName: riderNameInput,
        riderPlate: riderPlateInput,
        riderPhone: riderPhoneInput,
        note: statusNoteInput,
      };

      const existingMsgs = searchedOrder.updatesHistory || [];

      if (searchedOrder.email) {
        sendCustomerUpdateEmail(
          searchedOrder.email,
          searchedOrder.name,
          autoMsg.title,
          autoMsg.message,
          searchedOrder.id
        );
      }

      setSearchedOrder({
        ...searchedOrder,
        status: editingStatus,
        statusNote: statusNoteInput,
        riderPlate: riderPlateInput,
        riderName: riderNameInput,
        riderPhone: riderPhoneInput,
        statusUpdatedAt: new Date().toISOString(),
        updatesHistory: [newMsgRecord, ...existingMsgs],
      });
      setIsManagingStatus(false);
    }
  };

  // Metrics across all orders
  const unreviewedCount = ordersHistory.filter((o) => !o.isReviewed).length;
  const totalRevenue = ordersHistory.reduce((sum, o) => sum + o.total, 0);
  const promoOrders = ordersHistory.filter((o) => !!o.promoCodeApplied);
  const totalPromoDiscounts = promoOrders.reduce((sum, o) => sum + (o.discountAmount || 0), 0);

  // Filtered orders list for Admin Portal
  const filteredOrders = ordersHistory.filter((o) => {
    // Search query matching
    const matchesSearch = searchQuery.trim() === '' ||
      o.id.toUpperCase().includes(searchQuery.trim().toUpperCase()) ||
      o.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      o.phone.includes(searchQuery.trim()) ||
      (o.email && o.email.toLowerCase().includes(searchQuery.trim().toLowerCase())) ||
      (o.promoCodeApplied && o.promoCodeApplied.toUpperCase().includes(searchQuery.trim().toUpperCase()));

    if (!matchesSearch) return false;

    if (statusFilter === 'UNREVIEWED') return !o.isReviewed;
    if (statusFilter === 'PROCESSING') return o.status === 'Processing' || !o.status;
    if (statusFilter === 'OUT_FOR_DELIVERY') return o.status === 'Out for Delivery' || o.status === 'Dispatched';
    if (statusFilter === 'DELIVERED') return o.status === 'Delivered';
    if (statusFilter === 'PROMO') return !!o.promoCodeApplied;

    return true;
  });

  const currentStatus = searchedOrder?.status || 'Processing';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative bg-[var(--paper-raised)] w-full ${
          isAdmin ? 'max-w-4xl' : 'max-w-xl'
        } rounded-2xl p-4 sm:p-6 border border-[var(--rule)] shadow-2xl my-auto space-y-4 max-h-[92vh] overflow-y-auto transition-all`}
      >
        {/* Top Portal Header */}
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/10 text-indigo-600 rounded-xl border border-indigo-500/20">
              <PackageCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-mono-custom font-bold text-base sm:text-lg text-[var(--ink)] flex items-center gap-2">
                <span>{isAdmin ? 'Admin Orders Review Portal' : 'Track Order & Status'}</span>
                {isAdmin && (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-sans font-bold uppercase tracking-wider border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Cloud Synced
                  </span>
                )}
              </h3>
              <p className="text-xs text-[var(--steel)]">
                {isAdmin
                  ? 'Review, verify & manage customer orders syncing live across all devices'
                  : 'Enter your Order ID or phone number to check live delivery progress'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--steel)] hover:text-[var(--ink)] hover:bg-[var(--paper)] rounded-xl transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ADMIN OVERVIEW METRICS BAR */}
        {isAdmin && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono-custom">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl space-y-0.5">
              <span className="text-[10px] text-indigo-700 dark:text-indigo-300 uppercase font-bold block">
                Total Orders
              </span>
              <span className="text-base font-black text-indigo-950 dark:text-indigo-100">
                {ordersHistory.length}
              </span>
            </div>

            <div className={`p-2.5 border rounded-xl space-y-0.5 transition-all ${
              unreviewedCount > 0
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-900 dark:text-amber-200 animate-pulse'
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-900 dark:text-emerald-200'
            }`}>
              <span className="text-[10px] uppercase font-bold flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Needs Review
              </span>
              <span className="text-base font-black">
                {unreviewedCount} {unreviewedCount === 1 ? 'order' : 'orders'}
              </span>
            </div>

            <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl space-y-0.5">
              <span className="text-[10px] text-purple-700 dark:text-purple-300 uppercase font-bold block">
                Gross Revenue
              </span>
              <span className="text-sm font-black text-purple-950 dark:text-purple-100">
                {formatMoney(totalRevenue)}
              </span>
            </div>

            <div className="p-2.5 bg-slate-500/10 border border-slate-500/20 rounded-xl space-y-0.5">
              <span className="text-[10px] text-[var(--steel)] uppercase font-bold block">
                Promo Discounts
              </span>
              <span className="text-sm font-black text-[var(--ink)]">
                {formatMoney(totalPromoDiscounts)}
              </span>
            </div>
          </div>
        )}

        {/* SEARCH FORM */}
        <form onSubmit={handleSearch} className="space-y-2">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAdmin
                  ? 'Filter by Order ID, Name, Phone, Email, or Promo Code...'
                  : 'Enter Order ID (e.g. JWS-892A), Phone, or Email'
              }
              className="w-full bg-[var(--paper)] border border-[var(--rule)] focus:border-indigo-600 rounded-xl px-3.5 py-2.5 pr-10 text-xs font-mono text-[var(--ink)] placeholder:text-[var(--steel)] focus:outline-hidden transition-colors shadow-2xs"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

          {searchedError && (
            <div className="p-2.5 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-300 rounded-xl text-xs flex items-center gap-2 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{searchedError}</span>
            </div>
          )}
        </form>

        {/* ADMIN STATUS FILTER TABS */}
        {isAdmin && !searchedOrder && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] font-mono-custom border-b border-[var(--rule)] scrollbar-none">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition-all ${
                statusFilter === 'ALL'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-[var(--paper)] text-[var(--steel)] hover:bg-[var(--paper-raised)]'
              }`}
            >
              All Orders ({ordersHistory.length})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('UNREVIEWED')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                statusFilter === 'UNREVIEWED'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : unreviewedCount > 0
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/30'
                  : 'bg-[var(--paper)] text-[var(--steel)] hover:bg-[var(--paper-raised)]'
              }`}
            >
              <span>Needs Review</span>
              {unreviewedCount > 0 && (
                <span className="bg-amber-400 text-slate-950 font-black text-[9px] px-1.5 py-0.2 rounded-full">
                  {unreviewedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('PROCESSING')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition-all ${
                statusFilter === 'PROCESSING'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-[var(--paper)] text-[var(--steel)] hover:bg-[var(--paper-raised)]'
              }`}
            >
              Processing ({ordersHistory.filter((o) => o.status === 'Processing' || !o.status).length})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('OUT_FOR_DELIVERY')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition-all ${
                statusFilter === 'OUT_FOR_DELIVERY'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-[var(--paper)] text-[var(--steel)] hover:bg-[var(--paper-raised)]'
              }`}
            >
              En Route ({ordersHistory.filter((o) => o.status === 'Out for Delivery' || o.status === 'Dispatched').length})
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter('DELIVERED')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition-all ${
                statusFilter === 'DELIVERED'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-[var(--paper)] text-[var(--steel)] hover:bg-[var(--paper-raised)]'
              }`}
            >
              Delivered ({ordersHistory.filter((o) => o.status === 'Delivered').length})
            </button>

            {promoOrders.length > 0 && (
              <button
                type="button"
                onClick={() => setStatusFilter('PROMO')}
                className={`px-3 py-1.5 rounded-lg font-bold shrink-0 transition-all flex items-center gap-1 ${
                  statusFilter === 'PROMO'
                    ? 'bg-purple-600 text-white shadow-2xs'
                    : 'bg-purple-500/10 text-purple-700 border border-purple-500/20'
                }`}
              >
                <Tag className="w-3 h-3" />
                <span>Promo Orders ({promoOrders.length})</span>
              </button>
            )}
          </div>
        )}

        {/* ACTIVE SEARCHED / SELECTED ORDER DETAIL VIEW */}
        {searchedOrder ? (
          <div className="space-y-4 animate-fadeIn">
            {/* Top Back & Admin Controls */}
            <div className="flex items-center justify-between gap-2 flex-wrap pb-1 border-b border-[var(--rule)]">
              <button
                type="button"
                onClick={() => setSearchedOrder(null)}
                className="inline-flex items-center gap-1 text-xs text-indigo-600 font-bold hover:underline"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Orders List
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-indigo-600">
                  {searchedOrder.id}
                </span>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={(e) => handleQuickToggleReview(e, searchedOrder)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                      searchedOrder.isReviewed
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-amber-500/20 text-amber-800 border border-amber-500/40 hover:bg-amber-500/30'
                    }`}
                  >
                    {searchedOrder.isReviewed ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Reviewed & Verified
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5" /> Mark as Reviewed
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* ADMIN REVIEW & VERIFICATION BANNER */}
            {isAdmin && (
              <div className="p-3.5 bg-slate-900 text-white rounded-xl space-y-3 shadow-md border border-indigo-500/30">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="font-mono font-bold text-xs uppercase tracking-wider text-slate-200">
                      Admin Order Review Status
                    </span>
                  </div>
                  {searchedOrder.reviewedAt && (
                    <span className="text-[10px] font-mono text-slate-400">
                      Reviewed on {new Date(searchedOrder.reviewedAt).toLocaleString()} by {searchedOrder.reviewedBy || 'Admin'}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-slate-300 block">
                    Internal Admin Review Notes:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={adminNotesInput}
                      onChange={(e) => setAdminNotesInput(e.target.value)}
                      placeholder="e.g. Verified payment ref MM-8912; items packed in canvas bag..."
                      className="flex-1 bg-slate-800 border border-slate-700 text-xs font-mono px-3 py-1.5 rounded-lg text-white placeholder:text-slate-500 focus:outline-hidden focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleSaveAdminNotes}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold rounded-lg shrink-0 transition-colors"
                    >
                      Save Notes
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* CUSTOMER CONTACT & DELIVERY DETAILS CARD */}
            <div className="p-3.5 bg-[var(--paper)] rounded-xl border border-[var(--rule)] space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold font-mono text-[11px] uppercase text-[var(--steel)] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-600" />
                  Customer & Shipping Info
                </span>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 rounded font-mono font-bold text-[10px]">
                  Placed: {new Date(searchedOrder.placedAt).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[var(--steel)]">Customer Name:</span>{' '}
                  <strong className="text-[var(--ink)]">{searchedOrder.name}</strong>
                </div>
                <div>
                  <span className="text-[var(--steel)]">Phone Number:</span>{' '}
                  <strong className="text-[var(--ink)] font-mono">{searchedOrder.phone}</strong>
                </div>
                {searchedOrder.email && (
                  <div>
                    <span className="text-[var(--steel)]">Email:</span>{' '}
                    <strong className="text-[var(--ink)] font-mono">{searchedOrder.email}</strong>
                  </div>
                )}
                <div>
                  <span className="text-[var(--steel)]">Delivery Option:</span>{' '}
                  <strong className="text-[var(--ink)]">{searchedOrder.deliveryLabel}</strong>
                </div>
              </div>

              <div className="pt-1 border-t border-[var(--rule)] space-y-1">
                <div className="flex items-start gap-1.5 text-[11px] text-[var(--ink)]">
                  <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Delivery Address:</strong> {searchedOrder.address || searchedOrder.deliveryLabel}
                  </span>
                </div>
                {searchedOrder.note && (
                  <div className="p-2 bg-indigo-500/10 rounded-lg text-[11px] text-[var(--ink)] font-medium italic">
                    📝 <strong>Customer Order Note:</strong> "{searchedOrder.note}"
                  </div>
                )}
              </div>

              {/* Quick Communication Buttons for Admin */}
              {isAdmin && (
                <div className="flex items-center gap-2 pt-2 border-t border-[var(--rule)] flex-wrap">
                  {searchedOrder.phone && (
                    <>
                      <a
                        href={`tel:${searchedOrder.phone}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-700 text-white rounded font-bold hover:bg-emerald-800 text-[10px] transition-colors shadow-2xs"
                        title="Call Customer Directly"
                      >
                        <PhoneCall className="w-3 h-3" /> Call
                      </a>
                      <a
                        href={`https://wa.me/${formatPhoneForWhatsApp(searchedOrder.phone)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 text-[10px] transition-colors shadow-2xs"
                        title="Open WhatsApp Chat"
                      >
                        <MessageSquare className="w-3 h-3" /> WhatsApp
                      </a>
                    </>
                  )}
                  {searchedOrder.email && (
                    <a
                      href={`mailto:${searchedOrder.email}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-600 text-white rounded font-bold hover:bg-purple-700 text-[10px] transition-colors shadow-2xs"
                      title="Send Email"
                    >
                      <Mail className="w-3 h-3" /> Email
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => copyToClipboard(searchedOrder.address || searchedOrder.deliveryLabel, 'addr-copy')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--paper-raised)] text-[var(--steel)] border border-[var(--rule)] rounded font-semibold hover:text-[var(--ink)] text-[10px]"
                  >
                    {copiedMsgId === 'addr-copy' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>Copy Address</span>
                  </button>
                </div>
              )}
            </div>

            {/* PURCHASED ITEMS BREAKDOWN */}
            <div className="p-3.5 bg-[var(--paper)] rounded-xl border border-[var(--rule)] space-y-2">
              <div className="flex items-center justify-between border-b border-[var(--rule)] pb-1.5">
                <span className="font-bold font-mono text-[11px] uppercase text-[var(--steel)] flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-indigo-600" />
                  Purchased Items Breakdown ({searchedOrder.items.length})
                </span>
                <span className="font-mono text-xs font-bold text-[var(--ink)]">
                  {formatMoney(searchedOrder.subtotal)}
                </span>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {searchedOrder.items.map((item, idx) => {
                  const matchingProd = products.find((p) => p.id === item.id);
                  const thumbSrc = matchingProd?.images?.[0]?.src || matchingProd?.image;

                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 bg-[var(--paper-raised)] rounded-lg text-xs border border-[var(--rule)]"
                    >
                      <div className="flex items-center gap-2.5">
                        {thumbSrc ? (
                          <img
                            src={thumbSrc}
                            alt={item.name}
                            className="w-10 h-10 object-cover rounded-md border border-[var(--rule)] shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-indigo-500/10 rounded-md flex items-center justify-center shrink-0">
                            <ShoppingBag className="w-5 h-5 text-indigo-600" />
                          </div>
                        )}
                        <div>
                          <strong className="text-[var(--ink)] font-semibold block leading-tight">
                            {item.name}
                          </strong>
                          <div className="text-[10px] text-[var(--steel)] flex items-center gap-2 mt-0.5">
                            {item.size && (
                              <span className="px-1.5 py-0.2 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-mono font-bold rounded">
                                Size: {item.size}
                              </span>
                            )}
                            <span>Qty: {item.qty}</span>
                            <span>@{formatMoney(item.unitPrice)}</span>
                          </div>
                        </div>
                      </div>

                      <span className="font-mono font-bold text-[var(--ink)] shrink-0">
                        {formatMoney(item.lineTotal)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ADMIN EDIT / UPDATE FULFILLMENT STATUS */}
            {isAdmin && (
              <div className="p-3.5 bg-indigo-500/10 dark:bg-indigo-950/30 border-2 border-indigo-500/30 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 uppercase font-mono flex items-center gap-1.5">
                    <Edit3 className="w-4 h-4 text-indigo-600" />
                    <span>Manage Order Status & Courier Dispatch</span>
                  </span>
                  {!isManagingStatus && (
                    <button
                      type="button"
                      onClick={() => setIsManagingStatus(true)}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-2xs"
                    >
                      Update Fulfillment Status
                    </button>
                  )}
                </div>

                {isManagingStatus && (
                  <form onSubmit={handleStatusChangeSubmit} className="space-y-3 pt-2 border-t border-indigo-500/20 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] uppercase font-bold text-[var(--steel)] block mb-1">
                          Select Order Status:
                        </label>
                        <select
                          value={editingStatus}
                          onChange={(e) => setEditingStatus(e.target.value as Order['status'])}
                          className="w-full bg-[var(--paper)] border border-indigo-500/40 rounded-lg p-2 font-mono text-xs text-[var(--ink)] font-bold"
                        >
                          <option value="Processing">1. Processing / Preparing</option>
                          <option value="Dispatched">2. Dispatched to Courier</option>
                          <option value="Out for Delivery">3. Out for Delivery Now</option>
                          <option value="Delivered">4. Delivered & Handed Over</option>
                          <option value="Cancelled">5. Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] uppercase font-bold text-[var(--steel)] block mb-1">
                          Dispatch / Note to Customer:
                        </label>
                        <input
                          type="text"
                          value={statusNoteInput}
                          onChange={(e) => setStatusNoteInput(e.target.value)}
                          placeholder="e.g. Courier is heading via Entebbe Road"
                          className="w-full bg-[var(--paper)] border border-indigo-500/40 rounded-lg p-2 font-mono text-xs text-[var(--ink)]"
                        />
                      </div>
                    </div>

                    {/* Rider Details inputs */}
                    <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-lg space-y-2">
                      <span className="text-[10px] font-bold text-amber-900 dark:text-amber-200 uppercase font-mono block">
                        🛵 Courier Driver / Boda Rider Details (Optional):
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={riderPlateInput}
                          onChange={(e) => setRiderPlateInput(e.target.value)}
                          placeholder="Plate (e.g. UBF 901X)"
                          className="bg-[var(--paper)] border border-amber-500/40 rounded p-1.5 font-mono text-xs"
                        />
                        <input
                          type="text"
                          value={riderNameInput}
                          onChange={(e) => setRiderNameInput(e.target.value)}
                          placeholder="Driver Name"
                          className="bg-[var(--paper)] border border-amber-500/40 rounded p-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={riderPhoneInput}
                          onChange={(e) => setRiderPhoneInput(e.target.value)}
                          placeholder="Rider Phone"
                          className="bg-[var(--paper)] border border-amber-500/40 rounded p-1.5 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsManagingStatus(false)}
                        className="px-3 py-1.5 text-[11px] text-[var(--steel)] hover:underline"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-2xs"
                      >
                        Save & Sync Status Update
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* LIVE FULFILLMENT TIMELINE */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase text-[var(--steel)] block font-mono">
                Fulfillment Progress
              </span>
              <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                <div
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                    ['Processing', 'Dispatched', 'Out for Delivery', 'Delivered'].includes(currentStatus)
                      ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30 font-bold'
                      : 'bg-slate-100 text-slate-400 border-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="leading-tight">1. Received</span>
                </div>

                <div
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                    ['Processing', 'Dispatched', 'Out for Delivery', 'Delivered'].includes(currentStatus)
                      ? 'bg-indigo-500/10 text-indigo-700 border-indigo-500/30 font-bold'
                      : 'bg-slate-100 text-slate-400 border-slate-200'
                  }`}
                >
                  <Clock className={`w-3.5 h-3.5 ${currentStatus === 'Processing' ? 'animate-spin text-indigo-600' : ''}`} />
                  <span className="leading-tight">2. Preparing</span>
                </div>

                <div
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                    currentStatus === 'Out for Delivery' || currentStatus === 'Dispatched'
                      ? 'bg-amber-500/20 text-amber-800 border-amber-500/50 font-bold animate-pulse'
                      : currentStatus === 'Delivered'
                      ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30 font-bold'
                      : 'bg-slate-100 text-slate-400 border-slate-200'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span className="leading-tight">3. En Route</span>
                </div>

                <div
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                    currentStatus === 'Delivered'
                      ? 'bg-emerald-500/20 text-emerald-800 border-emerald-500/50 font-bold'
                      : 'bg-slate-100 text-slate-400 border-slate-200'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="leading-tight">4. Delivered</span>
                </div>
              </div>
            </div>

            {/* AUTOMATED CUSTOMER MESSAGES HISTORY */}
            <div className="p-3.5 bg-indigo-500/5 dark:bg-indigo-950/20 border border-indigo-500/20 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-[var(--ink)] flex items-center gap-1.5 font-mono">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  <span>Automated Customer Dispatch Messages</span>
                </span>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono font-semibold bg-indigo-50 dark:bg-indigo-900/50 px-2 py-0.5 rounded-md border border-indigo-200/50">
                  Customer Live Feed
                </span>
              </div>

              {searchedOrder.updatesHistory && searchedOrder.updatesHistory.length > 0 ? (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {searchedOrder.updatesHistory.map((msg, idx) => {
                    const isLatest = idx === 0;
                    const formattedWaPhone = formatPhoneForWhatsApp(searchedOrder.phone);
                    const isCopied = copiedMsgId === msg.id;

                    return (
                      <div
                        key={msg.id || idx}
                        className={`p-3 rounded-xl border text-xs space-y-2 transition-all ${
                          isLatest
                            ? 'bg-indigo-500/10 dark:bg-indigo-950/40 border-indigo-500/40 shadow-xs'
                            : 'bg-[var(--paper)] border-[var(--rule)] opacity-90'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-indigo-700 dark:text-indigo-300 text-[11px] flex items-center gap-1 font-mono">
                              <BellRing className="w-3 h-3 text-indigo-500" /> {msg.title}
                            </span>
                            {isLatest && (
                              <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded text-[9px] font-bold uppercase tracking-wider">
                                Latest
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-[var(--steel)]">
                            {new Date(msg.timestamp).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <p className="text-[11px] text-[var(--ink)] leading-relaxed font-sans bg-white/60 dark:bg-slate-900/60 p-2 rounded-lg border border-indigo-100/50">
                          {msg.message}
                        </p>

                        {/* Dispatch communication triggers for Admin */}
                        {isAdmin && searchedOrder.phone && (
                          <div className="flex items-center justify-between pt-1 border-t border-indigo-500/20 text-[10px] gap-2 flex-wrap">
                            <span className="text-[10px] text-[var(--steel)] flex items-center gap-1">
                              <Send className="w-3 h-3 text-indigo-500" /> Dispatch message:
                            </span>
                            <div className="flex items-center gap-1.5">
                              <a
                                href={`https://wa.me/${formattedWaPhone}?text=${encodeURIComponent(msg.message)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 transition-colors"
                              >
                                <MessageSquare className="w-3 h-3" /> WhatsApp
                              </a>
                              <a
                                href={`sms:${searchedOrder.phone}?body=${encodeURIComponent(msg.message)}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition-colors"
                              >
                                <Send className="w-3 h-3" /> SMS
                              </a>
                              {searchedOrder.email && (
                                <a
                                  href={getCustomerUpdateMailtoUrl(searchedOrder.email, msg.title, msg.message, searchedOrder.id)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-600 text-white rounded font-bold hover:bg-purple-700 transition-colors"
                                >
                                  <Mail className="w-3 h-3" /> Email
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => copyToClipboard(msg.message, msg.id)}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-slate-200 dark:bg-slate-700 text-[var(--ink)] rounded font-semibold hover:bg-slate-300 transition-colors"
                              >
                                {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                <span>Copy</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-3 bg-[var(--paper)] rounded-xl text-xs text-[var(--steel)] font-mono text-center">
                  No previous dispatch logs recorded for this order yet.
                </div>
              )}
            </div>

            {/* ORDER FINANCIAL TOTALS & RECEIPT BUTTON */}
            <div className="space-y-1.5 text-[var(--steel)] pt-2 border-t border-[var(--rule)] text-xs font-mono">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span className="text-[var(--ink)] font-bold">{formatMoney(searchedOrder.subtotal)}</span>
              </div>
              {searchedOrder.discountAmount && searchedOrder.discountAmount > 0 ? (
                <div className="flex justify-between text-purple-600 font-bold">
                  <span>Discount ({searchedOrder.promoCodeApplied}):</span>
                  <span>-{formatMoney(searchedOrder.discountAmount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span>Delivery Fee:</span>
                <span className="text-[var(--ink)] font-bold">{formatMoney(searchedOrder.deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-black text-sm text-[var(--ink)] pt-1.5 border-t border-[var(--rule)]">
                <span>Final Paid Total:</span>
                <span className="text-[var(--iron)]">{formatMoney(searchedOrder.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onOpenReceipt(searchedOrder);
                onClose();
              }}
              className="w-full btn-brand py-2.5 rounded-xl font-mono-custom text-xs font-semibold flex items-center justify-center gap-2 shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span>View & Download Official PDF Receipt</span>
            </button>
          </div>
        ) : (
          /* ORDERS LIST VIEW (FILTERABLE FOR ADMIN OR USER) */
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-mono-custom font-bold uppercase text-[var(--steel)]">
                {isAdmin ? `All Synced Customer Orders (${filteredOrders.length})` : `Recent Orders (${filteredOrders.length})`}
              </span>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--steel)] font-mono-custom bg-[var(--paper)] rounded-2xl border border-[var(--rule)] space-y-1">
                <Clock className="w-8 h-8 text-[var(--steel)] opacity-40 mx-auto" />
                <p>No customer orders match the selected filter criteria.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                {filteredOrders.map((order) => {
                  const status = order.status || 'Processing';
                  const isReviewed = order.isReviewed ?? false;

                  return (
                    <div
                      key={order.id}
                      onClick={() => populateOrderState(order)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isAdmin && !isReviewed
                          ? 'bg-amber-500/10 dark:bg-amber-950/20 border-amber-500/30 hover:border-amber-500/60'
                          : 'bg-[var(--paper)] hover:bg-[var(--paper-raised)] border-[var(--rule)] hover:border-indigo-500/40'
                      }`}
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-indigo-600">
                            {order.id}
                          </span>

                          {/* Review status badge for admin */}
                          {isAdmin && (
                            <span
                              className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 ${
                                isReviewed
                                  ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                                  : 'bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/40 animate-pulse'
                              }`}
                            >
                              {isReviewed ? (
                                <>
                                  <Check className="w-2.5 h-2.5" /> Reviewed
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-2.5 h-2.5" /> Unreviewed
                                </>
                              )}
                            </span>
                          )}

                          {/* Status Badge */}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              status === 'Out for Delivery' || status === 'Dispatched'
                                ? 'bg-amber-500/20 text-amber-800 border border-amber-500/40'
                                : status === 'Delivered'
                                ? 'bg-emerald-500/20 text-emerald-800'
                                : 'bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {status === 'Out for Delivery' ? '🚚 OUT FOR DELIVERY' : status}
                          </span>

                          {order.promoCodeApplied && (
                            <span className="px-1.5 py-0.2 bg-purple-100 text-purple-800 border border-purple-300 rounded text-[9px] font-bold font-mono flex items-center gap-1">
                              <Tag className="w-2.5 h-2.5" />
                              {order.promoCodeApplied}
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-[var(--steel)] truncate">
                          <strong className="text-[var(--ink)]">{order.name}</strong> ({order.phone}) ·{' '}
                          {new Date(order.placedAt).toLocaleDateString()} · {order.deliveryLabel}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--rule)]">
                        <div className="text-left sm:text-right">
                          <div className="font-mono text-xs font-bold text-[var(--ink)]">
                            {formatMoney(order.total)}
                          </div>
                          <div className="text-[10px] text-[var(--steel)]">
                            {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={(e) => handleQuickToggleReview(e, order)}
                              className={`p-1.5 rounded-lg text-xs font-mono transition-all ${
                                isReviewed
                                  ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                                  : 'bg-amber-500 text-slate-950 font-bold hover:bg-amber-400'
                              }`}
                              title={isReviewed ? 'Mark Unreviewed' : 'Quick Review & Verify'}
                            >
                              {isReviewed ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                            </button>
                          )}

                          <span className="px-2 py-1 bg-indigo-600 text-white rounded-lg text-[10px] font-mono font-bold flex items-center gap-1">
                            Review <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
