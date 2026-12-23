import { useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/context/AuthContext';
import { request } from '@/services/v2-api';

export type StateKind='watchlist'|'trip'|'campus'|'passport'|'shop';
// Existing guest previews stay on this device. No automatic upload of other users' legacy data.
export function useAccountStorage(kind:StateKind,guestKey:string) {
  const {token,isReady,user}=useAuth();
  return useMemo(()=>{
    const key='@mboa_v2_guest:'+guestKey;
    const path='state/'+kind+'/';
    return {
      ready:isReady, scope:user?.id??'guest', signedIn:!!token,
      async getItem():Promise<string|null>{
        if(!isReady)throw new Error('Session loading');
        if(!token)return AsyncStorage.getItem(key);
        const result=await request<{data:unknown}>(path,'GET',undefined,token);
        return result.data===null?null:JSON.stringify(result.data);
      },
      async setItem(value:string){
        if(!isReady)throw new Error('Session loading');
        if(!token)return AsyncStorage.setItem(key,value);
        await request(path,'PUT',{data:JSON.parse(value)},token);
      },
      async removeItem(){
        if(!isReady)throw new Error('Session loading');
        if(!token)return AsyncStorage.removeItem(key);
        await request(path,'DELETE',undefined,token);
      },
    };
  },[kind,guestKey,token,isReady,user?.id]);
}
