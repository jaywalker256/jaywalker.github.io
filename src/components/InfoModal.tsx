import React from 'react';
import { X, ShieldCheck, Truck, FileText } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  type: 'shipping' | 'terms' | null;
  onClose: () => void;
  shippingText: string;
  returnsText: string;
  termsText: string;
  privacyText: string;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  isOpen,
  type,
  onClose,
  shippingText,
  returnsText,
  termsText,
  privacyText,
}) => {
  if (!isOpen || !type) return null;

  const isShipping = type === 'shipping';
  const title = isShipping ? 'Shipping & Returns Policy' : 'Terms & Privacy Policy';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-lg rounded-2xl p-5 sm:p-8 border border-[var(--rule)] shadow-2xl space-y-5 my-auto max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4">
          <div className="flex items-center gap-2">
            {isShipping ? <Truck className="w-5 h-5 text-[var(--iron)]" /> : <ShieldCheck className="w-5 h-5 text-[var(--grape)]" />}
            <h3 className="font-display text-xl font-medium text-[var(--ink)]">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--steel)] hover:bg-[var(--rule)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-[var(--steel)] leading-relaxed">
          {isShipping ? (
            <>
              <div className="space-y-1">
                <h4 className="font-mono-custom text-xs font-bold uppercase text-[var(--ink)]">Shipping Information</h4>
                <p>{shippingText}</p>
              </div>
              <div className="space-y-1 pt-2">
                <h4 className="font-mono-custom text-xs font-bold uppercase text-[var(--ink)]">Returns & Exchanges</h4>
                <p>{returnsText}</p>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <h4 className="font-mono-custom text-xs font-bold uppercase text-[var(--ink)]">Terms of Service</h4>
                <p>{termsText}</p>
              </div>
              <div className="space-y-1 pt-2">
                <h4 className="font-mono-custom text-xs font-bold uppercase text-[var(--ink)]">Privacy Policy</h4>
                <p>{privacyText}</p>
              </div>
            </>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full font-mono-custom text-xs font-semibold py-3 rounded-full border border-[var(--rule)] hover:bg-[var(--rule)] transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
};
