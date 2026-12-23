import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { ApiError, readSession, request, writeSession } from '@/services/v2-api';

export interface AuthUser { id: string; name: string; email: string }
type Session = {user:AuthUser; token:string};
interface AuthContextValue {
  user: AuthUser | null; token: string | null; isAuthenticated: boolean; isReady: boolean;
  signIn: (credentials:{email:string;password:string})=>Promise<void>;
  register: (credentials:{name:string;email:string;password:string;acceptedTerms:boolean})=>Promise<void>;
  signOut: ()=>Promise<void>;
  deleteAccount: (password:string)=>Promise<void>;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({children}:{children:ReactNode}) {
  const [session,setSession]=useState<Session|null>(null);
  const [isReady,setIsReady]=useState(false);
  useEffect(()=>{
    let active=true;
    (async()=>{
      try {
        const token=await readSession();
        if(token) {
          const user=await request<AuthUser>('auth/me/','GET',undefined,token);
          if(active)setSession({token,user});
        }
      } catch(e) {
        if(e instanceof ApiError && e.status===401) await writeSession(null).catch(()=>{});
      } finally {if(active)setIsReady(true);}
    })();
    return()=>{active=false;};
  },[]);
  async function accept(next:Session) { await writeSession(next.token);setSession(next); }
  async function signIn(credentials:{email:string;password:string}) {await accept(await request<Session>('auth/login/','POST',credentials));}
  async function register(credentials:{name:string;email:string;password:string;acceptedTerms:boolean}) {await accept(await request<Session>('auth/register/','POST',credentials));}
  async function signOut() {
    const token=session?.token;
    await writeSession(null);
    setSession(null);
    if(token) await request('auth/logout/','POST',undefined,token).catch(()=>{});
  }
  async function deleteAccount(password:string) {
    if(!session)throw new Error('Sign in required');
    await request('auth/me/','DELETE',{password},session.token);
    await writeSession(null);setSession(null);
  }
  return <AuthContext.Provider value={{user:session?.user??null,token:session?.token??null,isAuthenticated:!!session,isReady,signIn,register,signOut,deleteAccount}}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value=useContext(AuthContext);
  if(!value)throw new Error('AuthProvider required.');
  return value;
}
