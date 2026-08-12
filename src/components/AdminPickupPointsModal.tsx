import React, { useState, useEffect } from 'react';
import { DeliveryOption } from '../types';
import { X, Save, MapPin, Plus, Trash2, ArrowUp, ArrowDown, RefreshCw, Check, ShieldCheck, Truck, Info } from 'lucide-react';

interface AdminPickupPointsModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliveryOptions: DeliveryOption[];
  locationNote?: string;
  onSave: (options: DeliveryOption[], newLocationNote?: string) => void;
  onResetDefaults: () => void;
  showToast: (msg: string) => void;
  currency: string;
}

export const AdminPickupPointsModal: React.FC<AdminPickupPointsModalProps> = ({
  isOpen,
  onClose,
  deliveryOptions,
  locationNote = '',
  onSave,
  onResetDefaults,
  showToast,
  currency,
}) => {
  const [options, setOptions] = useState<DeliveryOption[]>([]);
  const [note, setNote] = useState<string>(locationNote);

  useEffect(() => {
    if (isOpen) {
      setOptions(JSON.parse(JSON.stringify(deliveryOptions)));
      setNote(locationNote);
    }
  }, [deliveryOptions, locationNote, isOpen]);

  if (!isOpen) return null;

  const handleLabelChange = (index: number, newLabel: string) => {
    const updated = [...options];
    updated[index].label = newLabel;
    setOptions(updated);
  };

  const handleFeeChange = (index: number, newFee: string) => {
    const updated = [...options];
    if (newFee === 'custom') {
      updated[index].fee = 'custom';
    } else {
      const parsed = parseFloat(newFee);
      updated[index].fee = isNaN(parsed) ? 0 : parsed;
    }
    setOptions(updated);
  };

  const handleAddPickupPoint = () => {
    const newPoint: DeliveryOption = {
      label: `Pickup — New Location (Central Market)`,
      fee: 0,
    };
    // Insert after last pickup option or at start
    const lastPickupIndex = options.findLastIndex(
      (o) => o.fee === 0 || o.label.toLowerCase().includes('pickup')
    );
    const updated = [...options];
    if (lastPickupIndex >= 0) {
      updated.splice(lastPickupIndex + 1, 0, newPoint);
    } else {
      updated.unshift(newPoint);
    }
    setOptions(updated);
    showToast('New pickup location added. Edit the name above.');
  };

  const handleAddDeliveryRate = () => {
    const newRate: DeliveryOption = {
      label: `Door delivery — New Town / District`,
      fee: 10000,
    };
    setOptions([...options, newRate]);
    showToast('New delivery option added. Edit details above.');
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 1) {
      showToast('You must keep at least one delivery/pickup option.');
      return;
    }
    const updated = options.filter((_, i) => i !== index);
    setOptions(updated);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === options.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...options];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setOptions(updated);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = options.map((opt) => ({
      label: opt.label.trim() || 'Pickup Location',
      fee: opt.fee,
    }));
    onSave(cleaned, note.trim());
    showToast('Pickup points, locations & visiting note saved successfully!');
    onClose();
  };

  const handleReset = () => {
    if (window.confirm('Reset all pickup points and delivery options back to initial default list?')) {
      onResetDefaults();
      showToast('Delivery options reset to default.');
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-2xl rounded-2xl border border-[var(--rule)] shadow-2xl p-5 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--paper)] text-[var(--steel)] hover:text-[var(--ink)] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-[var(--rule)] pb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/30">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                Admin Control
              </span>
              <span className="text-xs text-[var(--steel)]">Store Operations</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--ink)]">
              Edit Pickup Points & Locations
            </h2>
          </div>
        </div>

        <p className="text-xs text-[var(--steel)]">
          Manage the list of pickup points and delivery options displayed to customers at checkout. Set fee to <strong>0</strong> for Free Pickup.
        </p>

        {/* Action Buttons Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAddPickupPoint}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-mono-custom text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Free Pickup Point</span>
            </button>
            <button
              type="button"
              onClick={handleAddDeliveryRate}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-mono-custom text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Delivery Option</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 bg-[var(--paper)] hover:bg-[var(--rule)] text-[var(--steel)] font-mono-custom text-xs rounded-lg flex items-center gap-1 transition-colors"
            title="Reset to initial default delivery options"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        {/* List of Options */}
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          {/* Store Visiting Note Editor */}
          <div className="p-3.5 bg-[var(--paper)] rounded-xl border border-[var(--rule)] space-y-2">
            <label className="text-xs font-mono-custom font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
              <Info className="w-4 h-4 text-[var(--grape)]" />
              Store Visiting Note
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Visitors welcome by appointment or Monday to Saturday 9am–6pm."
              className="w-full px-3 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper-raised)] text-xs font-sans text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
            />
            <p className="text-[10px] text-[var(--steel)] font-mono-custom">
              This note appears in the Location & Workshop section on your website.
            </p>
          </div>

          <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
            {options.map((opt, index) => {
              const isFreePickup = opt.fee === 0 || opt.label.toLowerCase().includes('pickup');
              return (
                <div
                  key={index}
                  className={`p-3 sm:p-3.5 rounded-xl border transition-all space-y-2 ${
                    isFreePickup
                      ? 'bg-emerald-500/5 border-emerald-500/30'
                      : 'bg-[var(--paper)] border-[var(--rule)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-custom text-[10px] font-bold uppercase tracking-wider text-[var(--steel)] flex items-center gap-1">
                      {isFreePickup ? (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> Pickup Location #{index + 1}
                        </span>
                      ) : (
                        <span className="text-indigo-600 font-bold flex items-center gap-1">
                          <Truck className="w-3 h-3" /> Delivery Option #{index + 1}
                        </span>
                      )}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(index, 'up')}
                        disabled={index === 0}
                        className="p-1 text-[var(--steel)] hover:text-[var(--ink)] disabled:opacity-30 hover:bg-[var(--rule)] rounded"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(index, 'down')}
                        disabled={index === options.length - 1}
                        className="p-1 text-[var(--steel)] hover:text-[var(--ink)] disabled:opacity-30 hover:bg-[var(--rule)] rounded"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(index)}
                        className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-500/10 rounded ml-1"
                        title="Delete this option"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-12 gap-2">
                    {/* Location Name / Label */}
                    <div className="sm:col-span-8">
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) => handleLabelChange(index, e.target.value)}
                        placeholder="e.g. Pickup — Kampala (near Garden City Mall)"
                        className="w-full px-3 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                      />
                    </div>

                    {/* Fee / Price */}
                    <div className="sm:col-span-4 flex items-center gap-1">
                      {opt.fee === 'custom' ? (
                        <div className="w-full px-3 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper-raised)] text-xs font-mono text-[var(--steel)] italic text-center">
                          Calculated Distance Fee
                        </div>
                      ) : (
                        <div className="relative w-full">
                          <input
                            type="number"
                            value={opt.fee}
                            onChange={(e) => handleFeeChange(index, e.target.value)}
                            min={0}
                            step={500}
                            placeholder="0 for Free"
                            className="w-full pl-3 pr-10 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                          />
                          <span className="absolute right-2.5 top-2 text-[10px] font-mono text-[var(--steel)]">
                            {currency}
                          </span>
                        </div>
                      )}

                      {opt.fee !== 'custom' && (
                        <button
                          type="button"
                          onClick={() => handleFeeChange(index, opt.fee === 0 ? '5000' : '0')}
                          className={`px-2 py-2 rounded-lg text-[10px] font-mono font-bold uppercase transition-colors shrink-0 ${
                            opt.fee === 0
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-700 hover:bg-emerald-100'
                          }`}
                          title="Toggle Free Pickup vs Paid Delivery"
                        >
                          {opt.fee === 0 ? 'FREE' : 'MAKE FREE'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-[var(--rule)] flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[var(--rule)] text-[var(--steel)] font-mono-custom text-xs font-semibold hover:bg-[var(--rule)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-mono-custom text-xs font-bold rounded-xl flex items-center gap-2 shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
