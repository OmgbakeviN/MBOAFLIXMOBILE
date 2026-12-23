import { useCallback, useEffect, useRef, useState } from 'react';
import { useAccountStorage } from '@/hooks/useAccountStorage';
import { EMPTY_DRAFT, parseShopDraft, SHOP_KEY, ShopDraft } from './model';

export function useShopDraft() {
  const storage=useAccountStorage('shop',SHOP_KEY);
  const [draft,setDraft]=useState<ShopDraft>(EMPTY_DRAFT);
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const lock=useRef(false);
  const current=useRef<ShopDraft>(EMPTY_DRAFT);
  useEffect(()=>{
    let active=true;
    setReady(false);setError(false);current.current=EMPTY_DRAFT;setDraft(EMPTY_DRAFT);
    if(!storage.ready)return;
    storage.getItem().then(raw=>{
      if(!active)return;
      current.current=parseShopDraft(raw);
      setDraft(current.current);
      setReady(true);
    }).catch(()=>{if(active)setError(true);});
    return()=>{active=false;};
  },[storage]);
  const update=useCallback(async (fn:(old:ShopDraft)=>ShopDraft)=>{
    if(!ready||lock.current)return false;
    lock.current=true;setBusy(true);setError(false);
    try {
      const next=fn(current.current);
      await storage.setItem(JSON.stringify(next));
      current.current=next;setDraft(next);return true;
    } catch {setError(true);return false;}
    finally{lock.current=false;setBusy(false);}
  },[ready,storage]);
  return {draft,ready,busy,error,update};
}
