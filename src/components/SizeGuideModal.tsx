import React from 'react';
import { X, Ruler } from 'lucide-react';
import { Product } from '../types';

interface SizeGuideModalProps {
  product: Product | null;
  onClose: () => void;
}

const SIZE_GUIDE_DATA: Record<string, { chest: string; waist: string }> = {
  'XS': { chest: '80–84', waist: '62–66' },
  'S':  { chest: '85–89', waist: '67–71' },
  'M':  { chest: '90–95', waist: '72–77' },
  'L':  { chest: '96–101', waist: '78–83' },
  'XL': { chest: '102–107', waist: '84–89' },
};

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ product, onClose }) => {
  if (!product) return null;

  const rows = (product.sizes || []).filter((s) => SIZE_GUIDE_DATA[s]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-md rounded-2xl p-5 border border-[var(--rule)] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-[var(--iron)]" />
            <h3 className="font-display text-xl font-medium text-[var(--ink)]">Size Guide</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--steel)] hover:bg-[var(--rule)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="font-mono-custom text-xs text-[var(--steel)]">
          Measurements in centimeters for {product.name}.
        </p>

        {rows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono-custom text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--rule)] text-[var(--steel)] bg-[var(--paper)]">
                  <th className="p-2.5">Size</th>
                  <th className="p-2.5">Chest (cm)</th>
                  <th className="p-2.5">Waist (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule)]">
                {rows.map((size) => (
                  <tr key={size} className="hover:bg-[var(--paper)]">
                    <td className="p-2.5 font-bold text-[var(--ink)]">{size}</td>
                    <td className="p-2.5 text-[var(--steel)]">{SIZE_GUIDE_DATA[size].chest}</td>
                    <td className="p-2.5 text-[var(--steel)]">{SIZE_GUIDE_DATA[size].waist}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[var(--steel)] leading-relaxed">
            Sizes for this item run standard to size. If you're between sizes, we recommend sizing up for a relaxed fit or sizing down for a tailored cut.
          </p>
        )}

        <button
          onClick={onClose}
          className="w-full font-mono-custom text-xs font-semibold py-2.5 rounded-full border border-[var(--rule)] hover:bg-[var(--rule)] transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
