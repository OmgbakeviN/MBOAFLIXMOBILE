import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLanguage } from '@/context/LanguageContext';
import { COPY } from './copy';
import { City, parseShopDraft, SHOP_KEY } from './model';
import { Action, Card, Heading, s, StampGrid } from './ui';

export function DiaryPassport() {
  const router=useRouter();
  const {currentLanguage}=useLanguage();
  const c=COPY[currentLanguage];
  const [stamps,setStamps]=useState<City[]>([]);
  const [error,setError]=useState(false);
  useFocusEffect(useCallback(()=>{
    let active=true;
    setError(false);
    AsyncStorage.getItem(SHOP_KEY).then(raw=>{if(active)setStamps(parseShopDraft(raw).stamps);}).catch(()=>{if(active)setError(true);});
    return()=>{active=false;};
  },[]));
  return <View style={{marginBottom:16}}>
    <Card gold>
      <Text style={s.chip}>{c.demo}</Text><Heading>{c.passport}</Heading>
      <Text style={s.body}>{c.passportIntro}</Text>
      {error?<Text style={s.muted}>{c.storageError}</Text>:<><StampGrid c={c} stamps={stamps}/><Text style={s.eyebrow}>{stamps.length}/6 {c.stamped}</Text>{stamps.length===6&&<Text style={s.eyebrow}>{c.completed}</Text>}</>}
      <Action label={c.openShop} secondary onPress={()=>router.push('/shop')} icon="book-open"/>
    </Card>
  </View>;
}

export function DiaryJournal() {
  const router=useRouter();
  const {currentLanguage:lang}=useLanguage();
  const c=COPY[lang];
  const [note,setNote]=useState('');
  const [error,setError]=useState(false);
  useFocusEffect(useCallback(()=>{
    let active=true;
    setError(false);
    AsyncStorage.getItem(SHOP_KEY).then(raw=>{if(active)setNote(parseShopDraft(raw).journal);}).catch(()=>{if(active)setError(true);});
    return()=>{active=false;};
  },[]));
  return <Card>
    <Heading>Trip Journal · Smart Diary</Heading>
    <Text style={s.chip}>{c.demo}</Text>
    <Text style={s.body}>{error?c.storageError:note||(lang==='fr'?'Aucune note locale. Écrivez ou transcrivez une page dans le Smart Diary.':'No local note yet. Write or transcribe a page in the Smart Diary.')}</Text>
    <Action label={c.openShop} secondary onPress={()=>router.push('/shop')} icon="book-open"/>
  </Card>;
}
