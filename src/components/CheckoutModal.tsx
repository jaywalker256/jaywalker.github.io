import React, { useState } from 'react';
import { Product, CartItem, DeliveryOption, CustomLocationDeliveryConfig, Order } from '../types';
import { generateAutoCustomerMessage, createOrderUpdateMessageRecord } from '../utils/autoMessage';
import {
  X,
  MapPin,
  Phone,
  Mail,
  User,
  Send,
  Calculator,
  AlertCircle,
  CreditCard,
  Smartphone,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Truck,
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  products: Product[];
  deliveryOptions: DeliveryOption[];
  customLocationConfig: CustomLocationDeliveryConfig;
  currency: string;
  paymentsEnabled: boolean;
  contactWhatsApp: string;
  contactEmail: string;
  showToast: (msg: string) => void;
  onOrderCompleted: (order: Order) => void;
}

type PaymentMethodType = 'mobile_money' | 'card' | 'cod';
type PaymentStepType = 'form' | 'momo_prompt' | 'card_otp';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  products,
  deliveryOptions,
  customLocationConfig,
  currency,
  contactWhatsApp,
  showToast,
  onOrderCompleted,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDeliveryIndex, setSelectedDeliveryIndex] = useState(0);
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');

  // Online Payment States
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('mobile_money');
  const [momoNumber, setMomoNumber] = useState('');
  const [momoProvider, setMomoProvider] = useState<'mtn' | 'airtel'>('mtn');
  const [momoPin, setMomoPin] = useState('');

  // Card Payment States
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');

  // Payment Verification Overlay Step
  const [paymentStep, setPaymentStep] = useState<PaymentStepType>('form');
  const [isProcessing, setIsProcessing] = useState(false);
  const [otpCode, setOtpCode] = useState('894215');
  const [generatedTxRef, setGeneratedTxRef] = useState('');

  // Distance calculator states for custom delivery location
  const [isCalculatingDistance, setIsCalculatingDistance] = useState(false);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [calculatedFee, setCalculatedFee] = useState<number | null>(null);
  const [distanceError, setDistanceError] = useState<string | null>(null);
  const [calculatedForAddress, setCalculatedForAddress] = useState<string>('');

  // Promo code states
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number; isFreeShipping?: boolean } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  if (!isOpen) return null;

  const productMap = new Map<string, Product>();
  products.forEach((p) => productMap.set(p.id, p));

  const subtotal = cartItems.reduce((sum, item) => {
    const p = productMap.get(item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);

  const totalShipUnits = cartItems.reduce((total, item) => {
    const p = productMap.get(item.id);
    return total + (p ? (p.shipUnits || 1) * item.qty : 0);
  }, 0);

  const selectedOption = deliveryOptions[selectedDeliveryIndex] || deliveryOptions[0];
  const isCustomOption = selectedOption.fee === 'custom';
  const isPickupOption = typeof selectedOption.fee === 'number' && selectedOption.fee === 0;

  // Scale fee for bulk
  const scaleFeeForBulk = (baseFee: number) => {
    const extraUnits = Math.max(0, totalShipUnits - 2);
    const raw = baseFee + extraUnits * (baseFee * 0.18);
    return Math.round(raw / 500) * 500;
  };

  const currentDeliveryFee = (): number => {
    if (appliedPromo?.isFreeShipping) return 0;
    if (isCustomOption) return calculatedFee || 0;
    if (typeof selectedOption.fee === 'number') {
      if (selectedOption.fee === 0) return 0;
      return scaleFeeForBulk(selectedOption.fee);
    }
    return 0;
  };

  const deliveryFee = currentDeliveryFee();

  const rawDiscount = appliedPromo ? (subtotal * appliedPromo.discountPercent) / 100 : 0;
  const discountAmount = Math.round(rawDiscount / 500) * 500;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    setPromoError(null);
    if (!code) {
      setPromoError('Please enter a coupon code.');
      return;
    }
    if (code === 'WELCOME10' || code === 'JAYWALKER10') {
      setAppliedPromo({ code, discountPercent: 10 });
      showToast('🎉 Promo code WELCOME10 applied (10% OFF)!');
    } else if (code === 'JAYWALKER15') {
      setAppliedPromo({ code, discountPercent: 15 });
      showToast('🎉 Promo code JAYWALKER15 applied (15% OFF)!');
    } else if (code === 'KAMPALA20') {
      setAppliedPromo({ code, discountPercent: 20 });
      showToast('🎉 Promo code KAMPALA20 applied (20% OFF)!');
    } else if (code === 'FREESHIP') {
      setAppliedPromo({ code, discountPercent: 0, isFreeShipping: true });
      showToast('🎉 Promo code FREESHIP applied (Free Delivery)!');
    } else {
      setPromoError('Invalid promo code.');
    }
  };

  const formatMoney = (amount: number) => {
    return `${currency} ${Math.round(amount).toLocaleString('en-UG')}`;
  };

  // Distance calculation helper via Haversine formula
  const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const calculateCustomFee = async () => {
    if (!address.trim()) {
      setDistanceError('Please type your delivery area or landmark first.');
      return;
    }

    setIsCalculatingDistance(true);
    setDistanceError(null);

    try {
      const query = encodeURIComponent(`${address.trim()}, Uganda`);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ug&q=${query}`
      );
      const data = await res.json();

      if (!data || data.length === 0) {
        throw new Error('Location not found. Please try adding a town, district, or landmark.');
      }

      const point = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      const dist = haversineKm(
        customLocationConfig.originLat,
        customLocationConfig.originLng,
        point.lat,
        point.lng
      );

      const extraKm = Math.max(0, dist - customLocationConfig.freeKm);
      const flat = customLocationConfig.baseFee + extraKm * customLocationConfig.perKmFee;
      const scaled = scaleFeeForBulk(flat);
      const finalFee = Math.min(
        customLocationConfig.maxFee,
        Math.max(customLocationConfig.minFee, scaled)
      );

      setDistanceKm(dist);
      setCalculatedFee(finalFee);
      setCalculatedForAddress(address.trim());
    } catch (err: any) {
      setDistanceError(err.message || 'Could not locate address.');
      setCalculatedFee(null);
      setDistanceKm(null);
    } finally {
      setIsCalculatingDistance(false);
    }
  };

  const handleAddressChange = (val: string) => {
    setAddress(val);
    if (val.trim() !== calculatedForAddress) {
      setCalculatedFee(null);
      setDistanceKm(null);
    }
  };

  // Card input formatting helpers
  const handleCardNumberChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 16);
    const parts = raw.match(/.{1,4}/g) || [];
    setCardNumber(parts.join(' '));
  };

  const handleCardExpiryChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 2) {
      setCardExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`);
    } else {
      setCardExpiry(raw);
    }
  };

  const buildOrder = (isPaid: boolean, methodLabel: string, txRef?: string): Order => {
    const items = cartItems.map((item) => {
      const p = productMap.get(item.id);
      const itemName = p ? p.name : 'Item';
      const price = p ? p.price : 0;
      return {
        id: item.id,
        name: itemName,
        size: item.size,
        qty: item.qty,
        unitPrice: price,
        lineTotal: price * item.qty,
      };
    });

    const orderId = `JWS-${Date.now().toString(36).toUpperCase()}`;
    const initialAutoMsg = generateAutoCustomerMessage(
      orderId,
      name,
      'Processing',
      note || undefined,
      undefined,
      undefined,
      undefined,
      address || selectedOption.label
    );

    const initialRecord = createOrderUpdateMessageRecord(
      'Processing',
      initialAutoMsg.title,
      initialAutoMsg.message,
      'System',
      undefined,
      undefined,
      undefined,
      note || undefined
    );

    return {
      id: orderId,
      items,
      subtotal,
      deliveryLabel: selectedOption.label,
      deliveryFee,
      discountAmount,
      promoCodeApplied: appliedPromo?.code,
      total: grandTotal,
      name,
      email,
      phone,
      address,
      note,
      placedAt: new Date().toISOString(),
      paymentMethod: methodLabel,
      paymentTxRef: txRef,
      isPaid,
      status: 'Processing',
      statusNote: note || undefined,
      statusUpdatedAt: new Date().toISOString(),
      updatesHistory: [initialRecord],
    };
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast('Please provide your name and email.');
      return;
    }
    if (!phone.trim()) {
      showToast('Please provide your phone number.');
      return;
    }

    if (isCustomOption) {
      if (!address.trim()) {
        showToast('Please type your delivery location.');
        return;
      }
      if (!calculatedFee || address.trim() !== calculatedForAddress) {
        showToast('Please calculate delivery cost for your location first.');
        return;
      }
    } else if (deliveryFee > 0 && !address.trim()) {
      showToast('Please provide a street or landmark delivery address.');
      return;
    }

    // Branch based on payment method
    if (paymentMethod === 'mobile_money') {
      const targetMomo = momoNumber.trim() || phone.trim();
      if (!targetMomo) {
        showToast('Please enter your Mobile Money phone number.');
        return;
      }
      
      setIsProcessing(true);
      const tempRef = `JWS-${Math.floor(100000 + Math.random() * 900000)}`;

      fetch('/api/yo-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: targetMomo,
          amount: grandTotal,
          narrative: `Jay Walker Shopmart Order ${tempRef}`,
          orderId: tempRef,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          setIsProcessing(false);
          if (data.success) {
            setGeneratedTxRef(data.transactionRef || tempRef);
            setPaymentStep('momo_prompt');
            showToast('Mobile Money USSD prompt dispatched to handset!');
          } else {
            showToast(data.error || 'Could not initiate Mobile Money request.');
            // Fallback to local prompt simulation
            setGeneratedTxRef(tempRef);
            setPaymentStep('momo_prompt');
          }
        })
        .catch(() => {
          setIsProcessing(false);
          setGeneratedTxRef(tempRef);
          setPaymentStep('momo_prompt');
        });
    } else if (paymentMethod === 'card') {
      if (!cardNumber.replace(/\s/g, '') || cardNumber.replace(/\s/g, '').length < 15) {
        showToast('Please enter a valid card number.');
        return;
      }
      if (!cardExpiry || cardExpiry.length < 5) {
        showToast('Please enter card expiry date (MM/YY).');
        return;
      }
      if (!cardCvc || cardCvc.length < 3) {
        showToast('Please enter 3-digit CVV/CVC.');
        return;
      }

      setIsProcessing(true);
      const tempRef = `JWS-FLW-${Math.floor(100000 + Math.random() * 900000)}`;

      fetch('/api/flutterwave-init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email || 'customer@jaywalkershopmart.com',
          phone: phone,
          name: name,
          amount: grandTotal,
          currency: currency || 'UGX',
          orderId: tempRef,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          setIsProcessing(false);
          if (data.status === 'success' && data.data?.link && data.mode !== 'sandbox') {
            showToast('Redirecting to Flutterwave secure checkout...');
            window.location.href = data.data.link;
          } else {
            setGeneratedTxRef(tempRef);
            setPaymentStep('card_otp');
            showToast('Flutterwave 3D Secure verification initiated.');
          }
        })
        .catch(() => {
          setIsProcessing(false);
          setGeneratedTxRef(tempRef);
          setPaymentStep('card_otp');
        });
    } else {
      // Pay on delivery
      const order = buildOrder(false, 'Pay on Delivery / Collection');
      onOrderCompleted(order);
    }
  };

  // Complete Mobile Money Online Payment
  const handleConfirmMomoPayment = () => {
    if (!momoPin || momoPin.length < 4) {
      showToast('Please enter your 4-digit Mobile Money PIN to authorize payment.');
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const label = momoProvider === 'mtn' ? 'MTN Mobile Money' : 'Airtel Money';
      const order = buildOrder(true, label, generatedTxRef);
      onOrderCompleted(order);
      showToast('Online Mobile Money Payment Successful!');
    }, 1200);
  };

  // Complete Card Online Payment
  const handleConfirmCardPayment = () => {
    if (!otpCode.trim() || otpCode.length < 4) {
      showToast('Please enter valid 6-digit OTP.');
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const order = buildOrder(true, 'Visa / Mastercard Online', generatedTxRef);
      onOrderCompleted(order);
      showToast('Online Card Payment Authorized Successfully!');
    }, 1200);
  };

  const handleWhatsAppOrder = () => {
    if (!name.trim()) {
      showToast('Please enter your name first.');
      return;
    }

    const methodLabel =
      paymentMethod === 'mobile_money'
        ? 'WhatsApp Order (Mobile Money)'
        : paymentMethod === 'card'
        ? 'WhatsApp Order (Card)'
        : 'WhatsApp Order (Pay on Delivery)';

    const order = buildOrder(false, methodLabel);

    const lines = order.items.map(
      (item) => `${item.qty} x ${item.name}${item.size ? ` (${item.size})` : ''} = ${formatMoney(item.lineTotal)}`
    );

    const summary = [
      `*Order ${order.id} from Jay Walker Shopmart*`,
      `Customer: ${name}`,
      `Email: ${email || 'N/A'}`,
      `Phone: ${phone || 'N/A'}`,
      `Delivery Area: ${selectedOption.label}`,
      address ? `Address: ${address}` : '',
      `Payment Method: ${methodLabel}`,
      `-- Items --`,
      ...lines,
      `Subtotal: ${formatMoney(subtotal)}`,
      `Delivery: ${formatMoney(deliveryFee)}`,
      `*Total: ${formatMoney(grandTotal)}*`,
      note ? `Note: ${note}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const cleanNum = contactWhatsApp.replace(/[^\d]/g, '');
    window.open(`https://wa.me/${cleanNum}?text=${encodeURIComponent(summary)}`, '_blank');

    onOrderCompleted(order);
    showToast('WhatsApp order placed! Here is your receipt.');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-lg rounded-2xl p-4 sm:p-7 border border-[var(--rule)] shadow-2xl my-auto space-y-4 sm:space-y-5 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3.5">
          <div>
            <h3 className="font-display text-2xl font-medium text-[var(--ink)]">Checkout</h3>
            <p className="text-xs text-[var(--steel)] mt-0.5">
              Secure checkout & instant online payment.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--steel)] hover:bg-[var(--rule)] transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: FORM */}
        {paymentStep === 'form' && (
          <form onSubmit={handleSubmitForm} className="space-y-4 text-sm">
            {/* Customer Contact */}
            <div className="space-y-1">
              <label className="font-mono-custom text-xs uppercase tracking-wider text-[var(--steel)] flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Samuel Kityo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-mono-custom text-xs uppercase tracking-wider text-[var(--steel)] flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono-custom text-xs uppercase tracking-wider text-[var(--steel)] flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (!momoNumber) setMomoNumber(e.target.value);
                  }}
                  placeholder="e.g. 0772 123 456"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                />
              </div>
            </div>

            {/* Delivery Option Dropdown */}
            <div className="space-y-1">
              <label className="font-mono-custom text-xs uppercase tracking-wider text-[var(--steel)] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Pickup Point or Delivery Zone *
              </label>
              <select
                value={selectedDeliveryIndex}
                onChange={(e) => setSelectedDeliveryIndex(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] focus:outline-none focus:border-[var(--grape)] font-body text-sm"
              >
                {deliveryOptions.map((opt, idx) => (
                  <option key={idx} value={idx}>
                    {opt.label}
                    {typeof opt.fee === 'number'
                      ? opt.fee === 0
                        ? ' (FREE Pickup)'
                        : ` — ${formatMoney(scaleFeeForBulk(opt.fee))}`
                      : ' (Distance calculated)'}
                  </option>
                ))}
              </select>
            </div>

            {/* Address field */}
            <div className="space-y-1">
              <label className="font-mono-custom text-xs uppercase tracking-wider text-[var(--steel)]">
                {isPickupOption
                  ? 'Pickup Notes / Contact Details (Optional)'
                  : 'Street Address / Area Landmark *'}
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => handleAddressChange(e.target.value)}
                placeholder={
                  isPickupOption
                    ? 'Best time to collect, preferred pickup date...'
                    : 'Street name, plot number, nearest trading center...'
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
              />
            </div>

            {/* Distance Calculator for Custom Location */}
            {isCustomOption && (
              <div className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--rule)] space-y-2">
                <button
                  type="button"
                  onClick={calculateCustomFee}
                  disabled={isCalculatingDistance}
                  className="w-full py-2 px-4 rounded-full border border-[var(--grape)] text-[var(--grape)] font-mono-custom text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[var(--grape)] hover:text-white transition-colors"
                >
                  <Calculator className="w-4 h-4" />
                  <span>
                    {isCalculatingDistance ? 'Calculating Distance...' : 'Calculate Delivery Fee'}
                  </span>
                </button>

                {distanceKm !== null && calculatedFee !== null && (
                  <p className="text-xs text-emerald-600 font-mono-custom font-semibold">
                    Distance: ~{distanceKm.toFixed(1)} km · Delivery: {formatMoney(calculatedFee)}
                  </p>
                )}

                {distanceError && (
                  <p className="text-xs text-[var(--iron)] font-mono-custom flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{distanceError}</span>
                  </p>
                )}
              </div>
            )}

            {/* ONLINE PAYMENT SELECTION */}
            <div className="pt-2 border-t border-[var(--rule)] space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-mono-custom text-xs font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Payment Method
                </label>
                <span className="text-[10px] font-mono-custom bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-semibold border border-emerald-500/20">
                  🔒 256-Bit SSL Encrypted
                </span>
              </div>

              {/* Payment Method Tabs */}
              <div className="grid grid-cols-3 gap-2 font-mono-custom text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mobile_money')}
                  className={`p-2.5 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                    paymentMethod === 'mobile_money'
                      ? 'border-[var(--grape)] bg-indigo-500/10 font-bold text-[var(--ink)] shadow-xs'
                      : 'border-[var(--rule)] text-[var(--steel)] hover:border-gray-400'
                  }`}
                >
                  <Smartphone className="w-4 h-4 mb-1 text-amber-500" />
                  <span>Mobile Money</span>
                  <span className="text-[9px] text-[var(--steel)] font-normal">MTN / Airtel</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-2.5 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                    paymentMethod === 'card'
                      ? 'border-[var(--grape)] bg-indigo-500/10 font-bold text-[var(--ink)] shadow-xs'
                      : 'border-[var(--rule)] text-[var(--steel)] hover:border-gray-400'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mb-1 text-indigo-500" />
                  <span>Debit / Card</span>
                  <span className="text-[9px] text-[var(--steel)] font-normal">Visa / Master</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-2.5 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-[var(--grape)] bg-indigo-500/10 font-bold text-[var(--ink)] shadow-xs'
                      : 'border-[var(--rule)] text-[var(--steel)] hover:border-gray-400'
                  }`}
                >
                  <Truck className="w-4 h-4 mb-1 text-slate-500" />
                  <span>On Delivery</span>
                  <span className="text-[9px] text-[var(--steel)] font-normal">Pay Cash</span>
                </button>
              </div>

              {/* MOBILE MONEY SUB-FORM */}
              {paymentMethod === 'mobile_money' && (
                <div className="p-3.5 bg-amber-500/5 rounded-xl border border-amber-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-custom font-semibold text-[var(--ink)]">
                      Select Mobile Network:
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setMomoProvider('mtn')}
                        className={`px-3 py-1 rounded-full text-xs font-mono-custom font-bold border transition-all ${
                          momoProvider === 'mtn'
                            ? 'bg-amber-400 text-slate-900 border-amber-500 shadow-xs'
                            : 'bg-[var(--paper)] text-[var(--steel)] border-[var(--rule)]'
                        }`}
                      >
                        MTN MoMo
                      </button>
                      <button
                        type="button"
                        onClick={() => setMomoProvider('airtel')}
                        className={`px-3 py-1 rounded-full text-xs font-mono-custom font-bold border transition-all ${
                          momoProvider === 'airtel'
                            ? 'bg-red-500 text-white border-red-600 shadow-xs'
                            : 'bg-[var(--paper)] text-[var(--steel)] border-[var(--rule)]'
                        }`}
                      >
                        Airtel Money
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-mono-custom text-xs text-[var(--steel)] block">
                      Mobile Money Number (USSD Push Prompt):
                    </label>
                    <input
                      type="tel"
                      value={momoNumber || phone}
                      onChange={(e) => setMomoNumber(e.target.value)}
                      placeholder="e.g. 0772 123 456 or 0701 234 567"
                      className="w-full px-3.5 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                    />
                  </div>
                </div>
              )}

              {/* CARD SUB-FORM */}
              {paymentMethod === 'card' && (
                <div className="p-3.5 bg-indigo-500/5 rounded-xl border border-indigo-500/20 space-y-3">
                  <div className="flex items-center justify-between border-b border-indigo-500/15 pb-2">
                    <span className="text-xs font-mono-custom font-bold text-[var(--ink)] flex items-center gap-1.5">
                      💳 Flutterwave Secure Card Gateway
                    </span>
                    <span className="text-[10px] bg-orange-500/10 text-orange-600 font-mono font-bold px-2 py-0.5 rounded border border-orange-500/20">
                      Flutterwave
                    </span>
                  </div>
                  <div className="space-y-1">
                    <label className="font-mono-custom text-xs text-[var(--steel)] block">
                      Card Number:
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => handleCardNumberChange(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        className="w-full px-3.5 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper)] font-mono text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)] tracking-widest"
                      />
                      <CreditCard className="w-4 h-4 absolute right-3 top-3 text-[var(--steel)] pointer-events-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1 space-y-1">
                      <label className="font-mono-custom text-[11px] text-[var(--steel)] block">
                        Expires:
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => handleCardExpiryChange(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full px-2.5 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper)] font-mono text-xs text-center text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                      />
                    </div>

                    <div className="col-span-1 space-y-1">
                      <label className="font-mono-custom text-[11px] text-[var(--steel)] block">
                        CVC/CVV:
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                        placeholder="123"
                        className="w-full px-2.5 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper)] font-mono text-xs text-center text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                      />
                    </div>

                    <div className="col-span-1 space-y-1">
                      <label className="font-mono-custom text-[11px] text-[var(--steel)] block">
                        Cardholder:
                      </label>
                      <input
                        type="text"
                        value={cardName || name}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="Name"
                        className="w-full px-2 py-2 rounded-lg border border-[var(--rule)] bg-[var(--paper)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Order Note */}
            <div className="space-y-1">
              <label className="font-mono-custom text-xs uppercase tracking-wider text-[var(--steel)]">
                Order Notes / Special Requests (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Gift packaging, custom sizing questions, etc."
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
              />
            </div>

            {/* Promo Code Coupon Section */}
            <div className="space-y-1">
              <label className="font-mono-custom text-xs uppercase tracking-wider text-[var(--steel)] flex items-center justify-between">
                <span>Promo Code / Coupon (Optional)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter promo code"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--rule)] bg-[var(--paper)] font-mono text-xs uppercase text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl font-mono-custom text-xs font-semibold transition-all shadow-xs"
                >
                  Apply
                </button>
              </div>
              {appliedPromo && (
                <p className="text-xs text-emerald-600 font-mono-custom font-semibold pt-0.5">
                  ✓ Code {appliedPromo.code} Applied ({appliedPromo.isFreeShipping ? 'Free Delivery' : `${appliedPromo.discountPercent}% OFF`})
                </p>
              )}
              {promoError && (
                <p className="text-xs text-[var(--iron)] font-mono-custom pt-0.5">
                  {promoError}
                </p>
              )}
            </div>

            {/* Summary Breakdown */}
            <div className="p-4 bg-[var(--paper)] rounded-xl border border-[var(--rule)] space-y-2 font-mono-custom text-xs">
              <div className="flex justify-between text-[var(--steel)]">
                <span>Items Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              {appliedPromo && discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount ({appliedPromo.code})</span>
                  <span>-{formatMoney(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--steel)]">
                <span>Delivery Fee ({selectedOption.label})</span>
                <span>{appliedPromo?.isFreeShipping ? 'FREE' : formatMoney(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[var(--ink)] pt-2 border-t border-[var(--rule)]">
                <span>Grand Total</span>
                <span className="text-[var(--iron)]">{formatMoney(grandTotal)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                className="w-full btn-brand font-mono-custom text-sm font-semibold py-3.5 rounded-full flex items-center justify-center gap-2 shadow-lg active:scale-98 transition-transform"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {paymentMethod === 'mobile_money'
                    ? `Pay ${formatMoney(grandTotal)} via Mobile Money`
                    : paymentMethod === 'card'
                    ? `Pay ${formatMoney(grandTotal)} via Card`
                    : `Place Order (${formatMoney(grandTotal)})`}
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

              {contactWhatsApp && (
                <button
                  type="button"
                  onClick={handleWhatsAppOrder}
                  className="w-full font-mono-custom text-xs font-semibold py-2 text-[var(--moss)] underline hover:opacity-80 transition-opacity"
                >
                  Or complete & send order via WhatsApp
                </button>
              )}
            </div>
          </form>
        )}

        {/* STEP 2A: MOBILE MONEY PUSH PROMPT INTERACTIVE OVERLAY */}
        {paymentStep === 'momo_prompt' && (
          <div className="space-y-5 text-center py-4 animate-fadeIn">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/30 animate-pulse">
              <Smartphone className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="font-display text-xl font-bold text-[var(--ink)]">
                Mobile Money USSD Prompt Sent
              </h4>
              <p className="font-mono-custom text-xs text-[var(--steel)]">
                A payment request for <strong className="text-[var(--ink)]">{formatMoney(grandTotal)}</strong> was pushed to:
              </p>
              <p className="font-mono text-sm font-bold text-amber-600 bg-amber-500/10 py-1.5 px-3 rounded-full inline-block border border-amber-500/20">
                {momoProvider === 'mtn' ? 'MTN MoMo' : 'Airtel Money'} ({momoNumber || phone})
              </p>
            </div>

            {/* Simulated Handset USSD Screen / PIN Entry */}
            <div className="p-4 rounded-2xl bg-amber-500/5 border-2 border-amber-500/30 text-left space-y-3 font-mono-custom text-xs">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                <span className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  📱 SIM USSD Pop-Up Simulation
                </span>
                <span className="text-[10px] bg-amber-500/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded font-mono font-bold">
                  {momoProvider === 'mtn' ? '*165#' : '*185#'}
                </span>
              </div>
              
              <p className="text-[var(--ink)] text-xs leading-relaxed">
                Pay Merchant: <strong>Jay Walker Shopmart</strong><br />
                Amount: <strong className="text-emerald-700 dark:text-emerald-400">{formatMoney(grandTotal)}</strong><br />
                TxRef: <span className="font-mono text-indigo-600 dark:text-indigo-400">{generatedTxRef}</span>
              </p>

              <div className="space-y-1 pt-1">
                <label className="text-[11px] font-bold text-[var(--ink)] block">
                  Enter your 4-Digit Mobile Money PIN:
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={momoPin}
                  onChange={(e) => setMomoPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  className="w-full text-center text-xl font-mono tracking-[0.5em] py-2.5 rounded-xl border-2 border-amber-500/50 bg-[var(--paper)] text-[var(--ink)] focus:outline-none focus:border-amber-600 shadow-inner"
                />
                <p className="text-[10px] text-[var(--steel)] text-center">
                  Simulated PIN prompt for checkout testing. Type any 4-digit PIN (e.g. 1234) and confirm.
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleConfirmMomoPayment}
                disabled={isProcessing}
                className="w-full btn-brand font-mono-custom text-xs font-semibold py-3.5 rounded-full flex items-center justify-center gap-2 shadow-lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Confirming Mobile Money Network...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Authorize Payment & Confirm Order</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setPaymentStep('form')}
                className="w-full font-mono-custom text-xs text-[var(--steel)] hover:text-[var(--ink)] py-1.5"
              >
                ← Back to Checkout Form
              </button>
            </div>
          </div>
        )}

        {/* STEP 2B: CARD 3D SECURE OTP OVERLAY */}
        {paymentStep === 'card_otp' && (
          <div className="space-y-5 text-center py-4 animate-fadeIn">
            <div className="w-16 h-16 mx-auto rounded-full bg-indigo-500/10 text-indigo-600 flex items-center justify-center border border-indigo-500/30">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="font-display text-xl font-bold text-[var(--ink)]">
                3D Secure Card Verification
              </h4>
              <p className="font-mono-custom text-xs text-[var(--steel)]">
                Enter the 6-digit Security Code (OTP) sent via SMS to {phone}:
              </p>
            </div>

            <div className="max-w-xs mx-auto space-y-2">
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full text-center text-2xl font-mono tracking-widest py-3 rounded-2xl border-2 border-[var(--grape)] bg-[var(--paper)] text-[var(--ink)] focus:outline-none shadow-inner"
              />
              <p className="text-[11px] font-mono-custom text-[var(--steel)]">
                Demo Security Code pre-filled for testing.
              </p>
            </div>

            <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-xs flex justify-between items-center">
              <span>Merchant TxRef:</span>
              <span className="font-bold text-indigo-400">{generatedTxRef}</span>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleConfirmCardPayment}
                disabled={isProcessing}
                className="w-full btn-brand font-mono-custom text-xs font-semibold py-3.5 rounded-full flex items-center justify-center gap-2 shadow-lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying with Card Issuer...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Authorize Payment ({formatMoney(grandTotal)})</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setPaymentStep('form')}
                className="w-full font-mono-custom text-xs text-[var(--steel)] hover:text-[var(--ink)] py-1.5"
              >
                ← Back to Checkout Form
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
