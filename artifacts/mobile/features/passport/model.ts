export type Lang = 'fr' | 'en';
export const REGIONS = [
  {id:'west',fr:'Ouest',en:'West',shortFr:'Ouest',shortEn:'West',stories:['c3','c4','c5','c9','c11','c12','c14','c15','c16'],dishes:['f4','f8','f9','f14','f25']},
  {id:'littoral',fr:'Littoral',en:'Littoral',shortFr:'Littoral',shortEn:'Littoral',stories:['c1','c7','c8'],dishes:['f1','f5','f11']},
  {id:'centre',fr:'Centre',en:'Centre',shortFr:'Centre',shortEn:'Centre',stories:['c2','c6','c7'],dishes:['f7','f11','f12','f13','f21']},
  {id:'north',fr:'Nord',en:'North',shortFr:'Nord',shortEn:'North',stories:['c18','c22'],dishes:['f22','f23','f24']},
  {id:'southwest',fr:'Sud-Ouest',en:'Southwest',shortFr:'S.-Ouest',shortEn:'SW',stories:['c10','c20'],dishes:['f2','f10','f20']},
  {id:'northwest',fr:'Nord-Ouest',en:'Northwest',shortFr:'N.-Ouest',shortEn:'NW',stories:['c5','c13','c14','c16','c19'],dishes:['f4','f9','f15','f19','f25']},
  {id:'east',fr:'Est',en:'East',shortFr:'Est',shortEn:'East',stories:['c6'],dishes:['f7','f13']},
  {id:'adamawa',fr:'Adamaoua',en:'Adamawa',shortFr:'Adamaoua',shortEn:'Adamawa',stories:[],dishes:['f22','f24']},
  {id:'south',fr:'Sud',en:'South',shortFr:'Sud',shortEn:'South',stories:['c2','c6','c21'],dishes:['f7','f11','f12','f13','f21']},
  {id:'far-north',fr:'Extrême-Nord',en:'Far North',shortFr:'Extr.-Nord',shortEn:'Far North',stories:['c17'],dishes:['f22','f23']},
] as const;
export type Region = typeof REGIONS[number];
export type RegionId = Region['id'];
export const DEMO_KEY = '@mboa_flix_passport_demo_v1';
export function isRegionId(value:unknown): value is RegionId {
  return typeof value==='string' && REGIONS.some(r=>r.id===value);
}
export function normalizeCollection(value:unknown): RegionId[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set(value.filter(isRegionId));
  return REGIONS.filter(r=>ids.has(r.id)).map(r=>r.id);
}
export function parseCollection(raw:string|null): RegionId[] {
  try { return normalizeCollection(raw===null?[]:JSON.parse(raw)); } catch { return []; }
}
export function collectRegion(ids:readonly RegionId[], id:RegionId):RegionId[] {
  return normalizeCollection([...ids,id]);
}
export function explorerUnlocked(ids:readonly RegionId[]):boolean {
  return normalizeCollection(ids).length===REGIONS.length;
}
