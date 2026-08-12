import { Product, SiteConfig } from '../types';

export const SITE: SiteConfig = {
  shopName: "Jay Walker Shopmart",
  tagline: "Clothing made to be worn, not just owned.",
  heroSub: "Everyday wear cut, sewn, and finished in small batches — shirts, denim, outerwear, and layers built to hold up to real use.",
  contactEmail: "jayw18239@gmail.com",
  contactWhatsApp: "+256759924353",
  tiktok: "@djwalkerug0",
  currency: "UGX",
  aboutText: "Jay Walker Shopmart is a small clothing shop in Kampala focused on well-made everyday pieces — shirts, denim, jackets, and dresses selected or made in small runs rather than mass-produced. We care about how things fit and how they hold up after the tenth wash, not just how they look on day one.",

  locationName: "Jay Walker Kampala Workshop",
  locationAddress: "Plot 14, Kampala Road / Yule Rd, Central Kampala, Uganda",
  locationHours: "Mon–Sat, 9:00 AM – 6:00 PM",
  locationNote: "Walk-ins welcome for fitting and pickup. Convenient parking available behind Garden City Mall.",
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15959.02981358327!2d32.5765!3d0.3155!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x177dbb84c0c1b017%3A0x33446059c3629b35!2sKampala%2C%20Uganda!5e0!3m2!1sen!2sug!4v1700000000000!5m2!1sen!2sug",

  deliveryOptions: [
    { label: "Pickup — Kampala (near Garden City Mall)", fee: 0 },
    { label: "Pickup — Kampala (near Acacia Mall, Kololo)", fee: 0 },
    { label: "Pickup — Kampala (near Forest Mall, Lugogo)", fee: 0 },
    { label: "Pickup — Jinja (Main Taxi Park area)", fee: 0 },
    { label: "Pickup — Mbarara (Main Taxi Park area)", fee: 0 },
    { label: "Pickup — Gulu (Main Taxi Park area)", fee: 0 },
    { label: "Pickup — Mbale (Main Taxi Park area)", fee: 0 },
    { label: "Pickup — Arua (Main Taxi Park area)", fee: 0 },
    { label: "Pickup — Fort Portal (Main Taxi Park area)", fee: 0 },
    { label: "Door delivery — Kampala & Wakiso", fee: 5000 },
    { label: "Door delivery — Rest of Central region", fee: 8000 },
    { label: "Door delivery — Major upcountry towns", fee: 12000 },
    { label: "Door delivery — Other/remote areas", fee: 18000 },
    { label: "Door delivery — type your own location", fee: "custom" },
  ],

  customLocationDelivery: {
    originLat: 0.3476,
    originLng: 32.5825,
    baseFee: 3000,
    freeKm: 3,
    perKmFee: 600,
    minFee: 3000,
    maxFee: 60000,
  },

  shippingText: "Free pickup is available in Kampala, Jinja, Mbarara, Gulu, Mbale, Arua, and Fort Portal — choose your nearest point at checkout. Prefer door delivery? We deliver within Kampala & Wakiso in 1–3 business days, and to the rest of the country in 3–7 business days via courier, with the fee shown at checkout based on your area. You'll receive a call or WhatsApp message from us to confirm your pickup point or delivery address and arrange payment before dispatch.",
  returnsText: "If an item arrives damaged, the wrong size, or not what you ordered, contact us within 48 hours of delivery with photos and we'll arrange an exchange or refund. Unworn items with tags still on can be exchanged for a different size within 7 days — just reach out first.",
  termsText: "By ordering from Jay Walker Shopmart you agree to pay the listed price plus any delivery fee shown at checkout, arranged directly with us over email or WhatsApp. Prices are in UGX and may change without notice. We reserve the right to cancel an order (with a full refund of anything already paid) if an item sells out before payment is confirmed.",
  privacyText: "We collect your name, email, phone, and delivery address only to process and deliver your order, and to contact you about payment. We don't sell or share your information with third parties.",

  faq: [
    {
      q: "How much does delivery cost, and how long does it take?",
      a: "Delivery cost depends on your area — Kampala & Wakiso is the cheapest and fastest (1–3 business days), with the rest of the country taking 3–7 business days via courier. The exact fee for your area is shown automatically at checkout before you pay, so there's never a surprise cost. Free pickup is also available in Kampala, Jinja, Mbarara, Gulu, Mbale, Arua, and Fort Portal if you'd rather collect in person.",
    },
    {
      q: "How do I track my order?",
      a: "Once your order is placed we'll reach out by email or WhatsApp to confirm the details and let you know when it ships. If you paid online, you'll also get an emailed confirmation with your order number right away — just reply to that email any time for an update on where things stand.",
    },
    {
      q: "What's your returns and exchange policy?",
      a: "If an item arrives damaged, the wrong size, or not what you ordered, contact us within 48 hours of delivery with photos and we'll arrange an exchange or refund at no extra cost to you. Beyond that, unworn items with tags still attached can be exchanged for a different size within 7 days of delivery — just reach out first so we can confirm the swap before you send anything back.",
    },
    {
      q: "My item arrived damaged or wrong — what do I do?",
      a: "Email us at the address in the footer (or message us on WhatsApp) within 48 hours of delivery with a couple of photos of the item and the issue. We'll sort out a replacement or refund as quickly as we can — no need to fill out a form or wait on a call.",
    },
    {
      q: "What payment methods do you accept?",
      a: "Mobile Money (MTN / Airtel), Bank Transfer, Visa / Mastercard, and Cash on Delivery are all available — we'll confirm which works best for you by email or WhatsApp after you place an order.",
    },
    {
      q: "Can I cancel or change my order after placing it?",
      a: "Yes, as long as it hasn't shipped yet. Contact us as soon as possible by email or WhatsApp with your order number and what you'd like to change — we'll do our best to catch it before it goes out.",
    },
    {
      q: "How do I know what size to order?",
      a: "Every product with sizes has a \"Size guide\" link right next to the size options on its product page, with measurements in centimeters for chest and waist. If you're still unsure between two sizes, message us — we're happy to help you pick before you order.",
    },
  ],

  paymentsEnabled: false,
  orderConfirmationEmailsEnabled: false,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "jws-001",
    name: "Raw Denim Chore Jacket",
    category: "outerwear",
    shipUnits: 2,
    price: 185000,
    editionMade: 8,
    editionTotal: 25,
    description: "Constructed from heavyweight 14oz Japanese-style indigo raw selvedge denim. Triple-stitched seams, custom brass buttons, and reinforced front drop pockets built for decades of wear.",
    accent: "#2c3e50",
    images: [
      { src: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&q=80&w=800" },
      { src: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&q=80&w=800" }
    ],
    sizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 3, "M": 5, "L": 4, "XL": 5 }
  },
  {
    id: "jws-002",
    name: "Heavyweight Oxford Button-Down",
    category: "shirts",
    shipUnits: 1,
    price: 95000,
    editionMade: 14,
    editionTotal: 30,
    description: "Cut from 100% combed cotton Oxford cloth with a sturdy 220 GSM weight. Features a relaxed tailored fit, pearlized horn buttons, and a roll-collar design.",
    accent: "#34495e",
    images: [
      { src: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&q=80&w=800" },
      { src: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=800" }
    ],
    sizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 2, "M": 6, "L": 5, "XL": 3 }
  },
  {
    id: "jws-003",
    name: "Kampala Heavyweight Graphic Tee",
    category: "shirts",
    shipUnits: 1,
    price: 65000,
    editionMade: 22,
    editionTotal: 50,
    description: "260 GSM organic cotton single jersey with a drop-shoulder boxy fit. Hand silk-screen printed in our Kampala workshop with non-toxic water-based inks.",
    accent: "#ff5a3c",
    images: [
      { src: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800" },
      { src: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=800" }
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    sizeStock: { "XS": 2, "S": 5, "M": 8, "L": 7, "XL": 6 }
  },
  {
    id: "jws-004",
    name: "Pleated Wide-Leg Trousers",
    category: "pants",
    shipUnits: 1,
    price: 140000,
    editionMade: 12,
    editionTotal: 20,
    description: "Tailored from high-density cotton twill with twin forward pleats, side waist adjusters, and a generous straight cuff that drapes effortlessly over boots or sneakers.",
    accent: "#7c3aed",
    images: [
      { src: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=800" }
    ],
    sizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 1, "M": 3, "L": 2, "XL": 2 }
  },
  {
    id: "jws-005",
    name: "Oversized Loopback Fleece Hoodie",
    category: "outerwear",
    shipUnits: 2,
    price: 160000,
    editionMade: 18,
    editionTotal: 25,
    description: "Ultra-dense 450 GSM french terry fleece inside. Double-layer structured hood, deep kangaroo pocket, and rib-bound cuffs designed to maintain structure indefinitely.",
    accent: "#1fa088",
    images: [
      { src: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800" }
    ],
    sizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 2, "M": 3, "L": 1, "XL": 1 }
  },
  {
    id: "jws-006",
    name: "Pure Linen Band-Collar Shirt",
    category: "shirts",
    shipUnits: 1,
    price: 110000,
    editionMade: 9,
    editionTotal: 15,
    description: "Breathable 100% Normandy flax linen. Features a grandad band collar, curved hemline, and relaxed summer silhouette suited for warm tropical days.",
    accent: "#ffb800",
    images: [
      { src: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&q=80&w=800" }
    ],
    sizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 2, "M": 2, "L": 1, "XL": 1 }
  },
  {
    id: "jws-007",
    name: "Utility Canvas Cargo Pants",
    category: "pants",
    shipUnits: 2,
    price: 150000,
    editionMade: 10,
    editionTotal: 20,
    description: "Heavy cotton duck canvas with articulated knees, double-layer seat, and low-profile gusseted cargo pockets secured by concealed snap closures.",
    accent: "#8a9a7b",
    images: [
      { src: "https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&q=80&w=800" }
    ],
    sizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 2, "M": 4, "L": 3, "XL": 1 }
  },
  {
    id: "jws-008",
    name: "Unstructured Tropical Wool Blazer",
    category: "outerwear",
    shipUnits: 2,
    price: 240000,
    editionMade: 4,
    editionTotal: 10,
    description: "Lightweight, unlined Italian tropical wool blend. Soft natural shoulder padding, notch lapel, twin patch pockets, and working button cuffs.",
    accent: "#0ea5e9",
    images: [
      { src: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800" }
    ],
    sizes: ["S", "M", "L"],
    sizeStock: { "S": 1, "M": 3, "L": 2 }
  }
];
