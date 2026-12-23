import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Linking, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import Feather from '@/components/FeatherCompat';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { REGIONS, RegionId } from '@/features/passport/model';
import { COPY } from './copy';
import { addStamp, changeQuantity, CITIES, City, DELIVERY, MAX_QUANTITY, PLAY_URL, ProductId, totalItems } from './model';
import { useShopDraft } from './useShopDraft';
import { DiaryPreview } from './DiaryPreview';
import { Action, Card, GOLD, Heading, INK, s, StampGrid } from './ui';

const KIT_IMAGE=require('./explorer-kit.webp');
const BRACELET_IMAGE=require('./bracelet.webp');
const REGIONS_IMAGE=require('./bracelet-regions.webp');

export default function ShopScreen() {
  const {user,isReady}=useAuth();
  if(!isReady)return null;
  return <ShopContent key={user?.id??'guest'}/>;
}
function ShopContent() {
  const router=useRouter();
  const {currentLanguage:lang}=useLanguage();
  const c=COPY[lang];
  const {isAuthenticated}=useAuth();
  const {draft,ready,busy,error,update}=useShopDraft();
  const locked=!ready||busy;
  const [demo,setDemo]=useState(false);
  const [sheet,setSheet]=useState<'regions'|'stamps'|null>(null);
  const [region,setRegion]=useState<RegionId>('west');
  const [feedback,setFeedback]=useState('');
  const [photo,setPhoto]=useState<string|null>(null);
  const [photoBusy,setPhotoBusy]=useState(false);
  const photoLock=useRef(false);
  const [note,setNote]=useState('');
  const [journalNotice,setJournalNotice]=useState('');
  useEffect(()=>{if(ready)setNote(draft.journal);},[ready,draft.journal]);
  const stamps=draft.stamps;
  const selectedRegion=REGIONS.find(r=>r.id===region)??REGIONS[0];

  const name=(id:ProductId)=>{
    if(id==='kit')return c.kit;
    if(id==='diary')return c.diary;
    return c.bracelet+' · '+(REGIONS.find(r=>id==='bracelet:'+r.id)?.[lang]??'');
  };
  const quantity=(id:ProductId)=>draft.cart.find(item=>item.id===id)?.quantity??0;
  async function add(id:ProductId){
    if(locked||quantity(id)>=MAX_QUANTITY)return;
    const ok=await update(old=>({...old,cart:changeQuantity(old.cart,id,1)}));
    if(ok){setFeedback(c.added);setSheet(null);}
  }
  async function stamp(city:City){
    if(!demo||locked||stamps.includes(city))return;
    const ok=await update(old=>({...old,stamps:addStamp(old.stamps,city)}));
    if(ok)setSheet(null);
  }
  function selectStamp(city:City){
    if(demo&&!locked&&!stamps.includes(city))void stamp(city);
    else Alert.alert(city,stamps.includes(city)?c.collected:c.demoNote);
  }
  async function openDiaryPage(page:number){
    switch(page){
      case 0: router.navigate('/');break;
      case 1: try{await Linking.openURL(PLAY_URL);}catch{Alert.alert(c.captureError);}break;
      case 2: router.navigate('/trip');break;
      case 3: router.push('/discover/culture/c12' as never);break;
      case 4: router.navigate('/profile');break;
      case 6: setSheet('regions');break;
      case 7: router.navigate('/campus');break;
    }
  }
  async function pickPhoto(camera:boolean){
    if(photoLock.current)return;
    photoLock.current=true;setPhotoBusy(true);
    try{
      if(camera){
        const permission=await ImagePicker.requestCameraPermissionsAsync();
        if(!permission.granted){Alert.alert(c.permission);return;}
      }
      const result=camera
        ?await ImagePicker.launchCameraAsync({mediaTypes:['images'],quality:.65})
        :await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],quality:.65});
      if(!result.canceled&&result.assets[0]?.uri)setPhoto(result.assets[0].uri);
    }catch{Alert.alert(c.captureError);}
    finally{photoLock.current=false;setPhotoBusy(false);}
  }
  async function saveNote(){
    const ok=await update(old=>({...old,journal:note.trim().slice(0,2000)}));
    if(ok)setJournalNotice(c.saved);
  }
  async function shareNote(){
    if(!draft.journal.trim()){Alert.alert(c.noNote);return;}
    try{await Share.share({message:draft.journal});}catch{Alert.alert(c.captureError);}
  }
  return <SafeAreaView style={s.safe} edges={['top','bottom']}>
    <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={s.row}>
        <Pressable accessibilityRole="button" accessibilityLabel={c.back} onPress={()=>router.canGoBack()?router.back():router.replace('/')} style={s.iconButton}><Feather name="arrow-left" size={22} color={INK}/></Pressable>
        <View style={{flex:1}}><Text style={s.title}>Mboa <Text style={{color:GOLD}}>Shop</Text></Text><Text style={s.muted}>{c.subtitle}</Text></View>
        <View style={styles.cartCount}><Feather name="archive" size={20} color={GOLD}/><Text style={s.eyebrow}>{totalItems(draft.cart)}</Text></View>
      </View>
      <Text style={styles.notice}>{c.preview}</Text>
      {error&&<Text accessibilityLiveRegion="polite" style={styles.notice}>{c.storageError}</Text>}
      <Text style={s.muted}>{isAuthenticated?(lang==='fr'?'Panier et journal synchronisés · aucun paiement réel.':'Cart and journal synced · no real payment.'):(lang==='fr'?'Mode invité : données locales.':'Guest mode: local data.')}</Text><View style={styles.hero}>
        <LinearGradient colors={['#302511','#1A150D','#15120D']} style={StyleSheet.absoluteFill}/>
        <Text style={s.eyebrow}>{c.kit.toUpperCase()}</Text>
        <Image source={KIT_IMAGE} resizeMode="cover" style={s.image} accessibilityLabel={c.kitTitle}/>
        <Text style={s.muted}>{c.concept}</Text>
        <Text style={styles.heroTitle}>{c.kitTitle}</Text><Text style={s.body}>{c.kitDesc}</Text>
        <Text style={s.eyebrow}>{c.price}</Text>
        <Action label={c.addKit} icon="plus" disabled={locked||quantity('kit')>=MAX_QUANTITY} onPress={()=>{void add('kit');}}/>
      </View>
      <Heading>{c.diary}</Heading>
      <Card><DiaryPreview c={c} stamps={stamps} onOpen={p=>{void openDiaryPage(p);}} onStamp={city=>{void stamp(city);}} canStamp={demo&&!locked}/><Text style={s.body}>{c.diaryDesc}</Text><Text style={s.eyebrow}>{c.price}</Text><Action label={c.addDiary} disabled={locked||quantity('diary')>=MAX_QUANTITY} onPress={()=>{void add('diary');}} icon="plus"/></Card>
      <Heading>{c.bracelet}</Heading>
      <Card>
        <Image source={BRACELET_IMAGE} resizeMode="cover" style={s.image} accessibilityLabel={c.bracelet}/>
        <Text style={s.muted}>{c.concept}</Text><Text style={s.body}>{c.braceletDesc}</Text>
        <Text style={s.eyebrow}>{c.price}</Text>
        <Action label={c.choose} onPress={()=>setSheet('regions')} icon="chevron-right"/>
      </Card>
      <Heading>{c.stampTitle}</Heading>
      <Card gold>
        <Text style={s.body}>{c.stampDesc}</Text>
        <Text style={s.chip}>{c.demo}</Text>
        <StampGrid c={c} stamps={stamps} onSelect={selectStamp}/>
        <View style={s.between}><Text style={styles.count}>{stamps.length}/6</Text><Text style={s.body}>{c.stamped}</Text></View>
        <View style={styles.track}><View style={[styles.fill,{width:`${stamps.length/6*100}%`}]}/></View>
        {stamps.length===6&&<View style={styles.success}><Feather name="award" color={GOLD} size={23}/><Text style={[s.body,{flex:1,color:GOLD,fontWeight:'800'}]}>{c.completed}</Text></View>}
        <Text style={s.muted}>{c.demoNote}</Text>
        <Action label={demo?c.simulate:c.enterDemo} disabled={locked||(demo&&stamps.length===6)} onPress={()=>demo?setSheet('stamps'):setDemo(true)} icon="map-pin"/>
        {stamps.length>0&&<Action label={c.reset} secondary disabled={locked} onPress={()=>{void update(old=>({...old,stamps:[]}));}}/>}
      </Card>
      <Heading>{c.digitize}</Heading>
      <Card>
        <View style={s.row}><Feather name="image" size={24} color={GOLD}/><Text style={[s.body,{flex:1}]}>{c.digitizeDesc}</Text></View>
        {Platform.OS!=='web'&&<Action label={c.scan} icon="image" disabled={photoBusy} onPress={()=>{void pickPhoto(true);}}/>}
        <Action label={c.gallery} secondary disabled={photoBusy} onPress={()=>{void pickPhoto(false);}} icon="image"/>
        {photo&&<><Image source={{uri:photo}} resizeMode="contain" style={[s.image,{aspectRatio:.95}]}/><Text style={s.muted}>{c.photoNote}</Text><Action label={c.removePhoto} secondary onPress={()=>setPhoto(null)}/></>}
        <Text style={s.eyebrow}>{c.note}</Text>
        <TextInput accessibilityLabel={c.note} value={note} onChangeText={v=>{setNote(v);setJournalNotice('');}} maxLength={2000} multiline placeholder={c.noteHint} placeholderTextColor="#918679" style={s.input} editable={ready}/>
        <Action label={c.save} disabled={locked||note.trim()===draft.journal} onPress={()=>{void saveNote();}}/>
        {Platform.OS!=='web'&&<Action label={c.share} secondary disabled={!draft.journal.trim()||note.trim()!==draft.journal} onPress={()=>{void shareNote();}} icon="share-2"/>}
        {!!journalNotice&&<Text style={s.muted} accessibilityLiveRegion="polite">{journalNotice}</Text>}
      </Card>
      <Heading>{c.deliveryTitle}</Heading>
      <Text style={s.muted}>{c.deliveryNote}</Text>
      {DELIVERY.map((method,i)=>{
        const active=draft.delivery===method;
        return <Pressable key={method} disabled={locked} accessibilityRole="radio" accessibilityState={{checked:active,disabled:locked}} style={[s.card,active&&s.goldCard]} onPress={()=>{void update(old=>({...old,delivery:method}));}}>
          <View style={s.row}><Feather name={active?'check-circle':i===0?'globe':i===1?'map-pin':'heart'} size={24} color={GOLD}/><Text style={[styles.itemTitle,{flex:1}]}>{c.delivery[i]}</Text></View><Text style={s.muted}>{c.deliveryDesc[i]}</Text>
        </Pressable>;
      })}
      <Heading>{c.cart} · {totalItems(draft.cart)}</Heading>
      <Card>
        {draft.cart.length===0?<Text style={s.body}>{c.empty}</Text>:draft.cart.map(item=><View key={item.id} style={styles.cartRow}>
          <View style={{flex:1,gap:4}}><Text style={styles.itemTitle}>{name(item.id)}</Text><Text style={s.muted}>{c.price}</Text></View>
          <View style={s.row}>
            <Pressable accessibilityRole="button" accessibilityLabel={c.remove+' '+name(item.id)} disabled={locked} style={s.iconButton} onPress={()=>{void update(old=>({...old,cart:changeQuantity(old.cart,item.id,-1)}));}}><Text style={styles.step}>−</Text></Pressable>
            <Text accessibilityLabel={c.quantity} style={styles.itemTitle}>{item.quantity}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={c.increase+' '+name(item.id)} disabled={locked||item.quantity>=MAX_QUANTITY} style={[s.iconButton,item.quantity>=MAX_QUANTITY&&{opacity:.35}]} onPress={()=>{void update(old=>({...old,cart:changeQuantity(old.cart,item.id,1)}));}}><Text style={styles.step}>+</Text></Pressable>
          </View>
        </View>)}
        {!!feedback&&draft.cart.length>0&&<Text accessibilityLiveRegion="polite" style={s.eyebrow}>{feedback}</Text>}
        <Text style={s.muted}>{c.cost}</Text>
        <Action label={c.checkout} disabled onPress={()=>{}}/>
        {draft.cart.length>0&&<Action label={c.clear} secondary disabled={locked} onPress={()=>{void update(old=>({...old,cart:[]}));setFeedback('');}}/>}
      </Card>
    </ScrollView>
    {sheet&&<Modal visible animationType="slide" onRequestClose={()=>setSheet(null)}>
      <SafeAreaView style={s.safe} edges={['top','bottom']}>
        <View style={styles.sheetHeader}><Text style={[s.heading,{flex:1}]}>{sheet==='regions'?c.choose:c.chooseCity}</Text><Pressable accessibilityRole="button" accessibilityLabel={c.close} style={s.iconButton} onPress={()=>setSheet(null)}><Feather name="x" size={22} color={INK}/></Pressable></View>
        <ScrollView contentContainerStyle={s.scroll}>
        {sheet==='regions'?<>
          <Image source={REGIONS_IMAGE} style={[s.image,{aspectRatio:1}]} resizeMode="contain"/><Text style={s.muted}>{c.regionConcept}</Text>
          <View style={styles.chips}>{REGIONS.map(r=><Pressable key={r.id} accessibilityRole="radio" accessibilityState={{checked:r.id===region}} onPress={()=>setRegion(r.id)} style={[styles.regionChip,r.id===region&&styles.activeChip]}><Text style={[styles.chipText,r.id===region&&{color:'#111'}]}>{r[lang]}</Text></Pressable>)}</View>
          <Card gold><Text style={styles.itemTitle}>{c.bracelet} · {selectedRegion[lang]}</Text><Text style={s.muted}>{c.price}</Text><Action label={c.addBracelet} disabled={locked||quantity(`bracelet:${region}`)>=MAX_QUANTITY} onPress={()=>{void add(`bracelet:${region}`);}} icon="plus"/></Card>
        </>:<>
          <Text style={s.chip}>{c.demo}</Text><Text style={s.body}>{c.demoNote}</Text>
          {CITIES.map(city=><Pressable accessibilityRole="button" accessibilityState={{disabled:locked||stamps.includes(city)}} key={city} disabled={locked||stamps.includes(city)} onPress={()=>{void stamp(city);}} style={[s.card,stamps.includes(city)&&s.goldCard]}><View style={s.row}><Feather name={stamps.includes(city)?'check-circle':'map-pin'} color={GOLD} size={22}/><Text style={[styles.itemTitle,{flex:1}]}>{city}</Text><Text style={s.muted}>{stamps.includes(city)?c.collected:c.notStamped}</Text></View></Pressable>)}
        </>}
        </ScrollView>
      </SafeAreaView>
    </Modal>}
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  hero:{padding:17,gap:10,borderRadius:24,borderWidth:1,borderColor:'#5A4826',overflow:'hidden'},
  heroTitle:{color:INK,fontSize:25,fontWeight:'800'},cartCount:{alignItems:'center',gap:3},
  notice:{color:'#D9C69A',fontSize:12,lineHeight:18,padding:12,borderRadius:13,borderWidth:1,borderColor:'#493D23',backgroundColor:'#231D13'},
  count:{color:GOLD,fontSize:26,fontWeight:'800'},track:{height:7,borderRadius:6,backgroundColor:'#3A3221',overflow:'hidden'},
  fill:{height:7,borderRadius:6,backgroundColor:GOLD},success:{flexDirection:'row',gap:9,alignItems:'center',padding:10,borderRadius:12,backgroundColor:'#392D16'},
  cartRow:{flexDirection:'row',alignItems:'center',gap:9,borderBottomWidth:1,borderBottomColor:'#2D2D2D',paddingBottom:12},itemTitle:{color:INK,fontSize:15,fontWeight:'800'},step:{fontSize:24,color:GOLD,fontWeight:'700'},
  sheetHeader:{flexDirection:'row',alignItems:'center',gap:15,padding:18,borderBottomColor:'#272727',borderBottomWidth:1},
  chips:{flexDirection:'row',flexWrap:'wrap',gap:8},regionChip:{minHeight:44,paddingHorizontal:14,paddingVertical:10,justifyContent:'center',borderRadius:20,borderWidth:1,borderColor:'#4A3D26',backgroundColor:'#201C15'},
  activeChip:{backgroundColor:GOLD,borderColor:GOLD},chipText:{color:INK,fontWeight:'700',fontSize:13},
});
