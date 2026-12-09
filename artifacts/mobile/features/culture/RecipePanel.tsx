import React, { useState } from 'react';
import { Alert, Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Feather from '@/components/FeatherCompat';
import { useAuth } from '@/context/AuthContext';
import { useWatchlist } from '@/context/WatchlistContext';
import type { FoodItem } from '@/types';
import { getRecipe } from './recipes';
import { useCultureCopy } from './CultureCards';
export const dishSaveId=(id:string)=>`food:${id}`;
export function RecipePanel({food}:{food:FoodItem}) {
  const { c,lang }=useCultureCopy();const router=useRouter();const {isAuthenticated,isReady:authReady}=useAuth();
  const {isSaved,isReady,toggleMovie}=useWatchlist();const [busy,setBusy]=useState(false);
  const recipe=getRecipe(food.id);const key=dishSaveId(food.id);const saved=isSaved(key);
  const save=async()=>{if(!authReady||!isReady||busy)return;if(!isAuthenticated){router.push({pathname:'/login',params:{redirect:`/discover/food/${food.id}`}});return;}setBusy(true);try{await toggleMovie(key);}finally{setBusy(false);}};
  const share=async()=>{try{await Share.share({message:`${food.name} — MBOA FLIX\n${food.description[lang]}\n${recipe ? recipe.ingredients.map(x=>`${x.qty} ${x.unit[lang]} ${x.name[lang]}`).join('\n')+'\n' : ''}https://play.google.com/store/apps/details?id=com.kevinomgba.mobile`});}catch{Alert.alert(c.shareError);}};
  return <View style={styles.container}>
    <Text style={styles.title}>{c.recipe}</Text>
    {recipe ? <>
      <View style={styles.meta}><Text style={styles.badge}>{recipe.duration_min} min</Text><Text style={styles.badge}>{recipe.servings} {c.servings}</Text><Text style={styles.badge}>{c[recipe.difficulty]}</Text></View>
      <Text style={styles.note}>{c.draft}</Text>
      {['f7','f14','f21','f22','f24'].includes(food.id)&&<Text style={styles.note}>{c.preparation}</Text>}
      <Text style={styles.sub}>{c.ingredients}</Text>
      {recipe.ingredients.map((x,index)=><View key={index} style={styles.ingredient}><Text style={styles.body}>{x.name[lang]}</Text><Text style={styles.amount}>{x.qty} {x.unit[lang]}</Text></View>)}
      <Text style={styles.sub}>{c.steps}</Text>
      {recipe.steps.map((step,index)=><View key={index} style={styles.step}><View style={styles.number}><Text style={styles.numberText}>{index+1}</Text></View><Text style={[styles.body,{flex:1}]}>{step[lang]}</Text></View>)}
      <Text style={styles.note}>{c.check}</Text>
      {recipe.video_url && <Pressable style={styles.action} onPress={()=>{void Linking.openURL(recipe.video_url!).catch(()=>{});}}><Text style={styles.actionText}>{c.video}</Text></Pressable>}
    </>:<Text style={styles.note}>{c.noRecipe}</Text>}
    <Pressable accessibilityRole="button" accessibilityState={{disabled:!authReady||!isReady||busy,selected:saved}} disabled={!authReady||!isReady||busy} style={styles.action} onPress={()=>{void save();}}><Feather name={saved?'check':'bookmark'} color="#D8B45A" size={19}/><Text style={styles.actionText}>{!isAuthenticated?c.signIn:saved?c.saved:c.save}</Text></Pressable>
    <Pressable accessibilityRole="button" style={styles.action} onPress={()=>{void share();}}><Feather name="share-2" color="#D8B45A" size={19}/><Text style={styles.actionText}>{c.share}</Text></Pressable>
    <View style={styles.unavailable}><Text style={styles.sub}>{c.book}</Text><Text style={styles.note}>{c.bookingUnavailable}</Text></View>
  </View>;
}
const styles=StyleSheet.create({container:{marginTop:24,borderWidth:1,borderColor:'#342C1D',borderRadius:22,padding:16,backgroundColor:'#151515',gap:10},title:{fontSize:24,fontWeight:'800',color:'#F4F1EA'},sub:{fontSize:16,fontWeight:'700',color:'#F4F1EA',marginTop:8},meta:{flexDirection:'row',flexWrap:'wrap',gap:6},badge:{color:'#D8B45A',backgroundColor:'#292212',paddingHorizontal:10,paddingVertical:6,borderRadius:12,fontSize:12,fontWeight:'700'},body:{color:'#F4F1EA',fontSize:14,lineHeight:21,flexShrink:1},note:{color:'#A9A398',fontSize:12,lineHeight:18},ingredient:{flexDirection:'row',justifyContent:'space-between',gap:10,borderBottomWidth:1,borderBottomColor:'#292929',paddingVertical:8},amount:{color:'#D8B45A',fontWeight:'700',fontSize:13},step:{flexDirection:'row',alignItems:'flex-start',gap:10,paddingVertical:4},number:{backgroundColor:'#D8B45A',width:26,height:26,borderRadius:13,alignItems:'center',justifyContent:'center'},numberText:{color:'#111',fontWeight:'800'},action:{flexDirection:'row',gap:9,alignItems:'center',justifyContent:'center',padding:13,borderRadius:14,borderWidth:1,borderColor:'#4A3D1C'},actionText:{color:'#D8B45A',fontSize:14,fontWeight:'700',flexShrink:1},unavailable:{backgroundColor:'#202020',borderRadius:14,padding:12}});
