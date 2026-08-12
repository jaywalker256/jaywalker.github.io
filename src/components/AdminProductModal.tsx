import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { X, Save, Trash2, Plus, Image as ImageIcon, Check, Upload, Camera, Star, Loader2 } from 'lucide-react';

interface AdminProductModalProps {
  isOpen: boolean;
  productToEdit: Product | null;
  onClose: () => void;
  onSave: (product: Product) => void;
  onDelete?: (id: string) => void;
  showToast: (msg: string) => void;
}

/**
 * Utility to compress large phone images before storing in state/localStorage
 */
const compressAndReadImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDim = 1200;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          resolve(reader.result as string);
        }
      };
      img.onerror = () => resolve(reader.result as string);
      img.src = e.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export const AdminProductModal: React.FC<AdminProductModalProps> = ({
  isOpen,
  productToEdit,
  onClose,
  onSave,
  onDelete,
  showToast,
}) => {
  const isEditing = !!productToEdit;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Outerwear');
  const [price, setPrice] = useState<number>(120000);
  const [shipUnits, setShipUnits] = useState<number>(1);
  const [editionMade, setEditionMade] = useState<number>(0);
  const [editionTotal, setEditionTotal] = useState<number>(25);
  const [description, setDescription] = useState('');
  const [accent, setAccent] = useState('#6366f1');
  const [imageUrl, setImageUrl] = useState('');
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [newImageInput, setNewImageInput] = useState('');
  const [sizesStr, setSizesStr] = useState('S, M, L, XL');
  const [sizeStock, setSizeStock] = useState<Record<string, number>>({ S: 5, M: 8, L: 8, XL: 4 });

  useEffect(() => {
    if (!isOpen) return;
    if (productToEdit) {
      setName(productToEdit.name);
      setCategory(productToEdit.category);
      setPrice(productToEdit.price);
      setShipUnits(productToEdit.shipUnits || 1);
      setEditionMade(productToEdit.editionMade);
      setEditionTotal(productToEdit.editionTotal);
      setDescription(productToEdit.description);
      setAccent(productToEdit.accent || '#6366f1');
      setImageUrl(productToEdit.image || (productToEdit.images?.[0]?.src || ''));
      
      const extraImgs = productToEdit.images
        ? productToEdit.images.map((i) => i.src)
        : productToEdit.image ? [productToEdit.image] : [];
      setAdditionalImages(extraImgs);

      if (productToEdit.sizes && productToEdit.sizes.length > 0) {
        setSizesStr(productToEdit.sizes.join(', '));
      } else {
        setSizesStr('');
      }

      if (productToEdit.sizeStock) {
        setSizeStock({ ...productToEdit.sizeStock });
      } else {
        setSizeStock({});
      }
    } else {
      // Defaults for brand new product
      setName('');
      setCategory('Outerwear');
      setPrice(150000);
      setShipUnits(1);
      setEditionMade(0);
      setEditionTotal(20);
      setDescription('');
      setAccent('#6366f1');
      setImageUrl('https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80');
      setAdditionalImages(['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80']);
      setSizesStr('S, M, L, XL');
      setSizeStock({ S: 5, M: 8, L: 5, XL: 2 });
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  // Sync sizeStock keys whenever sizesStr changes
  const handleSizesChange = (val: string) => {
    setSizesStr(val);
    const parsedSizes = val
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    const newStock: Record<string, number> = {};
    parsedSizes.forEach((s) => {
      newStock[s] = sizeStock[s] !== undefined ? sizeStock[s] : 2;
    });
    setSizeStock(newStock);

    const totalFromSizes = Object.values(newStock).reduce<number>((a, b) => a + Math.max(0, Number(b) || 0), 0);
    if (parsedSizes.length > 0) {
      if (totalFromSizes > editionTotal) {
        setEditionTotal(totalFromSizes);
        setEditionMade(0);
      } else {
        setEditionMade(Math.max(0, editionTotal - totalFromSizes));
      }
    }
  };

  const handleStockChange = (size: string, count: number) => {
    const validCount = Math.max(0, count);
    const nextSizeStock = {
      ...sizeStock,
      [size]: validCount,
    };
    setSizeStock(nextSizeStock);

    const totalFromSizes = Object.values(nextSizeStock).reduce<number>((a, b) => a + Math.max(0, Number(b) || 0), 0);
    if (totalFromSizes > editionTotal) {
      setEditionTotal(totalFromSizes);
      setEditionMade(0);
    } else {
      setEditionMade(Math.max(0, editionTotal - totalFromSizes));
    }
  };

  const handleAvailChange = (newAvail: number) => {
    const avail = Math.max(0, newAvail);
    if (avail > editionTotal) {
      setEditionTotal(avail);
      setEditionMade(0);
    } else {
      setEditionMade(editionTotal - avail);
    }

    // Auto distribute available units across sizeStock if sizes are defined
    const keys = Object.keys(sizeStock);
    if (keys.length > 0) {
      const base = Math.floor(avail / keys.length);
      let remainder = avail % keys.length;
      const nextMap: Record<string, number> = {};
      keys.forEach((k) => {
        nextMap[k] = base + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder--;
      });
      setSizeStock(nextMap);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newLoadedImages: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await compressAndReadImage(file);
        newLoadedImages.push(dataUrl);
      }

      if (newLoadedImages.length > 0) {
        setAdditionalImages((prev) => [...prev, ...newLoadedImages]);
        if (!imageUrl || additionalImages.length === 0) {
          setImageUrl(newLoadedImages[0]);
        }
        showToast(`Loaded ${newLoadedImages.length} image(s) from phone storage`);
      }
    } catch (err) {
      showToast('Error reading image from storage');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddImage = () => {
    if (newImageInput.trim()) {
      setAdditionalImages([...additionalImages, newImageInput.trim()]);
      if (!imageUrl) setImageUrl(newImageInput.trim());
      setNewImageInput('');
    }
  };

  const handleRemoveImage = (index: number) => {
    const targetSrc = additionalImages[index];
    const updated = additionalImages.filter((_, i) => i !== index);
    setAdditionalImages(updated);
    if (imageUrl === targetSrc) {
      if (updated.length > 0) {
        setImageUrl(updated[0]);
      } else {
        setImageUrl('');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast('Please provide a product name.');
      return;
    }

    const parsedSizes = sizesStr
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    const finalImages = additionalImages.length > 0
      ? additionalImages.map((src) => ({ src }))
      : imageUrl ? [{ src: imageUrl }] : [];

    const newProduct: Product = {
      id: productToEdit ? productToEdit.id : `prod-${Date.now()}`,
      name: name.trim(),
      category: category.trim() || 'Custom',
      price: Number(price) || 0,
      shipUnits: Number(shipUnits) || 1,
      editionMade: Number(editionMade) || 0,
      editionTotal: Number(editionTotal) || 1,
      description: description.trim(),
      accent: accent || '#6366f1',
      image: imageUrl || (finalImages[0]?.src || ''),
      images: finalImages,
      sizes: parsedSizes.length > 0 ? parsedSizes : undefined,
      sizeStock: parsedSizes.length > 0 ? sizeStock : undefined,
    };

    onSave(newProduct);
    showToast(`Product "${newProduct.name}" saved successfully!`);
    onClose();
  };

  const handleDelete = () => {
    if (!productToEdit || !onDelete) return;
    if (window.confirm(`Are you sure you want to delete "${productToEdit.name}"?`)) {
      onDelete(productToEdit.id);
      showToast(`Product "${productToEdit.name}" deleted.`);
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-2xl rounded-2xl border border-[var(--rule)] shadow-2xl p-6 sm:p-8 my-8 space-y-6 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--paper)] text-[var(--steel)] hover:text-[var(--ink)] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4">
          <div>
            <span className="font-mono-custom text-xs font-bold uppercase tracking-widest text-[var(--grape)]">
              Admin Privilege
            </span>
            <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
              {isEditing ? `Edit Product: ${productToEdit.name}` : 'Add New Product'}
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* General Fields */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Utility Anorak Jacket"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Outerwear, Headwear, Bag"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
                Price (UGX) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="1000"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
                Available Stock (Units) *
              </label>
              <input
                type="number"
                min="0"
                value={editionTotal - editionMade >= 0 ? editionTotal - editionMade : 0}
                onChange={(e) => {
                  const val = e.target.value;
                  const avail = val === '' ? 0 : Math.max(0, parseInt(val, 10) || 0);
                  handleAvailChange(avail);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border-2 border-[var(--grape)] font-mono-custom text-sm font-bold text-[var(--ink)] focus:outline-none"
              />
              <p className="text-[10px] font-mono-custom text-[var(--steel)] pt-0.5">
                Units currently in stock to buy
              </p>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
                Total Batch Production
              </label>
              <input
                type="number"
                min="1"
                value={editionTotal}
                onChange={(e) => {
                  const val = e.target.value;
                  const newTotal = val === '' ? 1 : Math.max(1, parseInt(val, 10) || 1);
                  const currentAvail = Math.max(0, editionTotal - editionMade);
                  setEditionTotal(newTotal);
                  setEditionMade(Math.max(0, newTotal - currentAvail));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
              />
              <p className="text-[10px] font-mono-custom text-[var(--steel)] pt-0.5">
                Sold/Claimed: {editionMade}
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description, fabric, artwork technique..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)] resize-none"
            />
          </div>

          {/* Sizes & Stock */}
          <div className="space-y-3 p-4 rounded-xl bg-[var(--paper)] border border-[var(--rule)]">
            <label className="block text-xs font-mono-custom font-semibold text-[var(--ink)] uppercase">
              Sizes & Stock Breakdown
            </label>
            <div className="space-y-1">
              <span className="text-[11px] font-mono-custom text-[var(--steel)]">
                Available Sizes (comma-separated, leave blank if one-size/no sizing):
              </span>
              <input
                type="text"
                value={sizesStr}
                onChange={(e) => handleSizesChange(e.target.value)}
                placeholder="e.g. S, M, L, XL"
                className="w-full px-3 py-2 rounded-lg bg-[var(--paper-raised)] border border-[var(--rule)] font-mono-custom text-xs text-[var(--ink)]"
              />
            </div>

            {Object.keys(sizeStock).length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {Object.keys(sizeStock).map((s) => (
                  <div key={s} className="space-y-1">
                    <label className="text-[10px] font-mono-custom font-bold text-[var(--steel)] uppercase block">
                      Size {s} Stock:
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={sizeStock[s] ?? 0}
                      onChange={(e) => handleStockChange(s, Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-md bg-[var(--paper-raised)] border border-[var(--rule)] font-mono-custom text-xs text-center text-[var(--ink)]"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Images (Phone Storage Upload + URL input) */}
          <div className="space-y-4 p-4 rounded-xl bg-[var(--paper)] border border-[var(--rule)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono-custom font-semibold text-[var(--ink)] uppercase flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[var(--grape)]" />
                Product Gallery Images
              </label>
              <span className="text-[10px] font-mono-custom text-[var(--steel)]">
                Upload from phone or paste URL
              </span>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />

            {/* Upload Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-mono-custom text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer border border-indigo-500/30"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Compressing & Reading File(s)...</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4 text-amber-300" />
                    <Upload className="w-4 h-4" />
                    <span>Upload from Phone / Gallery</span>
                  </>
                )}
              </button>

              <div className="flex-1 flex gap-1.5">
                <input
                  type="url"
                  value={newImageInput}
                  onChange={(e) => setNewImageInput(e.target.value)}
                  placeholder="Or paste URL (https://...)"
                  className="flex-1 px-3 py-2 rounded-xl bg-[var(--paper-raised)] border border-[var(--rule)] font-mono-custom text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                />
                <button
                  type="button"
                  onClick={handleAddImage}
                  className="px-3 py-2 rounded-xl bg-[var(--iron)] text-white font-mono-custom text-xs font-semibold hover:opacity-90 flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add URL</span>
                </button>
              </div>
            </div>

            {/* Uploaded Thumbnails Manager */}
            {additionalImages.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[var(--rule)]">
                <div className="flex items-center justify-between text-[11px] font-mono-custom text-[var(--steel)]">
                  <span>Gallery Photos ({additionalImages.length})</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">★ Star = Main Product Cover</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {additionalImages.map((imgSrc, idx) => {
                    const isCover = imageUrl === imgSrc || (idx === 0 && !imageUrl);
                    return (
                      <div
                        key={idx}
                        className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all group ${
                          isCover
                            ? 'border-amber-500 shadow-md ring-2 ring-amber-500/30'
                            : 'border-[var(--rule)] bg-black/10'
                        }`}
                      >
                        <img src={imgSrc} alt="" className="w-full h-full object-cover" />

                        {/* Cover Badge */}
                        {isCover && (
                          <span className="absolute top-1 left-1 bg-amber-500 text-black px-1.5 py-0.5 rounded text-[9px] font-bold font-mono-custom flex items-center gap-0.5 shadow-sm z-10">
                            <Star className="w-2.5 h-2.5 fill-black" /> Cover
                          </span>
                        )}

                        {/* Hover / Touch Action Overlay */}
                        <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1.5 z-20">
                          {!isCover && (
                            <button
                              type="button"
                              onClick={() => setImageUrl(imgSrc)}
                              className="px-2 py-1 bg-amber-500 text-black text-[10px] font-bold rounded font-mono-custom flex items-center gap-1 hover:bg-amber-400 transition-colors w-full justify-center"
                              title="Set as Main Cover Image"
                            >
                              <Star className="w-3 h-3 fill-black" /> Set Cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="px-2 py-1 bg-rose-600 text-white text-[10px] font-bold rounded font-mono-custom flex items-center gap-1 hover:bg-rose-700 transition-colors w-full justify-center"
                            title="Delete Image"
                          >
                            <Trash2 className="w-3 h-3" /> Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--rule)]">
            {isEditing && onDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2.5 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 font-mono-custom text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Product
              </button>
            ) : <div />}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[var(--rule)] font-mono-custom text-xs text-[var(--steel)] hover:text-[var(--ink)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-brand px-6 py-2.5 rounded-xl font-mono-custom text-xs font-semibold flex items-center gap-2 shadow-md"
              >
                <Save className="w-4 h-4" />
                <span>Save Product</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
