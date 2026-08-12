import React, { useState, useRef, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2, Sparkles } from 'lucide-react';

interface ProductImageZoomModalProps {
  isOpen: boolean;
  imageSrc: string;
  images?: string[];
  productName: string;
  onClose: () => void;
}

export const ProductImageZoomModal: React.FC<ProductImageZoomModalProps> = ({
  isOpen,
  imageSrc,
  images = [],
  productName,
  onClose,
}) => {
  const allImages = images.length > 0 ? images : [imageSrc];
  const [currentIndex, setCurrentIndex] = useState(() => {
    const found = allImages.indexOf(imageSrc);
    return found !== -1 ? found : 0;
  });

  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  // Touch gesture refs for 2-finger slide & pinch zoom
  const touchState = useRef({
    initialDist: 0,
    initialScale: 1,
    initialCenter: { x: 0, y: 0 },
    initialPan: { x: 0, y: 0 },
    isPinching: false,
    singleTouchStart: { x: 0, y: 0 },
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const currentImage = allImages[currentIndex] || imageSrc;

  // Reset zoom & pan when image index changes or modal opens
  useEffect(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, [currentIndex, isOpen]);

  // Handle ESC key and arrow keys
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && allImages.length > 1) {
        setCurrentIndex((prev) => (prev + 1) % allImages.length);
      }
      if (e.key === 'ArrowLeft' && allImages.length > 1) {
        setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [allImages.length, onClose, isOpen]);

  if (!isOpen) return null;

  // Mouse hover follow zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (touchState.current.isPinching) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  // 2-Finger Touch Slide & Pinch Zoom Handlers
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      e.stopPropagation();
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const center = {
        x: (t0.clientX + t1.clientX) / 2,
        y: (t0.clientY + t1.clientY) / 2,
      };

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setZoomOrigin({
          x: Math.max(0, Math.min(100, ((center.x - rect.left) / rect.width) * 100)),
          y: Math.max(0, Math.min(100, ((center.y - rect.top) / rect.height) * 100)),
        });
      }

      touchState.current = {
        initialDist: dist,
        initialScale: scale > 1 ? scale : 1.8,
        initialCenter: center,
        initialPan: { ...pan },
        isPinching: true,
        singleTouchStart: { x: 0, y: 0 },
      };
      setIsHovered(true);
    } else if (e.touches.length === 1 && scale > 1) {
      touchState.current.singleTouchStart = {
        x: e.touches[0].clientX - pan.x,
        y: e.touches[0].clientY - pan.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && touchState.current.isPinching) {
      e.preventDefault();
      e.stopPropagation();
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const currentDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const currentCenter = {
        x: (t0.clientX + t1.clientX) / 2,
        y: (t0.clientY + t1.clientY) / 2,
      };

      const scaleFactor = currentDist / touchState.current.initialDist;
      const targetScale = Math.min(Math.max(touchState.current.initialScale * scaleFactor, 1), 4.5);

      const dx = currentCenter.x - touchState.current.initialCenter.x;
      const dy = currentCenter.y - touchState.current.initialCenter.y;

      setScale(targetScale);
      setPan({
        x: touchState.current.initialPan.x + dx,
        y: touchState.current.initialPan.y + dy,
      });
    } else if (e.touches.length === 1 && scale > 1) {
      const dx = e.touches[0].clientX - touchState.current.singleTouchStart.x;
      const dy = e.touches[0].clientY - touchState.current.singleTouchStart.y;
      setPan({ x: dx, y: dy });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      touchState.current.isPinching = false;
      if (scale < 1.1) {
        setScale(1);
        setPan({ x: 0, y: 0 });
        setIsHovered(false);
      }
    }
  };

  // Trackpad 2-finger slide/scroll zoom
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const zoomDelta = -e.deltaY * 0.008;
    setScale((prev) => {
      const nextScale = Math.min(Math.max(prev + zoomDelta, 1), 4.5);
      if (nextScale === 1) setPan({ x: 0, y: 0 });
      return nextScale;
    });
    setIsHovered(true);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % allImages.length);
  };

  const activeZoomRatio = scale > 1 ? scale : isHovered ? 2.2 : 1;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col items-center justify-between p-4 product-image-lightbox animate-fadeIn select-none"
      onClick={onClose}
    >
      {/* Top Header Controls */}
      <div
        className="w-full max-w-5xl flex items-center justify-between gap-4 z-20 text-white pt-2 pb-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5">
          <Maximize2 className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="font-display text-lg font-semibold leading-none">{productName}</h3>
            <p className="font-mono-custom text-xs text-indigo-300 mt-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Two-Finger Slide Zoom ({Math.round(activeZoomRatio * 100)}%)</span>
            </p>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-slate-800/90 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shadow-lg border border-slate-700"
          title="Close (ESC)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Two-Finger Slide Zoom Stage */}
      <div
        ref={containerRef}
        className="relative flex-1 w-full max-w-5xl flex items-center justify-center overflow-hidden cursor-crosshair product-image-zoomable touch-none"
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          if (scale <= 1) setPan({ x: 0, y: 0 });
        }}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <img
          src={currentImage}
          alt={productName}
          className="max-h-[82vh] w-auto max-w-full object-contain rounded-lg shadow-2xl transition-transform duration-150 ease-out"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${activeZoomRatio})`,
            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
          }}
          draggable={false}
        />

        {/* Gallery Navigation Arrows */}
        {allImages.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-colors border border-slate-700/80 shadow-xl"
              title="Previous Image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-colors border border-slate-700/80 shadow-xl"
              title="Next Image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Hint & Thumbnails */}
      <div
        className="w-full max-w-5xl flex flex-col items-center gap-3 z-20 pb-2"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-mono-custom text-xs text-slate-300 bg-slate-900/90 px-4 py-1.5 rounded-full border border-slate-800 shadow-md">
          ✌️ Slide two fingers apart or together on screen/trackpad to zoom in & out • Hover to auto-zoom
        </p>

        {allImages.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto p-1 max-w-full">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === currentIndex ? 'border-indigo-500 scale-105' : 'border-slate-800 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

