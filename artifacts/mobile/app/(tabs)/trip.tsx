import { useCatalog } from '@/hooks/useCatalog';
import React, { useState, useEffect } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useAccountStorage } from '@/hooks/useAccountStorage';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Feather from '@/components/FeatherCompat';
import { V2FeatureCard } from '@/components/V2FeatureCard';
import { TripPlanner } from '@/features/trip/TripPlanner';
import { buildPreview, DEFAULT_INPUT, formatBudget, parseDraft, SavedDraft, STORAGE_KEY, TripInput } from '@/features/trip/planner';
import { tripCopy } from '@/features/trip/copy';
import { DiaryJournal } from '@/features/shop/DiaryPassport';

const GOLD = '#D8B45A';
const BG = '#0A0A0A';
const EXAMPLES = [
  { kind: 'culture', id: 'c12', price: 28 },
  { kind: 'culture', id: 'c10', price: 45 },
  { kind: 'food', id: 'f1', price: 18 },
] as const;
function Action({ label, onPress, primary = false, disabled = false }: {label: string; onPress: () => void; primary?: boolean; disabled?: boolean}) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed}) => [styles.action,primary && styles.primary,(pressed || disabled) && {opacity:.5}]}><Text style={[styles.actionText,primary && {color:'#111'}]}>{label}</Text></Pressable>;
}

export default function TripScreen() {
  const {user,isReady}=useAuth();
  if(!isReady)return null;
  return <TripContent key={user?.id??'guest'}/>;
}
function TripContent() {
  const { CULTURE_ITEMS, FOOD_ITEMS, DOCUMENTARIES } = useCatalog();
function findContent(kind: string, id: string) {
  return kind === 'culture' ? CULTURE_ITEMS.find(x => x.id === id) : kind === 'food' ? FOOD_ITEMS.find(x => x.id === id) : DOCUMENTARIES.find(x => x.id === id);
}

  const storage=useAccountStorage('trip',STORAGE_KEY);
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage === 'fr' ? 'fr' : 'en';
  const c = tripCopy[lang];
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [input,setInput] = useState<TripInput>(DEFAULT_INPUT);
  const [draft,setDraft] = useState<SavedDraft | null>(null);
  const [notice,setNotice] = useState<keyof typeof c | null>(null);
  const [busy,setBusy] = useState(false);
  const [checks,setChecks] = useState<number[]>([]);
  useEffect(()=>{setInput(DEFAULT_INPUT);setDraft(null);setNotice(null);},[storage.scope]);
  const stops = draft ? buildPreview(draft.input) : [];
  const changed = draft !== null && JSON.stringify(input) !== JSON.stringify(draft.input);
  const changeInput = (value: TripInput) => {setInput(value); setNotice(null);};
  const generate = () => {
    const generated = buildPreview(input);
    setDraft({input:{...input,interests:[...input.interests]}, included:generated.map(x=>x.place.slug)});
    setNotice(null);
  };
  const toggleStop = (slug: string) => {setDraft(current=> current ? {...current,included:current.included.includes(slug) ? current.included.filter(x=>x!==slug) : [...current.included,slug]} : null);setNotice(null);};
  const save = async () => {
    if (!draft || !draft.included.length || changed || busy) return;
    setBusy(true);
    try {await storage.setItem(JSON.stringify(draft));setNotice('saved');}
    catch {setNotice('saveError');} finally {setBusy(false);}
  };
  const load = async () => {
    if (busy) return;
    setBusy(true);
    try {const raw = await storage.getItem(); if (!raw) {setNotice('empty');return;} const saved = parseDraft(raw);if(!saved){setNotice('restoreError');return;}setInput(saved.input);setDraft(saved);setNotice(null);}
    catch {setNotice('restoreError');} finally {setBusy(false);}
  };
  const clear = async () => {
    if (busy) return;
    setBusy(true);
    try {await storage.removeItem();setNotice('deleted');}
    catch {setNotice('clearError');} finally {setBusy(false);}
  };
  const openStory = (kind:string,id:string) => router.push(`/discover/${kind}/${id}` as never);
  const status = notice ? c[notice] : null;
  return <SafeAreaView style={styles.safe} edges={['top']}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content,{paddingBottom:Math.max(155,insets.bottom+145)}]}>
      <View style={styles.header}><View style={{flex:1}}><Text style={styles.title}>Mboa <Text style={{color:GOLD}}>Trip</Text></Text><Text style={styles.muted}>{c.subtitle}</Text></View><Pressable accessibilityRole="button" accessibilityLabel={c.load} disabled={busy} onPress={load} style={styles.iconButton}><Feather name="bookmark" size={22} color={GOLD}/></Pressable></View>
      <View style={styles.hero}>
        <LinearGradient colors={['#342610','#15110A','#151515']} start={{x:0,y:0}} end={{x:1,y:1}} style={StyleSheet.absoluteFill}/>
        <Feather name="compass" color={GOLD} size={34}/><Text style={styles.eyebrow}>{c.eyebrow}</Text><Text style={styles.heroTitle}>{c.hero}</Text><Text style={styles.body}>{c.intro}</Text>
      </View>
      <View style={styles.info}><Feather name="info" color={GOLD} size={19}/><Text style={[styles.small,{flex:1}]}>{c.preview}</Text></View>
      <TripPlanner lang={lang} input={input} onChange={changeInput} onGenerate={generate}/>
      {draft && <View style={{gap:12}}>
        <View style={styles.header}><Text style={styles.section}>{c.itinerary}</Text><Text style={styles.eyebrow}>{draft.input.days} {c.days}</Text></View>
        {changed && <View style={styles.info}><Text style={styles.small}>{c.changed}</Text></View>}
        {stops.map(stop=>{const p=stop.place;const content=findContent(p.kind,p.id);const active=draft.included.includes(p.slug);return <View key={p.slug} style={styles.stop}>
          <View style={styles.stopTop}><View style={{flex:1,gap:7}}><Text style={styles.eyebrow}>{c.range} {stop.dayFrom}–{stop.dayTo}</Text><Text style={styles.city}>{p.city}</Text><Text style={styles.body}>{p.note[lang]}</Text></View>{content && <Image source={content.image} style={styles.thumb} resizeMode="cover"/>}</View>
          {content && <Text style={styles.credit}>{c.photo} · {content.imageAttribution.author} · {content.imageAttribution.license}</Text>}
          <View style={styles.actions}><View style={{flex:1}}><Action label={c.details} onPress={()=>openStory(p.kind,p.id)}/></View><View style={{flex:1}}><Action label={active?c.remove:c.add} primary={!active} onPress={()=>toggleStop(p.slug)}/></View></View>
          {active && <View style={styles.inline}><Feather name="check-circle" color="#4CC38A" size={16}/><Text style={styles.green}>{c.selected}</Text></View>}
        </View>;})}
        <View style={styles.card}><Text style={styles.muted}>{c.budgetLabel}</Text><Text style={styles.amount}>{formatBudget(draft.input.budgetUsd,draft.input.currency,lang)}</Text>{draft.input.currency!=='USD' && <Text style={styles.small}>{c.fx}</Text>}<Text style={styles.small}>{c.noEstimate}</Text><Text style={styles.small}>{c.warning}</Text><Action label={c.save} primary disabled={busy || changed || !draft.included.length} onPress={save}/>{!draft.included.length && <Text style={styles.small}>{c.selectStop}</Text>}</View>
      </View>}
      <View style={styles.card}><View style={styles.inline}><Feather name="bookmark" size={20} color={GOLD}/><Text style={styles.section}>{c.offline}</Text></View><Text style={styles.small}>{storage.signedIn?(lang==='fr'?'Brouillon synchronisé avec votre compte. Connexion requise pour enregistrer.':'Draft synced to your account. Internet required to save.'):c.offlineNote}</Text><Action label={c.load} disabled={busy} onPress={load}/><Action label={c.clear} disabled={busy} onPress={clear}/>{typeof status==='string' && <Text accessibilityLiveRegion="polite" style={styles.small}>{status}</Text>}</View>
      <Text style={styles.section}>{c.booking}</Text><Text style={styles.small}>{c.bookingNote}</Text>
      {EXAMPLES.map((entry,i)=>{const content=findContent(entry.kind,entry.id);return <View key={entry.id} style={styles.card}><View style={styles.stopTop}>{content && <Image source={content.image} style={styles.thumb} resizeMode="cover"/>}<View style={{flex:1,gap:5}}><Text style={styles.eyebrow}>{c.example}</Text><Text style={styles.listTitle}>{c.bookingNames[i]}</Text><Text style={styles.muted}>{c.bookingTypes[i]}</Text><Text style={styles.eyebrow}>{formatBudget(entry.price,input.currency,lang)}</Text></View></View>{content && <Text style={styles.credit}>{c.photo} · {content.imageAttribution.author} · {content.imageAttribution.license}</Text>}<Action label={c.unavailable} disabled onPress={()=>{}}/></View>;})}
      <V2FeatureCard icon="book-open" eyebrow={t('v2.kitEyebrow')} title={t('v2.kitTitle')} description={t('v2.kitDescription')} action={t('v2.kitAction')} onPress={()=>router.push('/shop')}/>
      <DiaryJournal />
      <View style={styles.card}><View style={styles.header}><Text style={styles.section}>{c.checklist}</Text><Text style={styles.eyebrow}>{checks.length}/{c.checks.length}</Text></View><Text style={styles.small}>{c.checklistNote}</Text><View style={styles.progress}><View style={[styles.progressFill,{width:`${checks.length/c.checks.length*100}%`}]}/></View>{c.checks.map((item,index)=>{const checked=checks.includes(index);return <Pressable key={index} accessibilityRole="checkbox" accessibilityState={{checked}} onPress={()=>setChecks(old=>old.includes(index)?old.filter(x=>x!==index):[...old,index])} style={styles.checkRow}><Feather name={checked?'check-circle':'plus'} size={20} color={checked?'#4CC38A':GOLD}/><Text style={[styles.body,{flex:1},checked && {textDecorationLine:'line-through',color:'#9A958A'}]}>{item}</Text></Pressable>;})}</View>
      <V2FeatureCard icon="compass" eyebrow="NKAP AI" title={t('v2.tripIntroTitle')} description={`${t('v2.tripIntroDescription')} ${c.aiNote}`} action={c.ask} onPress={()=>router.push('/ai')}/>
    </ScrollView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({safe:{flex:1,backgroundColor:BG},content:{padding:18,gap:14},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},title:{fontSize:29,fontWeight:'800',color:'#F4F1EA'},muted:{color:'#AFA89C',fontSize:13,lineHeight:19},iconButton:{width:46,height:46,borderRadius:23,borderWidth:1,borderColor:'#4A3D1C',backgroundColor:'#151515',alignItems:'center',justifyContent:'center'},hero:{borderRadius:24,borderWidth:1,borderColor:'#4A3D1C',overflow:'hidden',padding:20,gap:9},heroTitle:{color:'#F4F1EA',fontSize:31,fontWeight:'800',lineHeight:36},eyebrow:{color:GOLD,fontSize:12,fontWeight:'800',letterSpacing:.6},body:{color:'#E0D8C9',fontSize:14,lineHeight:21},small:{color:'#B9B2A5',fontSize:12,lineHeight:19},info:{flexDirection:'row',gap:9,alignItems:'center',padding:12,backgroundColor:'#201A10',borderWidth:1,borderColor:'#4A3D1C',borderRadius:14},section:{color:'#F4F1EA',fontSize:20,fontWeight:'800',flexShrink:1},card:{backgroundColor:'#151515',borderRadius:20,borderWidth:1,borderColor:'#262626',padding:16,gap:11},stop:{backgroundColor:'#151515',borderRadius:20,borderWidth:1,borderColor:'#39301B',borderLeftWidth:3,borderLeftColor:GOLD,padding:14,gap:10},stopTop:{flexDirection:'row',alignItems:'center',gap:12},city:{fontSize:23,fontWeight:'800',color:'#F4F1EA'},thumb:{width:84,height:84,borderRadius:13,backgroundColor:'#262626'},credit:{color:'#AFA89C',fontSize:10,lineHeight:15},actions:{flexDirection:'row',gap:8},action:{minHeight:46,borderRadius:13,backgroundColor:'#262626',justifyContent:'center',alignItems:'center',paddingHorizontal:10,paddingVertical:10},actionText:{fontSize:13,fontWeight:'700',color:'#F4F1EA',textAlign:'center'},primary:{backgroundColor:GOLD},inline:{flexDirection:'row',gap:8,alignItems:'center'},green:{color:'#4CC38A',fontSize:12,fontWeight:'700'},amount:{color:GOLD,fontSize:26,fontWeight:'800'},listTitle:{color:'#F4F1EA',fontSize:16,fontWeight:'700'},progress:{height:7,backgroundColor:'#333',borderRadius:7,overflow:'hidden'},progressFill:{height:'100%',backgroundColor:GOLD},checkRow:{flexDirection:'row',alignItems:'center',gap:10,padding:12,borderRadius:12,backgroundColor:'#101010',borderWidth:1,borderColor:'#262626'}});
