import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Feather from '@/components/FeatherCompat';
import { V2FeatureCard } from '@/components/V2FeatureCard';
import { cultureV2Copy } from './copy';
import { locationsForFilm } from './filmLocations';
export function useCultureCopy() {
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || i18n.language || 'en').startsWith('fr') ? 'fr' : 'en';
  return { lang: lang as 'fr' | 'en', c: cultureV2Copy[lang] };
}
export function CampusCard({kind}: {kind:'film'|'site'|'food'}) {
  const { c } = useCultureCopy(); const router=useRouter();
  const titles={film:c.filmCourse,site:c.siteCourse,food:c.foodCourse};
  const notes={film:c.filmCourseNote,site:c.siteCourseNote,food:c.foodCourseNote};
  return <View style={styles.section}><View style={{backgroundColor:'#150714',padding:10,borderRadius:16,marginBottom:8,borderWidth:1,borderColor:'#58206A',alignItems:'center'}}><Image source={require('@/assets/images/nazli-campus-logo.png')} style={{width:170,height:62}} contentFit="contain"/></View><V2FeatureCard purple icon="graduation-cap" eyebrow={c.campus} title={titles[kind]} description={`${notes[kind]} ${c.schoolNote}`} action={c.campusAction} onPress={()=>router.push('/(tabs)/campus' as never)}/></View>;
}
export function CultureAdditions() {
  const {c}=useCultureCopy(); const router=useRouter();
  return <View style={[styles.section,{marginHorizontal:18,gap:12,marginBottom:12}]}>
    <V2FeatureCard icon="map-pin" eyebrow={c.trails.toUpperCase()} title={c.trails} description={c.trailIntro} action={c.trailAction} onPress={()=>router.push('/film-trails' as never)}/>
    <V2FeatureCard icon="coffee" eyebrow="MBOA CUISINE" title={c.recipeTitle} description={c.recipeIntro} action={c.recipeAction} onPress={()=>router.push('/food')}/>
    <V2FeatureCard icon="globe" eyebrow={c.languages.toUpperCase()} title={c.languages} description={c.languageIntro} action={c.settings} onPress={()=>router.push('/settings')}/>
  </View>;
}
export function FilmLocationsCard({filmId}:{filmId:string}) {
  const router=useRouter();const {c,lang}=useCultureCopy();const locations=locationsForFilm(filmId);
  return <View style={styles.section}>
    <V2FeatureCard icon="map-pin" eyebrow="FILM → TRIP" title={c.filmLocations} description={locations.length ? locations.map(x=>`${x.name[lang]} · ${x.city}`).join('\n') : c.filmEmpty} action={c.trailAction} onPress={()=>router.push('/film-trails' as never)}/>
    {locations.map(x=><View key={x.placeSlug} style={styles.location}><Text style={styles.text}>{x.description[lang]}</Text><Pressable accessibilityRole="button" onPress={()=>{void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${x.latitude},${x.longitude}`).catch(()=>{});}}><Text style={styles.link}>{c.map}</Text></Pressable></View>)}
    {locations.length>0 && <Pressable accessibilityRole="button" style={styles.location} onPress={()=>router.push('/(tabs)/trip' as never)}><Text style={styles.link}>{c.plan}</Text></Pressable>}
  </View>;
}
export function CultureTripCard() {
  const router=useRouter();const {c}=useCultureCopy();
  return <View style={styles.section}><Pressable accessibilityRole="button" style={styles.location} onPress={()=>router.push('/(tabs)/trip' as never)}><Feather name="compass" color="#D8B45A" size={20}/><Text style={styles.link}>{c.plan}</Text></Pressable></View>;
}
const styles=StyleSheet.create({section:{marginTop:22},location:{padding:14,marginTop:8,borderRadius:16,borderWidth:1,borderColor:'#4A3D1C',backgroundColor:'#151515',gap:8},text:{color:'#CFC8B8',lineHeight:21},link:{color:'#D8B45A',fontWeight:'700',fontSize:14}});
