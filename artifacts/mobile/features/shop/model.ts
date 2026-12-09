import type { RegionId } from '../passport/model';

export const SHOP_KEY = '@mboa_flix_shop_draft_v1';
export const CITIES = ['Yaoundé', 'Douala', 'Foumban', 'Kribi', 'Buea', 'Bafut'] as const;
export type City = typeof CITIES[number];
export const DELIVERY = ['ship', 'pickup', 'gift'] as const;
export type Delivery = typeof DELIVERY[number];
export const BRACELET_REGIONS = ['west','littoral','centre','north','southwest','northwest','east','adamawa','south','far-north'] as const satisfies readonly RegionId[];
export type ProductId = 'kit' | 'diary' | `bracelet:${RegionId}`;
export type CartItem = { id: ProductId; quantity: number };
export type ShopDraft = { cart: CartItem[]; delivery: Delivery | null; stamps: City[]; journal: string };
export const MAX_QUANTITY = 9;
export const EMPTY_DRAFT: ShopDraft = { cart: [], delivery: null, stamps: [], journal: '' };

export function isProductId(id: unknown): id is ProductId {
  return id === 'kit' || id === 'diary' || BRACELET_REGIONS.some(r => id === `bracelet:${r}`);
}
export function normalizeStamps(value: unknown): City[] {
  return Array.isArray(value) ? CITIES.filter(city => value.includes(city)) : [];
}
export function normalizeCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const result = new Map<ProductId, number>();
  for (const item of value) {
    if (!item || !isProductId(item.id) || !Number.isInteger(item.quantity) || item.quantity <= 0) continue;
    result.set(item.id, Math.min(MAX_QUANTITY, (result.get(item.id) ?? 0) + item.quantity));
  }
  return Array.from(result, ([id, quantity]) => ({ id, quantity }));
}
export function parseShopDraft(raw: string | null): ShopDraft {
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (!v || typeof v !== 'object') return { ...EMPTY_DRAFT };
    return { cart: normalizeCart(v.cart), delivery: DELIVERY.find(d => d === v.delivery) ?? null,
      stamps: normalizeStamps(v.stamps), journal: typeof v.journal === 'string' ? v.journal.slice(0, 2000) : '' };
  } catch { return { ...EMPTY_DRAFT }; }
}
export function changeQuantity(cart: CartItem[], id: ProductId, delta: 1 | -1): CartItem[] {
  const current = normalizeCart(cart);
  const existing = current.find(item => item.id === id);
  const quantity = Math.max(0, Math.min(MAX_QUANTITY, (existing?.quantity ?? 0) + delta));
  return existing
    ? current.map(item => item.id === id ? { id, quantity } : item).filter(item => item.quantity > 0)
    : quantity > 0 ? [...current, { id, quantity }] : current;
}
export function addStamp(stamps: City[], city: City): City[] {
  return normalizeStamps([...stamps, city]);
}
export function totalItems(cart: CartItem[]): number {
  return normalizeCart(cart).reduce((sum, item) => sum + item.quantity, 0);
}
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.kevinomgba.mobile';
