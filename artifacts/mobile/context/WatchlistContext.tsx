import React, { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useAccountStorage } from '@/hooks/useAccountStorage';
import { useLanguage } from '@/context/LanguageContext';

interface WatchlistContextValue {
  movieIds:string[]; isReady:boolean; isSaved:(id:string)=>boolean;
  addMovie:(id:string)=>Promise<void>; removeMovie:(id:string)=>Promise<void>;
  toggleMovie:(id:string)=>Promise<void>; clearWatchlist:()=>Promise<void>;
}
const Context=createContext<WatchlistContextValue|undefined>(undefined);
export function WatchlistProvider({children}:{children:ReactNode}) {
  const storage=useAccountStorage('watchlist','watchlist');
  const {currentLanguage}=useLanguage();
  const [ids,setIds]=useState<string[]>([]);
  const [ready,setReady]=useState(false);
  const current=useRef<string[]>([]);
  const lock=useRef(false);
  const generation=useRef(0);
  useEffect(()=>{
    const run=++generation.current;
    current.current=[];setIds([]);setReady(false);
    if(!storage.ready)return;
    if(!storage.signedIn){setReady(true);return;}
    storage.getItem().then(raw=>{
      if(generation.current!==run)return;
      const parsed=raw?JSON.parse(raw):[];
      current.current=Array.isArray(parsed)?parsed.filter(x=>typeof x==='string'):[];
      setIds(current.current);setReady(true);
    }).catch(()=>{if(generation.current===run)Alert.alert(currentLanguage==='fr'?'Liste indisponible. Reconnectez-vous pour réessayer.':'Watchlist unavailable. Sign in again to retry.');});
    return()=>{generation.current++;};
  },[storage,currentLanguage]);
  async function change(fn:(old:string[])=>string[]){
    if(!ready||!storage.signedIn||lock.current)return;
    const run=generation.current;lock.current=true;
    try{
      const next=Array.from(new Set(fn(current.current)));
      await storage.setItem(JSON.stringify(next));
      if(generation.current===run){current.current=next;setIds(next);}
    }catch{Alert.alert(currentLanguage==='fr'?'Enregistrement impossible.':'Could not save changes.');}
    finally{lock.current=false;}
  }
  const value:WatchlistContextValue={movieIds:ids,isReady:ready,isSaved:id=>ids.includes(id),
    addMovie:id=>change(old=>[...old,id]),removeMovie:id=>change(old=>old.filter(x=>x!==id)),
    toggleMovie:id=>change(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]),clearWatchlist:()=>change(()=>[])};
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useWatchlist(){const value=useContext(Context);if(!value)throw new Error('WatchlistProvider required');return value;}
