import React from 'react';
import { AboutCard } from '../types';
import {
  Scissors,
  ShieldCheck,
  HeartHandshake,
  Sparkles,
  Award,
  Package,
  Truck,
  Star,
  Zap,
  Edit3,
} from 'lucide-react';

interface AboutProps {
  aboutText: string;
  aboutCards: AboutCard[];
  isAdmin?: boolean;
  onEditAbout?: () => void;
}

export const About: React.FC<AboutProps> = ({
  aboutText,
  aboutCards,
  isAdmin,
  onEditAbout,
}) => {
  const renderCardIcon = (icon: string) => {
    switch (icon) {
      case 'scissors':
        return <Scissors className="w-5 h-5 text-[var(--iron)]" />;
      case 'shield':
        return <ShieldCheck className="w-5 h-5 text-[var(--grape)]" />;
      case 'heart':
        return <HeartHandshake className="w-5 h-5 text-[var(--moss)]" />;
      case 'sparkles':
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      case 'award':
        return <Award className="w-5 h-5 text-indigo-500" />;
      case 'package':
        return <Package className="w-5 h-5 text-sky-500" />;
      case 'truck':
        return <Truck className="w-5 h-5 text-emerald-500" />;
      case 'star':
        return <Star className="w-5 h-5 text-yellow-500" />;
      case 'zap':
        return <Zap className="w-5 h-5 text-orange-500" />;
      default:
        return <Scissors className="w-5 h-5 text-[var(--iron)]" />;
    }
  };

  return (
    <section id="about" className="py-20 border-y border-[var(--rule)] bg-[var(--paper-raised)] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-mono-custom text-xs font-bold uppercase tracking-widest text-[var(--pink)]">
              Our Workshop Philosophy
            </span>
            {isAdmin && onEditAbout && (
              <button
                onClick={onEditAbout}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-mono-custom text-[11px] font-bold shadow-2xs transition-colors"
                title="Edit Workshop Philosophy & Cards"
              >
                <Edit3 className="w-3 h-3 text-amber-300" />
                <span>Edit Cards & Text</span>
              </button>
            )}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-medium brand-text">
            About the Workshop
          </h2>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <p className="text-base sm:text-lg text-[var(--steel)] leading-relaxed">
            {aboutText}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 font-mono-custom text-xs">
            {aboutCards.map((card) => (
              <div
                key={card.id}
                className="p-4 rounded-xl border border-[var(--rule)] bg-[var(--paper)] space-y-2 relative group hover:border-[var(--iron)] transition-colors"
              >
                {renderCardIcon(card.icon)}
                <h4 className="font-bold text-[var(--ink)]">{card.title}</h4>
                <p className="text-[var(--steel)] leading-snug">{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

