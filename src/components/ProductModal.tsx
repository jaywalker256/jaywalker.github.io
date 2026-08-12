import React, { useState } from 'react';
import { Product, Review } from '../types';
import { X, ChevronLeft, ChevronRight, ShoppingBag, Ruler, Edit3, Star, MessageSquare, Send } from 'lucide-react';
import { ProductImageZoomModal } from './ProductImageZoomModal';

interface ProductModalProps {
  product: Product | null;
  currency: string;
  onClose: () => void;
  onAddToCart: (id: string, size: string | null) => void;
  onOpenSizeGuide: (p: Product) => void;
  stockOverrides: Record<string, any>;
  showToast: (msg: string) => void;
  isAdmin?: boolean;
  onEditProduct?: (product: Product) => void;
  reviews?: Review[];
  onAddReview?: (review: Review) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  currency,
  onClose,
  onAddToCart,
  onOpenSizeGuide,
  stockOverrides,
  showToast,
  isAdmin = false,
  onEditProduct,
  reviews = [],
  onAddReview,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isAutoZoomed, setIsAutoZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  if (!product) return null;

  const images = product.images && product.images.length > 0
    ? product.images.map((img) => img.src)
    : product.image
    ? [product.image]
    : [];

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const getEditionMade = () => {
    const override = stockOverrides[product.id];
    if (typeof override === 'number') return override;
    return product.editionMade;
  };

  const getRemainingUnits = (): number => {
    if (product.sizeStock) {
      const sizes = product.sizes || Object.keys(product.sizeStock);
      return sizes.reduce((sum, s) => sum + Math.max(0, getSizeRemaining(s)), 0);
    }
    return Math.max(0, product.editionTotal - getEditionMade());
  };

  const getSizeRemaining = (size: string): number => {
    if (!product.sizeStock) return Infinity;
    const override = stockOverrides[product.id];
    if (override && typeof override === 'object' && override[size] != null) {
      return override[size];
    }
    return product.sizeStock[size] ?? 0;
  };

  const isOverallSoldOut = () => {
    if (product.sizeStock) {
      const sizes = product.sizes || Object.keys(product.sizeStock);
      return sizes.every((s) => getSizeRemaining(s) <= 0);
    }
    return getEditionMade() >= product.editionTotal;
  };

  const handleAdd = () => {
    onAddToCart(product.id, selectedSize);
    onClose();
  };

  const formatMoney = (amount: number) => {
    return `${currency} ${Math.round(amount).toLocaleString('en-UG')}`;
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 0) {
      setActiveImageIndex((prev) => (prev + 1) % images.length);
    }
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 0) {
      setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  const soldOut = isOverallSoldOut();

  const [newAuthor, setNewAuthor] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  const productReviews = (reviews || []).filter((r) => r.productId === product.id);
  const avgRating =
    productReviews.length > 0
      ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1)
      : '5.0';

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newComment.trim()) {
      showToast('Please provide your name and review comment.');
      return;
    }

    const review: Review = {
      id: `REV-${Date.now()}`,
      productId: product.id,
      author: newAuthor.trim(),
      rating: newRating,
      comment: newComment.trim(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    onAddReview?.(review);
    setNewAuthor('');
    setNewComment('');
    setNewRating(5);
    showToast('Thank you! Your review has been published.');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-3xl rounded-2xl overflow-hidden border border-[var(--rule)] shadow-2xl grid md:grid-cols-2 my-auto max-h-[92vh] overflow-y-auto"
      >
        {/* Close & Admin Buttons */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          {isAdmin && onEditProduct && (
            <button
              onClick={() => {
                onClose();
                onEditProduct(product);
              }}
              className="px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-mono-custom text-xs font-semibold flex items-center gap-1 shadow-md transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Details</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[var(--paper-raised)]/80 text-[var(--ink)] flex items-center justify-center hover:bg-[var(--iron)] hover:text-white transition-colors shadow-sm"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gallery / Media Section */}
        <div className="relative aspect-square md:aspect-auto bg-[var(--paper)] flex items-center justify-center overflow-hidden group">
          {images.length > 0 ? (
            <div
              className="relative w-full h-full cursor-crosshair product-image-zoomable overflow-hidden touch-none"
              onClick={() => setIsZoomOpen(true)}
              onMouseEnter={() => setIsAutoZoomed(true)}
              onMouseLeave={() => setIsAutoZoomed(false)}
              onMouseMove={handleImageMouseMove}
              onTouchStart={(e) => {
                if (e.touches.length >= 2) {
                  setIsZoomOpen(true);
                }
              }}
            >
              <img
                src={images[activeImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-200 ease-out"
                style={{
                  transform: isAutoZoomed ? 'scale(1.9)' : 'scale(1)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
              />
            </div>
          ) : (
            <div
              className="w-full h-full min-h-[300px] flex items-center justify-center p-8 text-white font-display text-2xl text-center"
              style={{
                background: `radial-gradient(circle at 35% 25%, ${product.accent}dd 0%, transparent 70%), linear-gradient(155deg, ${product.accent}77 0%, ${product.accent} 100%)`,
              }}
            >
              {product.name}
            </div>
          )}

          {/* Navigation Arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 text-black flex items-center justify-center hover:bg-white transition-colors shadow-md"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 text-black flex items-center justify-center hover:bg-white transition-colors shadow-md"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Dots */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex(idx);
                    }}
                    className={`w-2 h-2 rounded-full transition-all ${
                      idx === activeImageIndex ? 'bg-white w-4' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Product Details Section */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="font-mono-custom text-xs font-bold uppercase tracking-widest text-[var(--pink)]">
              {product.category}
            </span>

            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[var(--ink)] leading-tight">
              {product.name}
            </h2>

            <div className="flex items-center gap-3 font-mono-custom text-xs">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-[var(--ink)]">{avgRating}</span>
                <span className="text-[var(--steel)]">({productReviews.length} reviews)</span>
              </div>
              <span className="text-[var(--steel)]">·</span>
              <span className="text-[var(--steel)]">
                {getRemainingUnits() > 0 ? `${getRemainingUnits()} units available` : '0 units available'}
              </span>
              {soldOut && <span className="text-[var(--iron)] font-semibold">· Sold Out</span>}
            </div>

            <p className="text-sm text-[var(--steel)] leading-relaxed pt-2">
              {product.description}
            </p>

            {/* Sizes */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between font-mono-custom text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-[var(--ink)]">Select Size:</span>
                    <span className="text-[var(--steel)] text-[11px] font-normal">(Optional)</span>
                    {selectedSize && (
                      <button
                        type="button"
                        onClick={() => setSelectedSize(null)}
                        className="text-[10px] text-[var(--pink)] hover:underline ml-1 font-semibold"
                      >
                        [Clear]
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSizeGuide(product)}
                    className="text-[var(--grape)] underline flex items-center gap-1 hover:opacity-80"
                  >
                    <Ruler className="w-3.5 h-3.5" /> Size guide
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const remaining = getSizeRemaining(size);
                    const sizeSoldOut = remaining <= 0;
                    const isSelected = selectedSize === size;

                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={sizeSoldOut}
                        onClick={() => setSelectedSize(isSelected ? null : size)}
                        className={`font-mono-custom text-xs px-3.5 py-2 rounded-full border-2 transition-all flex flex-col items-center min-w-[48px] ${
                          sizeSoldOut
                            ? 'line-through opacity-40 border-gray-300 text-gray-400 cursor-not-allowed'
                            : isSelected
                            ? 'border-transparent bg-gradient-brand text-white font-bold shadow-md'
                            : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--grape)]'
                        }`}
                      >
                        <span>{size}</span>
                        {!sizeSoldOut && remaining <= 3 && (
                          <span className="text-[10px] font-normal text-amber-500">
                            {remaining} left
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--rule)] space-y-4">
            <div className="font-mono-custom text-xl font-semibold text-[var(--ink)]">
              {formatMoney(product.price)}
            </div>

            <button
              disabled={soldOut}
              onClick={handleAdd}
              className={`w-full font-mono-custom text-sm font-medium py-3.5 px-6 rounded-full flex items-center justify-center gap-2 transition-all ${
                soldOut
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'btn-brand shadow-lg'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{soldOut ? 'Sold Out' : selectedSize ? `Add Size (${selectedSize}) to Cart` : 'Add to Cart'}</span>
            </button>

            {/* Customer Reviews Section */}
            <div className="pt-6 border-t border-[var(--rule)] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium text-[var(--ink)] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  <span>Customer Reviews ({productReviews.length})</span>
                </h3>
                <span className="font-mono text-xs text-amber-500 font-bold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400" /> {avgRating} / 5.0
                </span>
              </div>

              {/* Review Cards */}
              <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                {productReviews.length === 0 ? (
                  <p className="text-xs text-[var(--steel)] font-mono-custom italic py-2">
                    No reviews yet. Be the first to leave a review for this item!
                  </p>
                ) : (
                  productReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--rule)] space-y-1 text-xs font-mono-custom"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-[var(--ink)]">{rev.author}</span>
                        <span className="text-[10px] text-[var(--steel)]">{rev.date}</span>
                      </div>
                      <div className="flex text-amber-400 gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-[var(--steel)] pt-1 text-[11px] leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Write a Review Form */}
              <form onSubmit={handleReviewSubmit} className="p-3.5 bg-[var(--paper)] rounded-xl border border-[var(--rule)] space-y-2.5 font-mono-custom">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--steel)] block">
                  Write a Verified Review
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--steel)]">Rating:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        className="p-0.5 text-amber-400 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            star <= newRating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Your Name (e.g. Alex M.)"
                    className="px-3 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--paper-raised)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                  />
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="What did you think of this piece?"
                    className="px-3 py-1.5 rounded-lg border border-[var(--rule)] bg-[var(--paper-raised)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--grape)] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Review</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Product Image Zoom Lightbox */}
      <ProductImageZoomModal
        isOpen={isZoomOpen}
        imageSrc={images[activeImageIndex] || product.image}
        images={images}
        productName={product.name}
        onClose={() => setIsZoomOpen(false)}
      />
    </div>
  );
};

