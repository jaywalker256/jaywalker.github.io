import React, { useState, useEffect } from 'react';
import { HeroCardData } from '../types';
import { X, Save, Edit3, Sparkles } from 'lucide-react';

interface AdminHeroCardModalProps {
  isOpen: boolean;
  heroCard: HeroCardData;
  onClose: () => void;
  onSave: (data: HeroCardData) => void;
  showToast: (msg: string) => void;
}

export const AdminHeroCardModal: React.FC<AdminHeroCardModalProps> = ({
  isOpen,
  heroCard,
  onClose,
  onSave,
  showToast,
}) => {
  const [locationTag, setLocationTag] = useState(heroCard.locationTag);
  const [badgeTag, setBadgeTag] = useState(heroCard.badgeTag);
  const [headline, setHeadline] = useState(heroCard.headline);
  const [batchTag, setBatchTag] = useState(heroCard.batchTag);

  useEffect(() => {
    if (isOpen) {
      setLocationTag(heroCard.locationTag);
      setBadgeTag(heroCard.badgeTag);
      setHeadline(heroCard.headline);
      setBatchTag(heroCard.batchTag);
    }
  }, [heroCard, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: HeroCardData = {
      locationTag: locationTag.trim() || 'Kampala, UG',
      badgeTag: badgeTag.trim() || '100% Hand Finished',
      headline: headline.trim() || 'Limited runs. Zero mass production.',
      batchTag: batchTag.trim() || 'Batch No. 04 · Limited Units Available',
    };

    onSave(updated);
    showToast('Hero artwork card updated successfully!');
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-lg rounded-2xl border border-[var(--rule)] shadow-2xl p-5 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--paper)] text-[var(--steel)] hover:text-[var(--ink)] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 border-b border-[var(--rule)] pb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-[var(--grape)] flex items-center justify-center border border-indigo-500/20">
            <Edit3 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-mono-custom text-xs font-bold uppercase tracking-widest text-[var(--grape)]">
              Admin Privilege
            </span>
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              Edit Hero Artwork Card
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
              Location Badge
            </label>
            <input
              type="text"
              value={locationTag}
              onChange={(e) => setLocationTag(e.target.value)}
              placeholder="e.g. Kampala, UG"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
              Status Badge
            </label>
            <input
              type="text"
              value={badgeTag}
              onChange={(e) => setBadgeTag(e.target.value)}
              placeholder="e.g. 100% Hand Finished"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
              Card Main Headline
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Limited runs. Zero mass production."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
              Batch & Stock Tag
            </label>
            <input
              type="text"
              value={batchTag}
              onChange={(e) => setBatchTag(e.target.value)}
              placeholder="e.g. Batch No. 04 · Limited Units Available"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
            />
          </div>

          {/* Live Preview Box */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#1e1b4b] via-[#1e293b] to-[#312e81] border border-indigo-500/30 text-white space-y-3">
            <span className="font-mono-custom text-[10px] uppercase text-indigo-300 font-bold block">
              Card Preview
            </span>
            <div className="flex justify-between items-center text-xs font-mono-custom">
              <span className="bg-indigo-500/20 px-2 py-0.5 rounded-full border border-indigo-400/30 text-indigo-200">
                {locationTag || 'Kampala, UG'}
              </span>
              <span className="bg-slate-900/60 text-emerald-400 px-2 py-0.5 rounded-full border border-slate-700/50">
                {badgeTag || '100% Hand Finished'}
              </span>
            </div>
            <p className="font-display text-lg font-medium">
              {headline || 'Limited runs. Zero mass production.'}
            </p>
            <div className="inline-block bg-slate-900/80 text-indigo-300 border border-indigo-500/30 font-mono-custom text-xs font-bold px-3 py-1 rounded-full">
              {batchTag || 'Batch No. 04 · Limited Units Available'}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-[var(--rule)] font-mono-custom text-xs text-[var(--steel)] hover:text-[var(--ink)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 btn-brand py-2.5 rounded-xl font-mono-custom text-xs font-semibold flex items-center justify-center gap-1.5"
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
