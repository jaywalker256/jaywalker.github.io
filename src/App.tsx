import React, { useState, useEffect } from 'react';
import { Product, CartItem, Order, HeroCardData, Review, DeliveryOption, AboutCard } from './types';
import { SITE, INITIAL_PRODUCTS } from './data/siteConfig';
import { fetchProducts, supabaseClient } from './lib/supabase';
import {
  subscribeProducts,
  saveProductInFirestore,
  deleteProductInFirestore,
  subscribeStoreDoc,
  saveStoreDoc,
  subscribeOrders,
  saveOrderInFirestore,
  subscribeReviews,
  saveReviewInFirestore,
  seedInitialDataIfEmpty
} from './lib/firebase';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Shop } from './components/Shop';
import { About } from './components/About';
import { Location } from './components/Location';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ReceiptModal } from './components/ReceiptModal';
import { InfoModal } from './components/InfoModal';
import { Toast } from './components/Toast';
import { AdminBar } from './components/AdminBar';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminProductModal } from './components/AdminProductModal';
import { AdminHeroCardModal } from './components/AdminHeroCardModal';
import { AdminPickupPointsModal } from './components/AdminPickupPointsModal';
import { AdminAboutModal } from './components/AdminAboutModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { OrderLookupModal } from './components/OrderLookupModal';
import { sendOrderEmailToBusiness, sendReviewEmailToBusiness, sendCustomerUpdateEmail } from './utils/emailNotifier';
import { generateAutoCustomerMessage, createOrderUpdateMessageRecord } from './utils/autoMessage';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('jws_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [stockOverrides, setStockOverrides] = useState<Record<string, any>>(() => {
    try {
      const saved = localStorage.getItem('jws_stock_overrides');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Admin Mode States
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem('jws_is_admin') === 'true';
  });
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
  const [adminAuthTab, setAdminAuthTab] = useState<'login' | 'changePassword'>('login');
  const [isAdminProductModalOpen, setIsAdminProductModalOpen] = useState(false);
  const [isAdminHeroCardModalOpen, setIsAdminHeroCardModalOpen] = useState(false);
  const [isAdminPickupPointsModalOpen, setIsAdminPickupPointsModalOpen] = useState(false);
  const [isAdminAboutModalOpen, setIsAdminAboutModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  // Workshop / About Content & 3 Feature Cards
  const [aboutText, setAboutText] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('jws_about_text');
      return saved || SITE.aboutText;
    } catch {
      return SITE.aboutText;
    }
  });

  const [aboutCards, setAboutCards] = useState<AboutCard[]>(() => {
    try {
      const saved = localStorage.getItem('jws_about_cards');
      if (saved) return JSON.parse(saved);
      return [
        {
          id: 'card-1',
          icon: 'scissors',
          title: 'Small Run Batches',
          description: 'Made in limited quantities of 10 to 50 pieces per run.',
        },
        {
          id: 'card-2',
          icon: 'shield',
          title: 'Heavy Duty Fabrics',
          description: 'High GSM cottons, selvedge denim, and reinforced stitching.',
        },
        {
          id: 'card-3',
          icon: 'heart',
          title: 'Local Craftsmanship',
          description: 'Cut, sewn, and finished directly in Kampala, Uganda.',
        },
      ];
    } catch {
      return [
        {
          id: 'card-1',
          icon: 'scissors',
          title: 'Small Run Batches',
          description: 'Made in limited quantities of 10 to 50 pieces per run.',
        },
        {
          id: 'card-2',
          icon: 'shield',
          title: 'Heavy Duty Fabrics',
          description: 'High GSM cottons, selvedge denim, and reinforced stitching.',
        },
        {
          id: 'card-3',
          icon: 'heart',
          title: 'Local Craftsmanship',
          description: 'Cut, sewn, and finished directly in Kampala, Uganda.',
        },
      ];
    }
  });

  const handleSaveAbout = (newText: string, newCards: AboutCard[]) => {
    setAboutText(newText);
    setAboutCards(newCards);
    localStorage.setItem('jws_about_text', newText);
    localStorage.setItem('jws_about_cards', JSON.stringify(newCards));
    saveStoreDoc('about', { aboutText: newText, aboutCards: newCards });
  };

  // Delivery Options, Pickup Points & Visiting Note State
  const [locationNote, setLocationNote] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('jws_location_note');
      return saved !== null ? saved : SITE.locationNote;
    } catch {
      return SITE.locationNote;
    }
  });

  const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOption[]>(() => {
    try {
      const saved = localStorage.getItem('jws_delivery_options');
      return saved ? JSON.parse(saved) : SITE.deliveryOptions;
    } catch {
      return SITE.deliveryOptions;
    }
  });

  const handleSaveDeliveryOptions = (options: DeliveryOption[], newLocationNote?: string) => {
    setDeliveryOptions(options);
    localStorage.setItem('jws_delivery_options', JSON.stringify(options));
    const targetNote = newLocationNote !== undefined ? newLocationNote : locationNote;
    if (newLocationNote !== undefined) {
      setLocationNote(newLocationNote);
      localStorage.setItem('jws_location_note', newLocationNote);
    }
    saveStoreDoc('delivery', { deliveryOptions: options, locationNote: targetNote });
  };

  const handleResetDeliveryOptions = () => {
    setDeliveryOptions(SITE.deliveryOptions);
    setLocationNote(SITE.locationNote);
    localStorage.removeItem('jws_delivery_options');
    localStorage.removeItem('jws_location_note');
    saveStoreDoc('delivery', { deliveryOptions: SITE.deliveryOptions, locationNote: SITE.locationNote });
  };

  // Customizable Hero Card Content
  const [heroCard, setHeroCard] = useState<HeroCardData>(() => {
    try {
      const saved = localStorage.getItem('jws_hero_card');
      return saved
        ? JSON.parse(saved)
        : {
            locationTag: 'Kampala, UG',
            badgeTag: '100% Hand Finished',
            headline: 'Limited runs. Zero mass production.',
            batchTag: 'Batch No. 04 · Limited Units Available',
          };
    } catch {
      return {
        locationTag: 'Kampala, UG',
        badgeTag: '100% Hand Finished',
        headline: 'Limited runs. Zero mass production.',
        batchTag: 'Batch No. 04 · Limited Units Available',
      };
    }
  });

  // Wishlist, Order History & Review States
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('jws_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [ordersHistory, setOrdersHistory] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('jws_orders_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem('jws_reviews');
      if (saved) return JSON.parse(saved);
      return [
        {
          id: 'REV-1',
          productId: 'prod_1',
          author: 'Grace A.',
          rating: 5,
          comment: 'Incredible craftsmanship and heavy structured canvas. Worth every shilling!',
          date: 'Jul 14, 2026',
        },
        {
          id: 'REV-2',
          productId: 'prod_2',
          author: 'David K.',
          rating: 5,
          comment: 'Perfect fit and unique design. Shipped fast to Kololo.',
          date: 'Aug 02, 2026',
        },
      ];
    } catch {
      return [];
    }
  });

  // Modal & Drawer UI States
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [sizeGuideProduct, setSizeGuideProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isOrderLookupOpen, setIsOrderLookupOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [infoModalType, setInfoModalType] = useState<'shipping' | 'terms' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleToggleWishlist = (productId: string) => {
    let next: string[];
    if (wishlist.includes(productId)) {
      next = wishlist.filter((id) => id !== productId);
      showToast('Item removed from wishlist.');
    } else {
      next = [...wishlist, productId];
      showToast('Saved to your wishlist! ♥');
    }
    setWishlist(next);
    localStorage.setItem('jws_wishlist', JSON.stringify(next));
  };

  const handleRemoveWishlist = (productId: string) => {
    const next = wishlist.filter((id) => id !== productId);
    setWishlist(next);
    localStorage.setItem('jws_wishlist', JSON.stringify(next));
  };

  const handleClearWishlist = () => {
    setWishlist([]);
    localStorage.removeItem('jws_wishlist');
    showToast('Wishlist cleared.');
  };

  const handleAddReview = (review: Review) => {
    saveReviewInFirestore(review);
    const next = [review, ...reviews];
    setReviews(next);
    localStorage.setItem('jws_reviews', JSON.stringify(next));

    // Send email notification to business email jayw18239@gmail.com
    const targetProduct = products.find((p) => p.id === review.productId);
    const pName = targetProduct ? targetProduct.name : 'Store Item';
    sendReviewEmailToBusiness(review, pName, SITE.shopName);
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    status: Order['status'],
    note?: string,
    riderPlate?: string,
    riderName?: string,
    riderPhone?: string
  ) => {
    let updatedCustomerName = '';
    let updatedOrderToSave: Order | null = null;

    const nextHistory = ordersHistory.map((o) => {
      if (o.id !== orderId) return o;

      updatedCustomerName = o.name;
      const targetNote = note !== undefined ? note : o.statusNote;
      const targetPlate = riderPlate !== undefined ? riderPlate : o.riderPlate;
      const targetName = riderName !== undefined ? riderName : o.riderName;
      const targetPhone = riderPhone !== undefined ? riderPhone : o.riderPhone;

      // Auto generate message for customer
      const autoMsg = generateAutoCustomerMessage(
        orderId,
        o.name,
        status,
        targetNote,
        targetPlate,
        targetName,
        targetPhone,
        o.address || o.deliveryLabel
      );

      // Attempt sending status update email to customer if email exists
      if (o.email) {
        sendCustomerUpdateEmail(
          o.email,
          o.name,
          autoMsg.title,
          autoMsg.message,
          orderId
        );
      }

      const msgRecord = createOrderUpdateMessageRecord(
        status,
        autoMsg.title,
        autoMsg.message,
        'Store Admin',
        targetName,
        targetPlate,
        targetPhone,
        targetNote
      );

      const existingHistory = o.updatesHistory || [];
      const updatedMessages = [msgRecord, ...existingHistory];

      const updated = {
        ...o,
        status,
        statusNote: targetNote,
        riderPlate: targetPlate,
        riderName: targetName,
        riderPhone: targetPhone,
        statusUpdatedAt: new Date().toISOString(),
        updatesHistory: updatedMessages,
      };
      updatedOrderToSave = updated;
      return updated;
    });

    setOrdersHistory(nextHistory);
    localStorage.setItem('jws_orders_history', JSON.stringify(nextHistory));
    if (updatedOrderToSave) {
      saveOrderInFirestore(updatedOrderToSave);
    }

    if (activeOrder && activeOrder.id === orderId) {
      const targetOrder = nextHistory.find((o) => o.id === orderId);
      if (targetOrder) {
        setActiveOrder(targetOrder);
      }
    }

    showToast(`Order ${orderId} set to "${status}" · Auto-message logged for ${updatedCustomerName || 'customer'}`);
  };

  const handleToggleOrderReview = (
    orderId: string,
    isReviewed: boolean,
    adminNotes?: string
  ) => {
    let updatedOrderToSave: Order | null = null;
    const nextHistory = ordersHistory.map((o) => {
      if (o.id !== orderId) return o;
      const updated: Order = {
        ...o,
        isReviewed,
        reviewedAt: isReviewed ? new Date().toISOString() : undefined,
        reviewedBy: isReviewed ? 'Store Admin' : undefined,
        adminNotes: adminNotes !== undefined ? adminNotes : o.adminNotes,
      };
      updatedOrderToSave = updated;
      return updated;
    });

    setOrdersHistory(nextHistory);
    localStorage.setItem('jws_orders_history', JSON.stringify(nextHistory));
    if (updatedOrderToSave) {
      saveOrderInFirestore(updatedOrderToSave);
    }

    if (activeOrder && activeOrder.id === orderId) {
      const targetOrder = nextHistory.find((o) => o.id === orderId);
      if (targetOrder) {
        setActiveOrder(targetOrder);
      }
    }

    showToast(
      `Order ${orderId} marked as ${isReviewed ? 'Reviewed & Verified' : 'Pending Review'}`
    );
  };

  // Load Theme
  useEffect(() => {
    const saved = localStorage.getItem('jws_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = (saved as 'light' | 'dark') || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
    document.documentElement.setAttribute('data-theme', initialTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('jws_theme', nextTheme);
  };

  // Master Real-time Sync with Firebase Firestore across all devices
  useEffect(() => {
    // Seed initial database content if empty
    seedInitialDataIfEmpty(
      INITIAL_PRODUCTS,
      SITE.aboutText,
      aboutCards,
      SITE.deliveryOptions,
      heroCard
    );

    // Subscribe to products in Firestore
    const unsubProducts = subscribeProducts((prods) => {
      if (prods && prods.length > 0) {
        setProducts(prods);
      }
    });

    // Subscribe to store content (about section)
    const unsubAbout = subscribeStoreDoc<{ aboutText: string; aboutCards: AboutCard[] }>('about', (data) => {
      if (data) {
        if (data.aboutText) setAboutText(data.aboutText);
        if (data.aboutCards) setAboutCards(data.aboutCards);
      }
    });

    // Subscribe to delivery & pickup points
    const unsubDelivery = subscribeStoreDoc<{ deliveryOptions: DeliveryOption[]; locationNote?: string }>('delivery', (data) => {
      if (data) {
        if (data.deliveryOptions) setDeliveryOptions(data.deliveryOptions);
        if (data.locationNote !== undefined) setLocationNote(data.locationNote);
      }
    });

    // Subscribe to hero card banner
    const unsubHero = subscribeStoreDoc<HeroCardData>('heroCard', (data) => {
      if (data) {
        setHeroCard(data);
      }
    });

    // Subscribe to customer orders with cloud-sync fallback
    const unsubOrders = subscribeOrders((ordersList) => {
      setOrdersHistory((prevLocal) => {
        const map = new Map<string, Order>();
        
        // 1. Add Firestore cloud orders
        if (ordersList && ordersList.length > 0) {
          ordersList.forEach((o) => map.set(o.id, o));
        }
        
        // 2. Add local orders if not in Firestore yet & push to Firestore
        if (prevLocal && prevLocal.length > 0) {
          prevLocal.forEach((o) => {
            if (!map.has(o.id)) {
              map.set(o.id, o);
              saveOrderInFirestore(o); // Push unsynced local order to Firestore
            }
          });
        }

        const merged = Array.from(map.values()).sort(
          (a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()
        );
        localStorage.setItem('jws_orders_history', JSON.stringify(merged));
        return merged;
      });
    });

    // Subscribe to adminConfig for real-time password sync across devices
    const unsubAdminConfig = subscribeStoreDoc<{ passcode?: string }>('adminConfig', (data) => {
      if (data && data.passcode) {
        localStorage.setItem('jws_admin_passcode', data.passcode);
      }
    });

    // Subscribe to reviews
    const unsubReviews = subscribeReviews((revsList) => {
      if (revsList && revsList.length > 0) {
        setReviews(revsList);
      }
    });

    return () => {
      unsubProducts();
      unsubAbout();
      unsubDelivery();
      unsubHero();
      unsubOrders();
      unsubAdminConfig();
      unsubReviews();
    };
  }, []);

  // Save Cart to LocalStorage
  useEffect(() => {
    localStorage.setItem('jws_cart', JSON.stringify(cart));
  }, [cart]);

  // Save Stock Overrides to LocalStorage
  useEffect(() => {
    localStorage.setItem('jws_stock_overrides', JSON.stringify(stockOverrides));
  }, [stockOverrides]);

  // Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Admin Actions
  const handleLoginAdminSuccess = () => {
    setIsAdmin(true);
    sessionStorage.setItem('jws_is_admin', 'true');
  };

  const handleLogoutAdmin = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('jws_is_admin');
    showToast('Exited Admin Mode.');
  };

  const handleOpenAddProduct = () => {
    setProductToEdit(null);
    setIsAdminProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setProductToEdit(prod);
    setIsAdminProductModalOpen(true);
  };

  const handleSaveHeroCard = (data: HeroCardData) => {
    setHeroCard(data);
    localStorage.setItem('jws_hero_card', JSON.stringify(data));
    saveStoreDoc('heroCard', data);
  };

  const handleSaveProduct = (updatedProduct: Product) => {
    saveProductInFirestore(updatedProduct);

    let nextProducts: Product[];
    const exists = products.some((p) => p.id === updatedProduct.id);

    if (exists) {
      nextProducts = products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    } else {
      nextProducts = [updatedProduct, ...products];
    }

    setProducts(nextProducts);
    localStorage.setItem('jws_custom_products', JSON.stringify(nextProducts));

    // Keep stockOverrides in sync with newly saved product stock
    setStockOverrides((prev) => {
      const next = { ...prev };
      if (updatedProduct.sizeStock) {
        next[updatedProduct.id] = { ...updatedProduct.sizeStock };
      } else {
        delete next[updatedProduct.id];
      }
      return next;
    });
  };

  const handleDeleteProduct = (productId: string) => {
    deleteProductInFirestore(productId);

    const nextProducts = products.filter((p) => p.id !== productId);
    setProducts(nextProducts);
    localStorage.setItem('jws_custom_products', JSON.stringify(nextProducts));
  };

  const handleResetCatalog = () => {
    if (window.confirm('Reset catalog back to original initial default products? All custom products will be cleared.')) {
      localStorage.removeItem('jws_custom_products');
      INITIAL_PRODUCTS.forEach((p) => saveProductInFirestore(p));
      setProducts(INITIAL_PRODUCTS);
      showToast('Catalog reset to initial default items.');
    }
  };

  // Helper: check remaining stock for product/size
  const getRemainingStock = (p: Product, size: string | null): number => {
    if (p.sizeStock) {
      if (size) {
        const override = stockOverrides[p.id];
        if (override && typeof override === 'object' && override[size] != null) {
          return override[size];
        }
        return p.sizeStock[size] ?? 0;
      } else {
        const sizes = p.sizes || Object.keys(p.sizeStock);
        return sizes.reduce((sum, s) => {
          const override = stockOverrides[p.id];
          const count = override && typeof override === 'object' && override[s] != null ? override[s] : p.sizeStock![s];
          return sum + Math.max(0, count || 0);
        }, 0);
      }
    }
    const override = stockOverrides[p.id];
    const madeNow = typeof override === 'number' ? override : p.editionMade;
    return Math.max(0, p.editionTotal - madeNow);
  };

  // Cart Operations
  const handleAddToCart = (id: string, size: string | null, qty = 1) => {
    const p = products.find((prod) => prod.id === id);
    if (!p) return;

    const available = getRemainingStock(p, size);
    const existingIndex = cart.findIndex((item) => item.id === id && item.size === size);
    const inCartQty = existingIndex >= 0 ? cart[existingIndex].qty : 0;
    const room = available - inCartQty;

    if (room <= 0) {
      showToast(`Sorry, no more stock available for ${p.name}${size ? ` (${size})` : ''}.`);
      return;
    }

    const added = Math.min(qty, room);
    if (existingIndex >= 0) {
      const updated = [...cart];
      updated[existingIndex].qty += added;
      setCart(updated);
    } else {
      setCart([...cart, { id, size, qty: added }]);
    }

    showToast(`Added ${p.name}${size ? ` (${size})` : ''} to cart!`);
  };

  const handleUpdateQty = (id: string, size: string | null, delta: number) => {
    const p = products.find((prod) => prod.id === id);
    if (!p) return;

    const available = getRemainingStock(p, size);
    const existingIndex = cart.findIndex((item) => item.id === id && item.size === size);
    if (existingIndex < 0) return;

    const currentQty = cart[existingIndex].qty;
    const newQty = currentQty + delta;

    if (newQty <= 0) {
      setCart(cart.filter((item) => !(item.id === id && item.size === size)));
    } else if (newQty > available) {
      showToast(`Only ${available} left in stock.`);
    } else {
      const updated = [...cart];
      updated[existingIndex].qty = newQty;
      setCart(updated);
    }
  };

  const handleRemoveItem = (id: string, size: string | null) => {
    setCart(cart.filter((item) => !(item.id === id && item.size === size)));
    showToast('Item removed from cart.');
  };

  // Complete Order
  const handleOrderCompleted = (order: Order) => {
    // Save order to Firestore so all admin & customer views update across all devices
    saveOrderInFirestore(order);

    // Decrement inventory stock in state and Firestore
    const newOverrides = { ...stockOverrides };
    order.items.forEach((item) => {
      const p = products.find((prod) => prod.id === item.id);
      if (!p) return;

      if (p.sizeStock && item.size) {
        const existingMap = typeof newOverrides[p.id] === 'object' ? { ...newOverrides[p.id] } : { ...p.sizeStock };
        const currentVal = existingMap[item.size] ?? p.sizeStock[item.size] ?? 0;
        const newVal = Math.max(0, currentVal - item.qty);
        existingMap[item.size] = newVal;
        newOverrides[p.id] = existingMap;

        // Sync product updated sizeStock to Firestore
        const updatedProduct = { ...p, sizeStock: { ...p.sizeStock, [item.size]: newVal } };
        saveProductInFirestore(updatedProduct);
      } else {
        const currentMade = typeof newOverrides[p.id] === 'number' ? newOverrides[p.id] : p.editionMade;
        const newMade = Math.min(p.editionTotal, currentMade + item.qty);
        newOverrides[p.id] = newMade;

        const updatedProduct = { ...p, editionMade: newMade };
        saveProductInFirestore(updatedProduct);
      }
    });

    setStockOverrides(newOverrides);
    
    // Save to device order history
    const nextHistory = [order, ...ordersHistory];
    setOrdersHistory(nextHistory);
    localStorage.setItem('jws_orders_history', JSON.stringify(nextHistory));

    setCart([]);
    setIsCheckoutOpen(false);
    setActiveOrder(order);

    // Send order email notification to business email jayw18239@gmail.com
    sendOrderEmailToBusiness(order, SITE.shopName);

    showToast('Order placed! Email notification sent to jayw18239@gmail.com');
  };

  const selectedProduct = products.find((p) => p.id === selectedProductId) || null;
  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col selection:bg-[var(--iron)] selection:text-white">
      {/* Admin Mode Bar */}
      <AdminBar
        isAdmin={isAdmin}
        onAddProduct={handleOpenAddProduct}
        onLogoutAdmin={handleLogoutAdmin}
        onResetCatalog={handleResetCatalog}
        onOpenPickupPoints={() => setIsAdminPickupPointsModalOpen(true)}
        onChangePassword={() => {
          setAdminAuthTab('changePassword');
          setIsAdminAuthOpen(true);
        }}
        onOpenAboutModal={() => setIsAdminAboutModalOpen(true)}
        onOpenOrders={() => setIsOrderLookupOpen(true)}
        unreviewedOrdersCount={ordersHistory.filter((o) => !o.isReviewed).length}
      />

      {/* Header */}
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        cartCount={totalCartCount}
        openCart={() => setIsCartOpen(true)}
        shopName={SITE.shopName}
        isAdmin={isAdmin}
        onOpenAdminAuth={() => {
          setAdminAuthTab('login');
          setIsAdminAuthOpen(true);
        }}
        onLogoutAdmin={handleLogoutAdmin}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenOrderLookup={() => setIsOrderLookupOpen(true)}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        <Hero
          shopName={SITE.shopName}
          tagline={SITE.tagline}
          heroSub={SITE.heroSub}
          heroCard={heroCard}
          isAdmin={isAdmin}
          onEditHeroCard={() => setIsAdminHeroCardModalOpen(true)}
        />

        <Shop
          products={products}
          currency={SITE.currency}
          onOpenProduct={(id) => setSelectedProductId(id)}
          onAddToCart={(id, size) => handleAddToCart(id, size)}
          stockOverrides={stockOverrides}
          isAdmin={isAdmin}
          onEditProduct={handleOpenEditProduct}
          onAddProduct={handleOpenAddProduct}
          onDeleteProduct={handleDeleteProduct}
          wishlistIds={wishlist}
          onToggleWishlist={handleToggleWishlist}
          reviews={reviews}
        />

        <About
          aboutText={aboutText}
          aboutCards={aboutCards}
          isAdmin={isAdmin}
          onEditAbout={() => setIsAdminAboutModalOpen(true)}
        />

        <Location
          locationName={SITE.locationName}
          locationAddress={SITE.locationAddress}
          locationHours={SITE.locationHours}
          locationNote={locationNote}
          mapEmbedUrl={SITE.mapEmbedUrl}
          deliveryOptions={deliveryOptions}
          isAdmin={isAdmin}
          onOpenPickupPointsModal={() => setIsAdminPickupPointsModalOpen(true)}
        />

        <FAQ faq={SITE.faq} />
      </main>

      {/* Footer */}
      <Footer
        shopName={SITE.shopName}
        contactEmail={SITE.contactEmail}
        contactWhatsApp={SITE.contactWhatsApp}
        tiktok={SITE.tiktok}
        onOpenInfo={(type) => setInfoModalType(type)}
        isAdmin={isAdmin}
        onOpenAdminAuth={() => setIsAdminAuthOpen(true)}
        onLogoutAdmin={handleLogoutAdmin}
        onOpenOrderLookup={() => setIsOrderLookupOpen(true)}
      />

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        currency={SITE.currency}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
        onOpenSizeGuide={(p) => setSizeGuideProduct(p)}
        stockOverrides={stockOverrides}
        showToast={showToast}
        isAdmin={isAdmin}
        onEditProduct={handleOpenEditProduct}
        reviews={reviews}
        onAddReview={handleAddReview}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistIds={wishlist}
        products={products}
        currency={SITE.currency}
        onRemoveWishlist={handleRemoveWishlist}
        onAddToCart={(id, size) => handleAddToCart(id, size)}
        onClearWishlist={handleClearWishlist}
      />

      <OrderLookupModal
        isOpen={isOrderLookupOpen}
        onClose={() => setIsOrderLookupOpen(false)}
        ordersHistory={ordersHistory}
        currency={SITE.currency}
        onOpenReceipt={(order) => setActiveOrder(order)}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onToggleOrderReview={handleToggleOrderReview}
        isAdmin={isAdmin}
        products={products}
      />

      <SizeGuideModal
        product={sizeGuideProduct}
        onClose={() => setSizeGuideProduct(null)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        products={products}
        currency={SITE.currency}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        products={products}
        deliveryOptions={deliveryOptions}
        customLocationConfig={SITE.customLocationDelivery}
        currency={SITE.currency}
        paymentsEnabled={SITE.paymentsEnabled}
        contactWhatsApp={SITE.contactWhatsApp}
        contactEmail={SITE.contactEmail}
        showToast={showToast}
        onOrderCompleted={handleOrderCompleted}
      />

      <ReceiptModal
        order={activeOrder}
        currency={SITE.currency}
        shopName={SITE.shopName}
        onClose={() => setActiveOrder(null)}
      />

      <InfoModal
        isOpen={!!infoModalType}
        type={infoModalType}
        onClose={() => setInfoModalType(null)}
        shippingText={SITE.shippingText}
        returnsText={SITE.returnsText}
        termsText={SITE.termsText}
        privacyText={SITE.privacyText}
      />

      {/* Admin Modals */}
      <AdminAuthModal
        isOpen={isAdminAuthOpen}
        onClose={() => setIsAdminAuthOpen(false)}
        onLoginSuccess={handleLoginAdminSuccess}
        showToast={showToast}
        isAdmin={isAdmin}
        initialTab={adminAuthTab}
      />

      <AdminHeroCardModal
        isOpen={isAdminHeroCardModalOpen}
        heroCard={heroCard}
        onClose={() => setIsAdminHeroCardModalOpen(false)}
        onSave={handleSaveHeroCard}
        showToast={showToast}
      />

      <AdminProductModal
        isOpen={isAdminProductModalOpen}
        productToEdit={productToEdit}
        onClose={() => setIsAdminProductModalOpen(false)}
        onSave={handleSaveProduct}
        onDelete={handleDeleteProduct}
        showToast={showToast}
      />

      <AdminPickupPointsModal
        isOpen={isAdminPickupPointsModalOpen}
        onClose={() => setIsAdminPickupPointsModalOpen(false)}
        deliveryOptions={deliveryOptions}
        locationNote={locationNote}
        onSave={handleSaveDeliveryOptions}
        onResetDefaults={handleResetDeliveryOptions}
        showToast={showToast}
        currency={SITE.currency}
      />

      <AdminAboutModal
        isOpen={isAdminAboutModalOpen}
        aboutText={aboutText}
        aboutCards={aboutCards}
        onClose={() => setIsAdminAboutModalOpen(false)}
        onSave={handleSaveAbout}
        showToast={showToast}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
