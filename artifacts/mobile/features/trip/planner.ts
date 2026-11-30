/** Local UI preview only. No bookings, verified prices or routing claims. */
export const INTERESTS = ['food', 'music', 'hiking', 'history', 'art', 'beaches', 'wildlife'] as const;
export type Interest = typeof INTERESTS[number];
export type Currency = 'USD' | 'XAF' | 'EUR';
export type Language = 'fr' | 'en';
export interface TripInput { days: number; budgetUsd: number; currency: Currency; interests: Interest[] }
export interface Place { slug: string; city: string; interests: readonly Interest[]; kind: 'culture' | 'food' | 'documentary'; id: string; note: Record<Language, string> }
export const PLACES: readonly Place[] = [
  { slug: 'douala', city: 'Douala', interests: ['food','music'], kind: 'culture', id: 'c1', note: { fr: 'Découvrir le makossa et la gastronomie sawa.', en: 'Explore makossa and Sawa cuisine.' } },
  { slug: 'foumban', city: 'Foumban', interests: ['history','art'], kind: 'culture', id: 'c12', note: { fr: 'Explorer l’histoire bamoun, le palais et les arts du royaume.', en: 'Explore Bamum history, the royal palace and the kingdom’s arts.' } },
  { slug: 'kribi', city: 'Kribi', interests: ['beaches','food'], kind: 'culture', id: 'c21', note: { fr: 'Découvrir le patrimoine de la Lobé et la culture du littoral.', en: 'Discover the Lobé heritage landscape and coastal culture.' } },
  { slug: 'buea', city: 'Buea', interests: ['hiking'], kind: 'culture', id: 'c10', note: { fr: 'Se documenter sur le mont Cameroun et la course de l’Espoir.', en: 'Learn about Mount Cameroon and the Race of Hope.' } },
  { slug: 'dja', city: 'Dja', interests: ['wildlife'], kind: 'documentary', id: 'doc-dja', note: { fr: 'Découvrir la biodiversité et les enjeux de conservation du Dja.', en: 'Learn about the Dja’s biodiversity and conservation.' } },
];
export interface Stop { place: Place; dayFrom: number; dayTo: number }
export const DEFAULT_INPUT: TripInput = { days: 7, budgetUsd: 1200, currency: 'USD', interests: ['food','music'] };
export const STORAGE_KEY = '@mboa_flix_trip_preview_v1';
export function buildPreview(input: TripInput): Stop[] {
  const score = (p: Place) => p.interests.filter(i => input.interests.includes(i)).length;
  const ranked = PLACES.filter(p => score(p) > 0).sort((a,b) => score(b) - score(a));
  // Only a UI illustration; no route, cost or availability calculations.
  const places = ranked.slice(0, Math.max(1, Math.floor(input.days / 3)));
  if (!places.length) return [];
  const base = Math.floor(input.days / places.length);
  const extra = input.days % places.length;
  let day = 1;
  return places.map((place, index) => {
    const count = base + (index < extra ? 1 : 0);
    const stop = { place, dayFrom: day, dayTo: day + count - 1 };
    day += count;
    return stop;
  });
}
// Fixed illustrative rates: not current FX rates. Server will supply actual rates.
export function formatBudget(usd: number, currency: Currency, lang: Language): string {
  const amount = Math.round(usd * (currency === 'XAF' ? 600 : currency === 'EUR' ? 0.92 : 1));
  return `${amount.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} ${currency === 'XAF' ? 'FCFA' : currency}`;
}
export interface SavedDraft { input: TripInput; included: string[] }
export function parseDraft(raw: string): SavedDraft | null {
  try {
    const v = JSON.parse(raw);
    const x = v?.input;
    if (!x || !Number.isInteger(x.days) || x.days < 3 || x.days > 14 ||
      !Number.isInteger(x.budgetUsd) || x.budgetUsd < 200 || x.budgetUsd > 3000 || x.budgetUsd % 100 !== 0 ||
      !['USD','EUR','XAF'].includes(x.currency) || !Array.isArray(x.interests) || !x.interests.length ||
      !x.interests.every((i: Interest) => INTERESTS.includes(i)) || !Array.isArray(v.included)) return null;
    const input: TripInput = { days: x.days, budgetUsd: x.budgetUsd, currency: x.currency, interests: [...new Set<Interest>(x.interests)] };
    const allowed = buildPreview(input).map(s => s.place.slug);
    const included = [...new Set<string>(v.included.filter((s: string) => allowed.includes(s)))];
    return { input, included };
  } catch { return null; }
}
