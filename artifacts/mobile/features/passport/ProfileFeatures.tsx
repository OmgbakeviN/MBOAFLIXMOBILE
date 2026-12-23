import { useAuth } from '@/context/AuthContext';
import { useCatalog } from '@/hooks/useCatalog';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAccountStorage } from '@/hooks/useAccountStorage';
import { useRouter } from 'expo-router';
import Feather, { FeatherCompatName } from '@/components/FeatherCompat';
import { THEME } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useSettings } from '@/context/SettingsContext';
import { COPY } from './copy';
import { collectRegion, DEMO_KEY, explorerUnlocked, parseCollection, REGIONS, Region, RegionId } from './model';

const GOLD=THEME.gold, TEXT=THEME.text, MUTED='#B5B0A5';
function Button({label, onPress, icon, secondary=false, disabled=false}:{label:string;onPress:()=>void;icon?:FeatherCompatName;secondary?:boolean;disabled?:boolean}) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[s.button,secondary&&s.secondary,disabled&&{opacity:0.45},pressed&&{opacity:0.75}]}>
    {icon&&<Feather name={icon} color={secondary?GOLD:'#111'} size={17}/>}<Text style={[s.buttonText,secondary&&{color:GOLD}]}>{label}</Text>
  </Pressable>;
}
function Sheet({title, close, closeLabel, children}:{title:string;close:()=>void;closeLabel:string;children:React.ReactNode}) {
  return <Modal visible animationType="slide" onRequestClose={close}><SafeAreaView style={s.safe} edges={['top','bottom']}>
    <View style={s.header}><Text accessibilityRole="header" style={[s.title,{flex:1}]}>{title}</Text><Pressable style={s.close} accessibilityRole="button" accessibilityLabel={closeLabel} onPress={close}><Feather name="x" color={TEXT} size={22}/></Pressable></View>
    <ScrollView contentContainerStyle={s.sheetContent} keyboardShouldPersistTaps="handled">{children}</ScrollView>
  </SafeAreaView></Modal>;
}
function useCopy(){const {currentLanguage:lang}=useLanguage();return {lang,c:COPY[lang]};}
function RegionContent({region,query='',onOpen}:{region:Region;query?:string;onOpen:(path:string)=>void}) {
  const { CULTURE_ITEMS, FOOD_ITEMS } = useCatalog();
  const {lang,c}=useCopy();
  const stories=CULTURE_ITEMS.filter(x=>(region.stories as readonly string[]).includes(x.id));
  const dishes=FOOD_ITEMS.filter(x=>(region.dishes as readonly string[]).includes(x.id));
  const normalize=(str:string)=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const matches=(str:string)=>normalize(str).includes(normalize(query.trim()));
  const filteredStories=stories.filter(x=>matches(`${x.title[lang]} ${x.region?.[lang]??''}`));
  const filteredDishes=dishes.filter(x=>matches(`${x.name} ${x.region?.[lang]??''}`));
  return <>
    <Text style={s.sectionTitle}>{c.stories}</Text>
    {filteredStories.length===0?<Text style={s.body}>{query.trim()?c.noResults:c.noStories}</Text>:filteredStories.map(x=><Pressable accessibilityRole="button" key={x.id} style={s.item} onPress={()=>onOpen(`/discover/culture/${x.id}`)}><Feather name="book-open" color={GOLD} size={18}/><View style={{flex:1}}><Text style={s.itemTitle}>{x.title[lang]}</Text><Text style={s.muted}>{x.region?.[lang]}</Text></View><Feather name="chevron-right" color={GOLD} size={17}/></Pressable>)}
    <Text style={s.sectionTitle}>{c.dishes}</Text>
    {filteredDishes.length===0?<Text style={s.body}>{query.trim()?c.noResults:c.noDishes}</Text>:filteredDishes.map(x=><Pressable accessibilityRole="button" key={x.id} style={s.item} onPress={()=>onOpen(`/discover/food/${x.id}`)}><Feather name="coffee" color={GOLD} size={18}/><View style={{flex:1}}><Text style={s.itemTitle}>{x.name}</Text><Text style={s.muted}>{x.region?.[lang]}</Text></View><Feather name="chevron-right" color={GOLD} size={17}/></Pressable>)}
  </>;
}
export function PassportCard(){
  const {user,isReady}=useAuth();
  if(!isReady)return null;
  return <PassportContent key={user?.id??'guest'}/>;
}
function PassportContent(){
  const storage=useAccountStorage('passport',DEMO_KEY);
  const {lang,c}=useCopy(); const router=useRouter();
  const [demo,setDemo]=useState(false),[ids,setIds]=useState<RegionId[]>([]),[ready,setReady]=useState(false),[selected,setSelected]=useState<Region|null>(null),[picker,setPicker]=useState(false),[busy,setBusy]=useState(false);
  const writeLock=useRef(false);
  useEffect(()=>{let active=true;setReady(false);setIds([]);setDemo(false);if(!storage.ready)return;storage.getItem().then(raw=>{if(active)setIds(parseCollection(raw));}).catch(()=>{}).finally(()=>{if(active)setReady(true);});return()=>{active=false;};},[storage]);
  async function save(next:RegionId[]){if(!ready||writeLock.current)return;writeLock.current=true;setBusy(true);try{await storage.setItem(JSON.stringify(next));setIds(next);}catch{Alert.alert(c.localError);}finally{writeLock.current=false;setBusy(false);}}
  const count=demo?ids.length:0;
  function open(path:string){setSelected(null);setPicker(false);router.push(path as never);}
  return <>
    <LinearGradient colors={['#2A2210','#12100A']} style={s.passport}>
      <View style={s.row}><Text style={s.eyebrow}>{c.eyebrow}</Text><Feather name="award" color={GOLD} size={26}/></View>
      <Text style={s.heroTitle}>{c.passport}</Text><Text style={s.body}>{c.intro}</Text>
      {demo&&<Text style={s.demo}>{c.demo}</Text>}
      <View style={s.grid}>{REGIONS.map(r=>{const filled=demo&&ids.includes(r.id);return <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={`${r[lang]} · ${filled?c.preview:c.locked}`} onPress={()=>setSelected(r)} style={s.regionCell}>
        <View style={[s.regionCircle,filled&&s.regionFilled]}><Feather name={filled?'check':'lock'} color={filled?GOLD:'#80786A'} size={19}/></View><Text numberOfLines={2} style={[s.regionLabel,filled&&{color:GOLD}]}>{lang==='fr'?r.shortFr:r.shortEn}</Text>
      </Pressable>;})}</View>
      <View style={s.row}><Text style={s.count}>{count}/10</Text><Text style={[s.body,{flex:1}]}>{demo?c.collected:c.target}</Text></View>
      <View style={s.track}><View style={[s.fill,{width:`${count*10}%`}]}/></View>
      {demo&&explorerUnlocked(ids)&&<View style={s.badge}><Feather name="award" size={23} color={GOLD}/><Text style={[s.itemTitle,{flex:1,color:GOLD}]}>{c.unlocked}</Text></View>}
      <Text style={s.muted}>{demo?c.demoNote:c.real}</Text>
      <Button label={demo?c.choose:c.enter} disabled={!ready||busy} icon="plus" onPress={()=>demo?setPicker(true):setDemo(true)}/>
      {demo&&<><Button label={c.exit} secondary disabled={busy} onPress={()=>setDemo(false)}/><Button label={c.reset} secondary disabled={busy||ids.length===0} onPress={()=>Alert.alert(c.reset,c.resetAsk,[{text:c.cancel,style:'cancel'},{text:c.confirm,style:'destructive',onPress:()=>{void save([]);}}])}/></>}
      <Button label={c.shop} secondary icon="book" onPress={()=>router.push('/shop' as never)}/>
    </LinearGradient>
    {picker&&!selected&&<Sheet title={c.choose} close={()=>setPicker(false)} closeLabel={c.close}><Text style={s.demo}>{c.demo}</Text><Text style={s.body}>{c.demoNote}</Text>{REGIONS.map(r=><Pressable key={r.id} style={s.item} onPress={()=>{setPicker(false);setSelected(r);}}><Feather name={ids.includes(r.id)?'check-circle':'plus'} color={GOLD} size={21}/><Text style={[s.itemTitle,{flex:1}]}>{r[lang]}</Text><Feather name="chevron-right" color={GOLD} size={17}/></Pressable>)}</Sheet>}
    {selected&&<Sheet title={selected[lang]} close={()=>setSelected(null)} closeLabel={c.close}>
      <View style={s.card}><Text style={s.eyebrow}>{demo?c.demo:c.region}</Text><Text style={s.body}>{demo?c.demoNote:c.realScan}</Text>{demo&&<Button label={ids.includes(selected.id)?c.already:c.collect} disabled={!ready||busy||ids.includes(selected.id)} onPress={()=>{void save(collectRegion(ids,selected.id));}} icon="check"/>}</View>
      <RegionContent region={selected} onOpen={open}/>
      <Button label={c.browse} secondary onPress={()=>open('/(tabs)/culture')}/>
    </Sheet>}
  </>;
}
export function ProfileOffers(){
  const {lang,c}=useCopy();const router=useRouter();const [sheet,setSheet]=useState<'premium'|'gift'|'village'|null>(null);const [region,setRegion]=useState<Region>(REGIONS[0]);const [query,setQuery]=useState('');
  function open(path:string){setSheet(null);router.push(path as never);}
  return <>
    <View style={s.card}><Text style={s.eyebrow}>{c.premium.toUpperCase()}</Text><View style={s.row}><Text style={[s.title,{flex:1}]}>{c.premiumTitle}</Text><Feather name="star" size={24} color={GOLD}/></View><Text style={s.body}>{c.premiumDesc}</Text><Button label={c.premiumAction} onPress={()=>setSheet('premium')} secondary/></View>
    <View style={s.card}><Text style={s.eyebrow}>{c.gift.toUpperCase()}</Text><Text style={s.title}>{c.giftTitle}</Text><Text style={s.body}>{c.giftDesc}</Text><Button label={c.giftAction} secondary onPress={()=>setSheet('gift')}/><Button label={c.village} icon="map-pin" onPress={()=>{setQuery('');setSheet('village');}}/></View>
    {sheet&&<Sheet title={sheet==='premium'?c.premium:sheet==='gift'?c.gift:c.village} close={()=>setSheet(null)} closeLabel={c.close}>
      {sheet==='village'?<><Text style={s.body}>{c.villageIntro}</Text><View style={s.chips}>{REGIONS.map(r=><Pressable accessibilityRole="button" accessibilityState={{selected:r.id===region.id}} key={r.id} style={[s.chip,r.id===region.id&&s.chipActive]} onPress={()=>setRegion(r)}><Text style={[s.muted,r.id===region.id&&{color:'#111',fontWeight:'800'}]}>{r[lang]}</Text></Pressable>)}</View><TextInput accessibilityLabel={c.search} value={query} onChangeText={setQuery} placeholder={c.search} placeholderTextColor="#8D887F" style={s.input}/><RegionContent region={region} query={query} onOpen={open}/><Text style={s.muted}>{c.villageNote}</Text></>:<><View style={s.card}><Text style={s.eyebrow}>{sheet==='premium'?c.premium:c.gift}</Text>{(sheet==='premium'?c.benefits:c.giftBenefits).map(text=><View key={text} style={s.item}><Feather name="check-circle" color={GOLD} size={19}/><Text style={[s.body,{flex:1}]}>{text}</Text></View>)}<Text style={s.muted}>{sheet==='premium'?c.premiumNote:c.giftNote}</Text></View>{sheet==='gift'&&<Button label={c.village} onPress={()=>{setQuery('');setSheet('village');}}/>}<Button label={c.close} secondary onPress={()=>setSheet(null)}/></>}
    </Sheet>}
  </>;
}
export function DataSaverCard(){const {c}=useCopy();const {dataSaver,isReady,setDataSaver}=useSettings();return <View style={s.card}><View style={s.row}><View style={{flex:1,gap:5}}><Text style={s.title}>{c.saver}</Text><Text style={s.muted}>{dataSaver?c.saverOn:c.saverOff}</Text></View><Switch accessibilityLabel={c.saver} disabled={!isReady} value={dataSaver} onValueChange={value=>{void setDataSaver(value);}} trackColor={{false:'#333',true:'#735B2D'}} thumbColor={dataSaver?GOLD:'#AAA'}/></View><Text style={s.body}>{c.saverDesc}</Text></View>;}
export function ProfilePrivacy(){const {c}=useCopy();const router=useRouter();return <View style={s.card}><Pressable style={s.item} onPress={()=>router.push('/privacy' as never)} accessibilityRole="button"><Feather name="shield" color={GOLD} size={20}/><View style={{flex:1}}><Text style={s.itemTitle}>{c.privacy}</Text><Text style={s.muted}>{c.privacyDesc}</Text></View><Feather name="chevron-right" color={GOLD} size={18}/></Pressable><Pressable style={s.item} accessibilityRole="button" onPress={()=>router.push('/account-data' as never)}><Feather name="info" color={GOLD} size={20}/><Text style={[s.itemTitle,{flex:1}]}>{c.deletion}</Text><Feather name="chevron-right" color={GOLD} size={18}/></Pressable></View>;}
const s=StyleSheet.create({
  safe:{flex:1,backgroundColor:THEME.background},header:{flexDirection:'row',alignItems:'center',padding:18,gap:12,borderBottomWidth:1,borderColor:'#262626'},close:{width:44,height:44,borderRadius:15,backgroundColor:'#222',alignItems:'center',justifyContent:'center'},sheetContent:{padding:18,paddingBottom:40,gap:12},passport:{borderRadius:24,borderWidth:1,borderColor:'#4A3D1C',padding:16,gap:12,marginBottom:16},card:{borderRadius:22,borderWidth:1,borderColor:'#303030',backgroundColor:'#151515',padding:16,gap:10,marginBottom:12},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},eyebrow:{color:GOLD,fontSize:11,fontWeight:'800',letterSpacing:1.4},heroTitle:{fontSize:28,fontWeight:'800',color:TEXT},title:{fontSize:21,fontWeight:'800',color:TEXT},sectionTitle:{fontSize:19,fontWeight:'800',color:TEXT,marginTop:8},body:{fontSize:13,lineHeight:20,color:'#D0C8B8'},muted:{fontSize:12,lineHeight:18,color:MUTED},demo:{alignSelf:'flex-start',paddingHorizontal:10,paddingVertical:5,borderRadius:8,backgroundColor:'#50391D',color:'#F3D58A',fontSize:10,fontWeight:'800'},grid:{flexDirection:'row',flexWrap:'wrap',rowGap:14},regionCell:{width:'20%',alignItems:'center',gap:5,paddingHorizontal:2},regionCircle:{width:42,height:42,borderRadius:21,borderWidth:1.5,borderStyle:'dashed',borderColor:'#6D665A',alignItems:'center',justifyContent:'center',backgroundColor:'#15120E'},regionFilled:{borderStyle:'solid',borderColor:GOLD,backgroundColor:'#46391F'},regionLabel:{textAlign:'center',fontSize:10,color:MUTED,fontWeight:'600'},count:{fontSize:27,color:GOLD,fontWeight:'800'},track:{height:8,backgroundColor:'#332B20',borderRadius:6,overflow:'hidden'},fill:{height:8,backgroundColor:GOLD,borderRadius:6},badge:{flexDirection:'row',alignItems:'center',gap:12,borderRadius:12,padding:12,backgroundColor:'#342A16',borderWidth:1,borderColor:GOLD},button:{minHeight:46,paddingHorizontal:12,paddingVertical:11,borderRadius:15,backgroundColor:GOLD,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:8},secondary:{backgroundColor:'#1E1B15',borderWidth:1,borderColor:'#4A3D1C'},buttonText:{color:'#111',fontSize:13,fontWeight:'800',textAlign:'center',flexShrink:1},item:{flexDirection:'row',alignItems:'center',gap:11,minHeight:56,padding:12,backgroundColor:'#1B1B1B',borderRadius:14,borderWidth:1,borderColor:'#2A2A2A'},itemTitle:{fontSize:14,fontWeight:'700',color:TEXT},chips:{flexDirection:'row',flexWrap:'wrap',gap:8},chip:{borderRadius:20,backgroundColor:'#222',paddingHorizontal:13,paddingVertical:9,borderWidth:1,borderColor:'#333'},chipActive:{backgroundColor:GOLD,borderColor:GOLD},input:{borderWidth:1,borderColor:'#333',backgroundColor:'#151515',borderRadius:14,color:TEXT,padding:13,fontSize:14},
});
