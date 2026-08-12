import React from 'react';
import { MapPin, Clock, Info, Edit3, CheckCircle2 } from 'lucide-react';
import { DeliveryOption } from '../types';

interface LocationProps {
  locationName: string;
  locationAddress: string;
  locationHours: string;
  locationNote: string;
  mapEmbedUrl: string;
  deliveryOptions?: DeliveryOption[];
  isAdmin?: boolean;
  onOpenPickupPointsModal?: () => void;
}

export const Location: React.FC<LocationProps> = ({
  locationName,
  locationAddress,
  locationHours,
  locationNote,
  mapEmbedUrl,
  deliveryOptions = [],
  isAdmin = false,
  onOpenPickupPointsModal,
}) => {
  const pickupPoints = deliveryOptions.filter(
    (o) => o.fee === 0 || o.label.toLowerCase().includes('pickup')
  );

  return (
    <section id="location" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Details Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono-custom text-xs font-bold uppercase tracking-widest text-[var(--sky)]">
                Visit Us & Workshop
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-medium brand-text mt-1">
                {locationName || 'Our Store'}
              </h2>
            </div>
            {isAdmin && onOpenPickupPointsModal && (
              <button
                type="button"
                onClick={onOpenPickupPointsModal}
                className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 border border-amber-500/30 rounded-xl text-xs font-mono-custom font-bold flex items-center gap-1.5 transition-all shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Pickup Points</span>
              </button>
            )}
          </div>

          <div className="space-y-4 font-body text-sm text-[var(--steel)]">
            <div className="flex gap-3">
              <MapPin className="w-5 h-5 text-[var(--iron)] shrink-0 mt-0.5" />
              <div>
                <strong className="block font-mono-custom text-xs uppercase tracking-wider text-[var(--ink)]">Address</strong>
                <span>{locationAddress}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Clock className="w-5 h-5 text-[var(--sun)] shrink-0 mt-0.5" />
              <div>
                <strong className="block font-mono-custom text-xs uppercase tracking-wider text-[var(--ink)]">Hours</strong>
                <span>{locationHours}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Info className="w-5 h-5 text-[var(--grape)] shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <strong className="block font-mono-custom text-xs uppercase tracking-wider text-[var(--ink)]">
                    Visiting Notes
                  </strong>
                  {isAdmin && onOpenPickupPointsModal && (
                    <button
                      type="button"
                      onClick={onOpenPickupPointsModal}
                      className="px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 text-[10px] font-mono-custom font-bold flex items-center gap-1 transition-colors"
                      title="Edit Visiting Note"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit Note</span>
                    </button>
                  )}
                </div>
                <span>{locationNote || (isAdmin ? 'No visiting note set yet. Click Edit Note above.' : '')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Map Column */}
        <div className="lg:col-span-7">
          <div className="w-full aspect-4/3 rounded-2xl overflow-hidden border border-[var(--rule)] shadow-xl bg-[var(--paper-raised)]">
            {mapEmbedUrl ? (
              <iframe
                src={mapEmbedUrl}
                title="Google Maps Location"
                className="w-full h-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[var(--steel)] font-mono-custom text-xs space-y-2">
                <MapPin className="w-8 h-8 text-[var(--iron)]" />
                <p className="font-bold text-[var(--ink)] text-sm">{locationName}</p>
                <p>{locationAddress}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Free Nationwide Pickup Points Section */}
      {pickupPoints.length > 0 && (
        <div className="p-6 bg-[var(--paper-raised)] rounded-2xl border border-[var(--rule)] space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-3">
            <div>
              <span className="font-mono-custom text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 inline-block mb-1">
                FREE COLLECTION
              </span>
              <h3 className="font-display text-xl font-medium text-[var(--ink)] flex items-center gap-2">
                <span>Free Pickup Locations ({pickupPoints.length})</span>
              </h3>
            </div>
            {isAdmin && onOpenPickupPointsModal && (
              <button
                type="button"
                onClick={onOpenPickupPointsModal}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-mono-custom font-bold flex items-center gap-1.5 transition-all"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Manage Locations</span>
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs font-mono-custom">
            {pickupPoints.map((point, idx) => (
              <div
                key={idx}
                className="p-3 bg-[var(--paper)] rounded-xl border border-emerald-500/20 hover:border-emerald-500/50 flex items-start gap-2.5 transition-all shadow-2xs"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[var(--ink)] block">{point.label}</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">FREE Pickup Available</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
