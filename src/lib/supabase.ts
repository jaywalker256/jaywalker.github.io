import { createClient } from '@supabase/supabase-js';
import { Product } from '../types';
import { INITIAL_PRODUCTS } from '../data/siteConfig';

const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

const isConfigured = Boolean(
  SUPABASE_URL && 
  SUPABASE_ANON_KEY && 
  !SUPABASE_URL.includes('YOUR_') && 
  !SUPABASE_ANON_KEY.includes('YOUR_') &&
  !SUPABASE_URL.includes('nvdcfkynmsnfatgoluuu')
);

export const supabaseClient = isConfigured 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

interface DbProductRow {
  id: string;
  name: string;
  category: string;
  ship_units?: number;
  price: number;
  edition_made: number;
  edition_total: number;
  description: string;
  accent: string;
  images?: Array<{ src: string }>;
  image?: string;
  sizes?: string[];
  size_stock?: Record<string, number>;
}

export function mapDbProduct(row: DbProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    shipUnits: row.ship_units || 1,
    price: row.price,
    editionMade: row.edition_made,
    editionTotal: row.edition_total,
    description: row.description,
    accent: row.accent || '#2c3e50',
    images: row.images || (row.image ? [{ src: row.image }] : []),
    sizes: row.sizes || undefined,
    sizeStock: row.size_stock || undefined,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  if (!supabaseClient) {
    return INITIAL_PRODUCTS;
  }

  try {
    const { data, error } = await supabaseClient.from('products').select('*').order('name');
    if (error || !data || data.length === 0) {
      if (error) console.warn('Supabase product catalog unavailable, using default catalog.');
      return INITIAL_PRODUCTS;
    }
    return data.map(mapDbProduct);
  } catch {
    console.warn('Network issue fetching Supabase products, using local default catalog.');
    return INITIAL_PRODUCTS;
  }
}
