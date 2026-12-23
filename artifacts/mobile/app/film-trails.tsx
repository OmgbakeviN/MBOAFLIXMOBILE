import { useCatalog } from '@/hooks/useCatalog';
import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@/components/FeatherCompat';
import { CampusCard, useCultureCopy } from '@/features/culture/CultureCards';
import { FILM_LOCATIONS } from '@/features/culture/filmLocations';
import { localizedText } from '@/utils/localizedContent';
export default function FilmTrailsScreen(){
  const { CULTURE_ITEMS } = useCatalog();
  const router=useRouter();const {c,lang}=useCultureCopy();
  const sites=CULTURE_ITEMS.filter(x=>x.category==='historical_place'||['c21','c10'].includes(x.id));
  const map=(q:string)=>{void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`).catch(()=>{});};
  return <SafeAreaView style={s.safe} edges={['top','bottom']}><ScrollView contentContainerStyle={s.content}>
    <Pressable accessibilityRole="button" accessibilityLabel={lang==='fr'?'Retour':'Back'} onPress={()=>router.canGoBack()?router.back():router.replace('/(tabs)/culture' as never)} style={s.back}><Feather name="arrow-left" size={22} color="#F4F1EA"/></Pressable>
    <Text style={s.title}>{c.trails}</Text><Text style={s.note}>{c.trailIntro}</Text>
    {FILM_LOCATIONS.length===0?<View style={s.card}><Text style={s.note}>{c.trailEmpty}</Text></View>:FILM_LOCATIONS.map(x=><View key={`${x.filmId}:${x.placeSlug}`} style={s.card}><Text style={s.name}>{x.name[lang]}</Text><Text style={s.note}>{x.description[lang]}</Text><Pressable onPress={()=>map(`${x.latitude},${x.longitude}`)}><Text style={s.link}>{c.map}</Text></Pressable></View>)}
    <Text style={s.heading}>{c.heritage}</Text><Text style={s.note}>{c.heritageNote}</Text>
    {sites.map(x=><View key={x.id} style={s.card}><Pressable accessibilityRole="button" onPress={()=>router.push(`/discover/culture/${x.id}` as never)} style={s.row}><Image source={x.image} contentFit="cover" style={s.image}/><View style={{flex:1,gap:5}}><Text style={s.name}>{localizedText(x.title)}</Text>{x.region&&<Text style={s.note}>{localizedText(x.region)}</Text>}</View><Feather name="chevron-right" size={17} color="#D8B45A"/></Pressable><Pressable accessibilityRole="button" onPress={()=>map(`${localizedText(x.title)}, Cameroon`)}><Text style={s.link}>{c.map}</Text></Pressable></View>)}
    <Pressable accessibilityRole="button" style={s.primary} onPress={()=>router.push('/(tabs)/trip' as never)}><Text style={s.primaryText}>{c.plan}</Text></Pressable><CampusCard kind="site"/>
  </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:'#0A0A0A'},content:{padding:18,paddingBottom:40,gap:12},back:{height:44,width:44,borderRadius:16,backgroundColor:'#151515',alignItems:'center',justifyContent:'center'},title:{color:'#F4F1EA',fontSize:30,fontWeight:'800'},heading:{color:'#F4F1EA',fontSize:21,fontWeight:'800',marginTop:12},note:{color:'#B5AFA4',fontSize:13,lineHeight:20},card:{backgroundColor:'#151515',borderColor:'#262626',borderWidth:1,borderRadius:20,padding:13,gap:12},row:{flexDirection:'row',alignItems:'center',gap:12},image:{width:74,height:74,borderRadius:12},name:{color:'#F4F1EA',fontSize:16,fontWeight:'700'},link:{color:'#D8B45A',fontWeight:'700',paddingVertical:8},primary:{padding:14,borderRadius:16,backgroundColor:'#D8B45A',alignItems:'center'},primaryText:{color:'#111',fontWeight:'800'}});
