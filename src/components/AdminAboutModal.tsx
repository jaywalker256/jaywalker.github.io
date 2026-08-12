import React, { useState, useEffect } from 'react';
import { AboutCard } from '../types';
import {
  X,
  Save,
  Edit3,
  Scissors,
  ShieldCheck,
  HeartHandshake,
  Sparkles,
  Award,
  Package,
  Truck,
  Star,
  Zap,
} from 'lucide-react';

interface AdminAboutModalProps {
  isOpen: boolean;
  aboutText: string;
  aboutCards: AboutCard[];
  onClose: () => void;
  onSave: (newAboutText: string, newCards: AboutCard[]) => void;
  showToast: (msg: string) => void;
}

const ICON_OPTIONS: { value: AboutCard['icon']; label: string }[] = [
  { value: 'scissors', label: 'Scissors (Tailoring)' },
  { value: 'shield', label: 'Shield (Quality/Fabrics)' },
  { value: 'heart', label: 'Heart (Craftsmanship)' },
  { value: 'sparkles', label: 'Sparkles (Special/Edition)' },
  { value: 'award', label: 'Award (Premium Quality)' },
  { value: 'package', label: 'Package (Batch Packaging)' },
  { value: 'truck', label: 'Truck (Fast Delivery)' },
  { value: 'star', label: 'Star (Featured)' },
  { value: 'zap', label: 'Zap (Express Service)' },
];

export const AdminAboutModal: React.FC<AdminAboutModalProps> = ({
  isOpen,
  aboutText,
  aboutCards,
  onClose,
  onSave,
  showToast,
}) => {
  const [text, setText] = useState(aboutText);
  const [cards, setCards] = useState<AboutCard[]>(aboutCards);

  useEffect(() => {
    if (isOpen) {
      setText(aboutText);
      setCards(aboutCards);
    }
  }, [aboutText, aboutCards, isOpen]);

  if (!isOpen) return null;

  const handleCardChange = (
    index: number,
    field: keyof AboutCard,
    value: string
  ) => {
    const updated = [...cards];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    setCards(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(text, cards);
    showToast('Workshop philosophy & cards updated successfully!');
    onClose();
  };

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'scissors':
        return <Scissors className="w-4 h-4 text-[var(--iron)]" />;
      case 'shield':
        return <ShieldCheck className="w-4 h-4 text-[var(--grape)]" />;
      case 'heart':
        return <HeartHandshake className="w-4 h-4 text-[var(--moss)]" />;
      case 'sparkles':
        return <Sparkles className="w-4 h-4 text-amber-500" />;
      case 'award':
        return <Award className="w-4 h-4 text-indigo-500" />;
      case 'package':
        return <Package className="w-4 h-4 text-sky-500" />;
      case 'truck':
        return <Truck className="w-4 h-4 text-emerald-500" />;
      case 'star':
        return <Star className="w-4 h-4 text-yellow-500" />;
      case 'zap':
        return <Zap className="w-4 h-4 text-orange-500" />;
      default:
        return <Scissors className="w-4 h-4 text-[var(--iron)]" />;
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-2xl rounded-2xl border border-[var(--rule)] shadow-2xl p-5 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--paper)] text-[var(--steel)] hover:text-[var(--ink)] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 border-b border-[var(--rule)] pb-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center border border-purple-500/20">
            <Edit3 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-mono-custom text-xs font-bold uppercase tracking-widest text-purple-600">
              Admin Privilege
            </span>
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              Edit Workshop Philosophy & Feature Cards
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main About Text */}
          <div className="space-y-1.5">
            <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
              Workshop Overview Paragraph
            </label>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-sans text-sm text-[var(--ink)] leading-relaxed focus:outline-none focus:border-purple-500"
              placeholder="Describe your shop's craftsmanship philosophy..."
            />
          </div>

          {/* Cards Manager */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono-custom font-semibold text-[var(--ink)] uppercase">
                Workshop Feature Cards (3 Cards)
              </label>
              <span className="text-[10px] font-mono-custom text-[var(--steel)]">
                Updates render live in About section
              </span>
            </div>

            <div className="space-y-4">
              {cards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className="p-4 rounded-xl border border-[var(--rule)] bg-[var(--paper)] space-y-3 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-custom text-xs font-bold text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                      {renderIcon(card.icon)} Card #{idx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-[10px] font-mono-custom text-[var(--steel)] uppercase">
                        Icon:
                      </label>
                      <select
                        value={card.icon}
                        onChange={(e) =>
                          handleCardChange(
                            idx,
                            'icon',
                            e.target.value as AboutCard['icon']
                          )
                        }
                        className="px-2 py-1 rounded-lg bg-[var(--paper-raised)] border border-[var(--rule)] font-mono-custom text-xs text-[var(--ink)]"
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="block text-[10px] font-mono-custom text-[var(--steel)] uppercase mb-0.5">
                        Card Title
                      </label>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) =>
                          handleCardChange(idx, 'title', e.target.value)
                        }
                        placeholder="Card Title"
                        className="w-full px-3 py-1.5 rounded-lg bg-[var(--paper-raised)] border border-[var(--rule)] font-mono-custom text-xs font-bold text-[var(--ink)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono-custom text-[var(--steel)] uppercase mb-0.5">
                        Card Description
                      </label>
                      <input
                        type="text"
                        value={card.description}
                        onChange={(e) =>
                          handleCardChange(idx, 'description', e.target.value)
                        }
                        placeholder="Card Description"
                        className="w-full px-3 py-1.5 rounded-lg bg-[var(--paper-raised)] border border-[var(--rule)] font-mono-custom text-xs text-[var(--steel)]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-[var(--rule)]">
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
              <span>Save Workshop Cards</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
