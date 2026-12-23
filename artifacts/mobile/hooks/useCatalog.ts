import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { request } from '@/services/v2-api';
import { MOVIES as localMovies, CatalogRecord, toMovie } from '@/data/movies';
import { CULTURE_ITEMS as localCulture, FOOD_ITEMS as localFood } from '@/data/culture';
import { DOCUMENTARIES as localDocs } from '@/data/documentaries';
import type { Movie, CultureItem, FoodItem, EditorialDocumentary } from '@/types';

function useRemote<T>(kind:string) {
  return useQuery({queryKey:['v2-catalog',kind],queryFn:async()=>{
    const response=await request<{items:T[]}>('catalog/'+kind+'/');
    if(!Array.isArray(response.items))throw new Error('Invalid catalogue');
    return response.items;
  },staleTime:300000,retry:1});
}
type Editorial=CultureItem|FoodItem|EditorialDocumentary;
function useEditorial<T extends Editorial>(kind:string,local:T[]):T[] {
  const query=useRemote<Omit<T,'image'>&{imageUrl?:string}>(kind);
  return useMemo(()=>query.data===undefined?local:query.data.flatMap(item=>{
    if(!item||typeof item.id!=='string'||!item.description||!item.imageAttribution||!Array.isArray(item.sources))return [];
    const original=local.find(x=>x.id===item.id);
    const image=item.imageUrl?.startsWith('https://')?{uri:item.imageUrl}:original?.image;
    return image?[{...original,...item,image} as T]:[];
  }),[query.data,local]);
}
export function useCatalog(){
  const movies=useRemote<CatalogRecord>('films');
  const MOVIES=useMemo(()=>movies.data===undefined?localMovies:movies.data.filter(row=>row && typeof row.id==='string' && typeof row.title==='string' && Array.isArray(row.genres) && row.description && typeof row.description.en==='string' && row.youtube && typeof row.youtube.videoId==='string').map(toMovie),[movies.data]);
  const CULTURE_ITEMS=useEditorial('culture',localCulture);
  const FOOD_ITEMS=useEditorial('food',localFood);
  const DOCUMENTARIES=useEditorial('documentaries',localDocs);
  return useMemo(()=>{
    const SERIES_EPISODES=MOVIES.filter(x=>x.contentType==='episode');
    const SHORTS=MOVIES.filter(x=>x.contentType==='short');
    const FEATURED_MOVIE:Movie|undefined=MOVIES.find(x=>x.featured&&x.contentType==='movie')??MOVIES.find(x=>x.featured)??MOVIES[0];
    const byViews=(a:Movie,b:Movie)=>Number(!!b.trending)-Number(!!a.trending)||(b.viewCount??0)-(a.viewCount??0);
    const TRENDING=[...MOVIES].sort(byViews).slice(0,6);
    const NEW_RELEASES=[...MOVIES].sort((a,b)=>(b.publishedAt??'').localeCompare(a.publishedAt??'')).slice(0,8);
    return {catalogOffline:movies.isError,MOVIES,CULTURE_ITEMS,FOOD_ITEMS,DOCUMENTARIES,SERIES_EPISODES,SHORTS,FEATURED_MOVIE,TRENDING,NEW_RELEASES};
  },[MOVIES,CULTURE_ITEMS,FOOD_ITEMS,DOCUMENTARIES,movies.isError]);
}
