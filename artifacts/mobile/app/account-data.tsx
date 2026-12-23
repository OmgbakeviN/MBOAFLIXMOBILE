import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { request } from '@/services/v2-api';

export default function AccountDataScreen(){
  const router=useRouter();const {token,deleteAccount}=useAuth();
  const {currentLanguage}=useLanguage();const fr=currentLanguage==='fr';
  const [password,setPassword]=useState(''),[busy,setBusy]=useState(false),[data,setData]=useState(''),[confirm,setConfirm]=useState(false),[notice,setNotice]=useState('');
  const button=(label:string,action:()=>void,disabled=false)=><Pressable disabled={disabled||busy} onPress={action} style={{padding:14,borderRadius:12,backgroundColor:'#D8B45A',opacity:(disabled||busy)?0.5:1}}><Text style={{color:'#111',fontWeight:'700',textAlign:'center'}}>{label}</Text></Pressable>;
  async function exportData(){
    if(!token)return;
    setBusy(true);try{setData(JSON.stringify(await request('auth/export/','GET',undefined,token),null,2));}
    catch{setNotice(fr?'Export indisponible':'Export unavailable');}finally{setBusy(false);}
  }
  async function remove(){
    setBusy(true);try{await deleteAccount(password);router.replace('/(tabs)/profile' as never);}
    catch{setNotice(fr?'Suppression impossible. Vérifiez le mot de passe et la connexion.':'Unable to delete. Check password and connection.');setConfirm(false);}finally{setBusy(false);}
  }
  return <SafeAreaView style={{flex:1,backgroundColor:'#0A0A0A'}}><ScrollView contentContainerStyle={{padding:22,gap:16}} keyboardShouldPersistTaps="handled">
    <Pressable onPress={()=>router.back()}><Text style={{color:'#D8B45A',fontSize:18}}>← {fr?'Retour':'Back'}</Text></Pressable>
    <Text style={{color:'#fff',fontSize:26,fontWeight:'800'}}>{fr?'Mes données':'My data'}</Text>
    {!token?button(fr?'Se connecter':'Sign in',()=>router.push('/login?redirect=/account-data' as never)):<>
      <Text style={{color:'#DDD'}}>{fr?'Consultez et copiez les données synchronisées avec votre compte.':'View and copy data synced to your account.'}</Text>
      {button(fr?'Afficher mes données':'Show my data',()=>{void exportData();})}
      {!!data&&<Text selectable style={{color:'#DDD',fontSize:12}}>{data}</Text>}
      <Text style={{color:'#fff',fontSize:19,fontWeight:'700'}}>{fr?'Supprimer mon compte':'Delete my account'}</Text>
      <Text style={{color:'#DDD'}}>{fr?'Cette action supprime définitivement votre compte et ses données du serveur.':'This permanently deletes your account and its server data.'}</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder={fr?'Mot de passe':'Password'} placeholderTextColor="#888" style={{color:'#fff',backgroundColor:'#222',padding:14,borderRadius:10}}/>
      {!confirm?button(fr?'Supprimer définitivement':'Delete permanently',()=>setConfirm(true),!password):<>
        <Text style={{color:'#E85A5A'}}>{fr?'Confirmer la suppression définitive ?':'Confirm permanent deletion?'}</Text>
        {button(fr?'Confirmer':'Confirm',()=>{void remove();},!password)}
        {button(fr?'Annuler':'Cancel',()=>setConfirm(false))}
      </>}
      {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:'#E85A5A'}}>{notice}</Text>}
    </>}
  </ScrollView></SafeAreaView>;
}
