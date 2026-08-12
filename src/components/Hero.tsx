import React from 'react';
import { ArrowDownRight, Sparkles, Edit3 } from 'lucide-react';
import { HeroCardData } from '../types';

interface HeroProps {
  shopName: string;
  tagline: string;
  heroSub: string;
  heroCard?: HeroCardData;
  isAdmin?: boolean;
  onEditHeroCard?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  shopName,
  tagline,
  heroSub,
  heroCard,
  isAdmin = false,
  onEditHeroCard,
}) => {
  const cardData: HeroCardData = heroCard || {
    locationTag: 'Kampala, UG',
    badgeTag: '100% Hand Finished',
    headline: 'Limited runs. Zero mass production.',
    batchTag: 'Batch No. 04 · Limited Units Available',
  };

  return (
    <section className="relative py-12 lg:py-20 border-b border-[var(--rule)] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Text */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="inline-flex items-center gap-2 font-mono-custom text-xs font-semibold uppercase tracking-widest px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-[var(--grape)] border border-indigo-500/20 mb-4 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Current Run Collection</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[var(--ink)] leading-[1.05] max-w-xl">
            {shopName}
          </h1>

          <p className="mt-3 font-display text-xl sm:text-3xl font-medium text-[var(--grape)] leading-snug max-w-xl">
            {tagline}
          </p>

          <p className="mt-4 text-base sm:text-lg text-[var(--steel)] max-w-xl leading-relaxed">
            {heroSub}
          </p>

          <div className="mt-8 flex flex-wrap gap-4 items-center">
            <a
              href="#shop"
              className="btn-brand font-mono-custom text-sm font-medium px-7 py-3.5 rounded-full inline-flex items-center gap-2 shadow-md hover:scale-[1.02] active:scale-95 transition-transform"
            >
              <span>Shop the collection</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>

            <a
              href="#about"
              className="font-mono-custom text-sm font-medium text-[var(--grape)] underline underline-offset-4 hover:opacity-80 transition-opacity px-2 py-1"
            >
              Read our story
            </a>
          </div>
        </div>

        {/* Right Column: Visual Artwork Canvas */}
        <div className="lg:col-span-5 relative group">
          {isAdmin && onEditHeroCard && (
            <button
              onClick={onEditHeroCard}
              className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-mono-custom text-xs font-semibold flex items-center gap-1.5 shadow-xl border border-indigo-400/40 transition-all hover:scale-105"
              title="Edit Hero Card Content"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Card</span>
            </button>
          )}

          <div className="relative aspect-4/5 sm:aspect-16/10 lg:aspect-4/5 rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#1e1b4b] via-[#1e293b] to-[#312e81] p-6 flex flex-col justify-between text-white border border-indigo-500/30">
            <div className="absolute inset-0 bg-indigo-950/20 backdrop-blur-[1px]"></div>
            
            <div className="relative z-10 flex justify-between items-start gap-2 pr-12">
              <span className="font-mono-custom text-xs uppercase tracking-wider bg-indigo-500/20 backdrop-blur-md px-3 py-1 rounded-full border border-indigo-400/30 font-medium text-indigo-200">
                {cardData.locationTag}
              </span>
              <span className="font-mono-custom text-xs font-bold bg-slate-900/60 px-3 py-1 rounded-full border border-slate-700/50 text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                {cardData.badgeTag}
              </span>
            </div>

            <div className="relative z-10 space-y-3">
              <p className="font-display text-2xl sm:text-3xl font-medium leading-snug drop-shadow-md text-slate-100">
                {cardData.headline}
              </p>
              <div className="inline-block bg-slate-900/80 text-indigo-300 border border-indigo-500/30 font-mono-custom text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg">
                {cardData.batchTag}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

