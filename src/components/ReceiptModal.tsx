import React, { useRef, useState } from 'react';
import { Order } from '../types';
import { CheckCircle2, Printer, X, ShoppingBag, Download, Loader2, Mail, BellRing } from 'lucide-react';
import { getOrderMailtoUrl, BUSINESS_EMAIL } from '../utils/emailNotifier';
import { downloadReceiptPDF, printReceiptPDF } from '../utils/pdfGenerator';

interface ReceiptModalProps {
  order: Order | null;
  currency: string;
  shopName: string;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  currency,
  shopName,
  onClose,
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!order) return null;

  const formatMoney = (amount: number) => {
    return `${currency} ${Math.round(amount).toLocaleString('en-UG')}`;
  };

  const handlePrint = () => {
    try {
      printReceiptPDF(order, shopName, currency);
    } catch (e) {
      console.warn('PDF print fallback to window.print', e);
      window.print();
    }
  };

  const handleDownloadPDF = () => {
    setIsGeneratingPdf(true);
    try {
      downloadReceiptPDF(order, shopName, currency);
    } catch (err) {
      console.error('Failed to generate PDF:', err);
    } finally {
      setTimeout(() => setIsGeneratingPdf(false), 300);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
    >
      <div
        ref={receiptRef}
        onClick={(e) => e.stopPropagation()}
        className="printable-receipt relative bg-[var(--paper-raised)] w-full max-w-md rounded-2xl p-5 sm:p-8 border border-[var(--rule)] shadow-2xl space-y-5 my-auto max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="no-print absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[var(--steel)] hover:bg-[var(--rule)] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Confirmation Icon Header */}
        <div className="text-center space-y-2">
          <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500" />
          <h3 className="font-display text-2xl font-medium text-[var(--ink)]">
            {order.isPaid ? 'Payment Confirmed' : 'Order Received'}
          </h3>
          <p className="font-mono-custom text-xs text-[var(--steel)]">
            Thank you for ordering from {shopName}!
          </p>
        </div>

        {/* Meta details */}
        <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--rule)] font-mono-custom text-xs space-y-1.5 text-[var(--steel)]">
          <div className="flex justify-between font-bold text-[var(--ink)]">
            <span>Order ID:</span>
            <span>{order.id}</span>
          </div>
          <div className="flex justify-between">
            <span>Payment Method:</span>
            <span className="font-semibold text-[var(--ink)]">{order.paymentMethod || 'Pay on Delivery'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Payment Status:</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                order.isPaid
                  ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-600 border border-amber-500/30'
              }`}
            >
              {order.isPaid ? 'PAID ONLINE' : 'PAY ON DELIVERY'}
            </span>
          </div>
          <div className="flex justify-between items-center pt-1 border-t border-[var(--rule)]">
            <span>Delivery Status:</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                order.status === 'Out for Delivery'
                  ? 'bg-amber-500/20 text-amber-800 border border-amber-500/40 animate-pulse'
                  : order.status === 'Delivered'
                  ? 'bg-emerald-500/20 text-emerald-800 border border-emerald-500/30'
                  : 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/30'
              }`}
            >
              {order.status === 'Out for Delivery' ? '🚚 OUT FOR DELIVERY' : (order.status || 'Processing')}
            </span>
          </div>
          {order.riderPlate && (
            <div className="flex justify-between items-center pt-1">
              <span>Rider Plate:</span>
              <span className="px-2 py-0.5 bg-yellow-400 text-slate-950 border border-slate-900 rounded font-mono font-black text-[10px]">
                {order.riderPlate} {order.riderName ? `(${order.riderName})` : ''}
              </span>
            </div>
          )}
          {order.promoCodeApplied && (
            <div className="flex justify-between items-center text-purple-700 font-semibold pt-0.5">
              <span>Promo Code Used:</span>
              <span className="px-2 py-0.5 bg-purple-100 text-purple-900 border border-purple-300 rounded font-mono font-bold text-[10px] uppercase">
                {order.promoCodeApplied} (-{formatMoney(order.discountAmount || 0)})
              </span>
            </div>
          )}
          {order.paymentTxRef && (
            <div className="flex justify-between">
              <span>Tx Reference:</span>
              <span className="font-mono text-[11px] text-indigo-600 font-semibold">{order.paymentTxRef}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Date:</span>
            <span>{new Date(order.placedAt).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Customer:</span>
            <span>{order.name}</span>
          </div>
          <div className="flex justify-between">
            <span>Phone / Email:</span>
            <span>{order.phone || order.email}</span>
          </div>
          {order.address && (
            <div className="flex justify-between">
              <span>Address:</span>
              <span className="truncate max-w-[200px]">{order.address}</span>
            </div>
          )}
        </div>

        {/* Items List */}
        <div className="space-y-3">
          <span className="font-mono-custom text-xs font-bold uppercase tracking-wider text-[var(--steel)] flex items-center gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5" /> Purchased Items
          </span>

          <div className="divide-y divide-[var(--rule)] font-mono-custom text-xs">
            {order.items.map((item, idx) => (
              <div key={idx} className="py-2.5 flex justify-between items-center">
                <div>
                  <div className="font-bold text-[var(--ink)]">{item.name}</div>
                  <div className="text-[11px] text-[var(--steel)]">
                    Qty: {item.qty} {item.size ? `· Size: ${item.size}` : ''}
                  </div>
                </div>
                <div className="font-bold text-[var(--ink)]">
                  {formatMoney(item.lineTotal)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Automated Customer Update Messages Log */}
        {order.updatesHistory && order.updatesHistory.length > 0 && (
          <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 rounded-xl space-y-2 text-xs font-mono-custom">
            <div className="flex items-center justify-between text-indigo-700 font-bold text-[11px]">
              <span className="flex items-center gap-1.5">
                <BellRing className="w-3.5 h-3.5" /> Automated Order Updates Log ({order.updatesHistory.length})
              </span>
              <span className="text-[9px] uppercase tracking-wider text-indigo-500 bg-indigo-100 px-1.5 py-0.5 rounded">
                Store Feed
              </span>
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {order.updatesHistory.map((msg, idx) => (
                <div key={msg.id || idx} className="p-2 bg-white/80 dark:bg-slate-900/80 rounded border border-indigo-100 text-[10px] space-y-0.5">
                  <div className="flex justify-between font-bold text-indigo-800 dark:text-indigo-300">
                    <span>{msg.title}</span>
                    <span className="text-[9px] text-[var(--steel)]">
                      {new Date(msg.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--ink)] leading-snug">{msg.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Totals */}
        <div className="pt-3 border-t-2 border-[var(--rule)] font-mono-custom text-xs space-y-1.5">
          <div className="flex justify-between text-[var(--steel)]">
            <span>Subtotal</span>
            <span>{formatMoney(order.subtotal)}</span>
          </div>
          {order.discountAmount && order.discountAmount > 0 ? (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>Discount ({order.promoCodeApplied || 'Promo'})</span>
              <span>-{formatMoney(order.discountAmount)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-[var(--steel)]">
            <span>Delivery ({order.deliveryLabel})</span>
            <span>{formatMoney(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-[var(--ink)] pt-2 border-t border-[var(--rule)]">
            <span>Total</span>
            <span className="text-[var(--iron)]">{formatMoney(order.total)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="no-print pt-2 flex flex-col sm:flex-row gap-2.5">
          <a
            href={getOrderMailtoUrl(order, shopName)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-amber-600 hover:bg-amber-500 text-white py-3 px-4 rounded-full font-mono-custom text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs"
            title={`Email order to ${BUSINESS_EMAIL}`}
          >
            <Mail className="w-4 h-4" />
            <span>Email Order to {BUSINESS_EMAIL}</span>
          </a>
          <button
            onClick={handleDownloadPDF}
            disabled={isGeneratingPdf}
            className="py-3 px-4 rounded-full btn-brand font-mono-custom text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>PDF</span>
              </>
            )}
          </button>
          <button
            onClick={handlePrint}
            className="py-3 px-4 rounded-full border-2 border-[var(--ink)] font-mono-custom text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>
    </div>
  );
};
