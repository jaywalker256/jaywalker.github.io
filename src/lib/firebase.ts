import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  writeBatch
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Product, AboutCard, DeliveryOption, Order, Review, HeroCardData } from '../types';

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Note: If firestoreDatabaseId is specified in config and not "(default)", pass it to getFirestore
export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Collections
const PRODUCTS_COLLECTION = 'products';
const STORE_CONTENT_COLLECTION = 'storeContent';
const ORDERS_COLLECTION = 'orders';
const REVIEWS_COLLECTION = 'reviews';

// Helper function to recursively remove undefined fields which cause Firestore setDoc/updateDoc to throw errors
function sanitizeForFirestore<T>(obj: T): T {
  if (obj === null || obj === undefined) {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForFirestore) as unknown as T;
  }
  if (typeof obj === 'object' && !(obj instanceof Date)) {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned as T;
  }
  return obj;
}

// --- PRODUCTS ---
export function subscribeProducts(onData: (products: Product[]) => void) {
  const colRef = collection(db, PRODUCTS_COLLECTION);
  return onSnapshot(colRef, (snapshot) => {
    const list: Product[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Product);
    });
    onData(list);
  }, (err) => {
    console.error('Error listening to products in Firestore:', err);
  });
}

export async function saveProductInFirestore(product: Product) {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
    const cleanProduct = sanitizeForFirestore(product);
    await setDoc(docRef, cleanProduct, { merge: true });
  } catch (err) {
    console.error('Failed to save product in Firestore:', err);
  }
}

export async function deleteProductInFirestore(productId: string) {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    await deleteDoc(docRef);
  } catch (err) {
    console.error('Failed to delete product in Firestore:', err);
  }
}

// --- STORE CONTENT (About, HeroCard, PickupPoints, etc.) ---
export function subscribeStoreDoc<T>(docId: string, onData: (data: T | null) => void) {
  const docRef = doc(db, STORE_CONTENT_COLLECTION, docId);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      onData(docSnap.data() as T);
    } else {
      onData(null);
    }
  }, (err) => {
    console.error(`Error listening to storeContent/${docId} in Firestore:`, err);
  });
}

export async function saveStoreDoc<T extends object>(docId: string, data: T) {
  try {
    const docRef = doc(db, STORE_CONTENT_COLLECTION, docId);
    const cleanData = sanitizeForFirestore(data);
    await setDoc(docRef, cleanData, { merge: true });
  } catch (err) {
    console.error(`Failed to save storeContent/${docId} in Firestore:`, err);
  }
}

// --- ORDERS ---
export function subscribeOrders(onData: (orders: Order[]) => void) {
  const colRef = collection(db, ORDERS_COLLECTION);
  return onSnapshot(colRef, (snapshot) => {
    const list: Order[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Order);
    });
    // Sort orders by placedAt descending
    list.sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());
    onData(list);
  }, (err) => {
    console.error('Error listening to orders in Firestore:', err);
  });
}

export async function saveOrderInFirestore(order: Order) {
  try {
    const docRef = doc(db, ORDERS_COLLECTION, order.id);
    const cleanOrder = sanitizeForFirestore(order);
    await setDoc(docRef, cleanOrder, { merge: true });
  } catch (err) {
    console.error('Failed to save order in Firestore:', err);
  }
}

// --- REVIEWS ---
export function subscribeReviews(onData: (reviews: Review[]) => void) {
  const colRef = collection(db, REVIEWS_COLLECTION);
  return onSnapshot(colRef, (snapshot) => {
    const list: Review[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Review);
    });
    onData(list);
  }, (err) => {
    console.error('Error listening to reviews in Firestore:', err);
  });
}

export async function saveReviewInFirestore(review: Review) {
  try {
    const docRef = doc(db, REVIEWS_COLLECTION, review.id);
    const cleanReview = sanitizeForFirestore(review);
    await setDoc(docRef, cleanReview, { merge: true });
  } catch (err) {
    console.error('Failed to save review in Firestore:', err);
  }
}

// --- SEED INITIAL DATA IF FIRESTORE IS EMPTY ---
export async function seedInitialDataIfEmpty(
  initialProducts: Product[],
  initialAboutText: string,
  initialAboutCards: AboutCard[],
  initialDeliveryOptions: DeliveryOption[],
  initialHeroCard: HeroCardData
) {
  try {
    const productsSnap = await getDocs(collection(db, PRODUCTS_COLLECTION));
    if (productsSnap.empty) {
      console.log('Seeding initial products to Firestore...');
      const batch = writeBatch(db);
      initialProducts.forEach((p) => {
        const docRef = doc(db, PRODUCTS_COLLECTION, p.id);
        batch.set(docRef, p);
      });
      await batch.commit();
    }

    const aboutSnap = await getDocs(collection(db, STORE_CONTENT_COLLECTION));
    if (aboutSnap.empty) {
      console.log('Seeding initial store content to Firestore...');
      await saveStoreDoc('about', { aboutText: initialAboutText, aboutCards: initialAboutCards });
      await saveStoreDoc('delivery', { deliveryOptions: initialDeliveryOptions });
      await saveStoreDoc('heroCard', initialHeroCard);
    }
  } catch (err) {
    console.error('Error seeding initial data to Firestore:', err);
  }
}
