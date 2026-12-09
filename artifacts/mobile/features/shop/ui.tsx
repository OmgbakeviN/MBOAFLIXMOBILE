import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather, { FeatherCompatName } from '@/components/FeatherCompat';
import type { City } from './model';
import { CITIES } from './model';
import type { ShopCopy } from './copy';

export const GOLD = '#D8B45A';
export const INK = '#F4F1EA';
export function Action({label,onPress,secondary=false,disabled=false,icon}: {label:string;onPress:()=>void;secondary?:boolean;disabled?:boolean;icon?:FeatherCompatName}) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
    style={({pressed})=>[s.action,secondary&&s.secondary,(pressed||disabled)&&{opacity:.48}]}>
    {icon&&<Feather name={icon} size={17} color={secondary?GOLD:'#111111'}/>}
    <Text style={[s.actionText,secondary&&{color:GOLD}]}>{label}</Text>
  </Pressable>;
}
export function Card({children, gold=false}: {children:ReactNode;gold?:boolean}) {
  return <View style={[s.card,gold&&s.goldCard]}>{children}</View>;
}
export function Heading({children}: {children:ReactNode}) {return <Text accessibilityRole="header" style={s.heading}>{children}</Text>;}
export function StampGrid({stamps,c,onSelect}: {stamps:readonly City[];c:ShopCopy;onSelect?:(city:City)=>void}) {
  return <View style={s.grid}>{CITIES.map(city=>{
    const filled=stamps.includes(city);
    const content=<><View style={[s.circle,filled&&s.filled]}><Feather name={filled?'award':'map-pin'} size={21} color={filled?GOLD:'#8D8270'}/></View><Text style={[s.city,filled&&{color:GOLD}]}>{city}</Text></>;
    return onSelect?<Pressable accessibilityRole="button" accessibilityLabel={city+' · '+(filled?c.collected:c.notStamped)} key={city} onPress={()=>onSelect(city)} style={s.cell}>{content}</Pressable>:<View key={city} accessible accessibilityLabel={city+' · '+(filled?c.collected:c.notStamped)} style={s.cell}>{content}</View>;
  })}</View>;
}
export const s=StyleSheet.create({
  safe:{flex:1,backgroundColor:'#0A0A0A'},
  scroll:{padding:18,gap:14,paddingBottom:40},
  row:{flexDirection:'row',alignItems:'center',gap:10},
  between:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},
  title:{color:INK,fontSize:28,fontWeight:'800'},
  heading:{color:INK,fontSize:21,fontWeight:'800',marginTop:4},
  eyebrow:{color:GOLD,fontSize:11,fontWeight:'800',letterSpacing:1.1},
  body:{color:'#D5CEBF',fontSize:14,lineHeight:21},
  muted:{color:'#AFA89C',fontSize:12,lineHeight:18},
  card:{backgroundColor:'#151515',borderColor:'#292929',borderWidth:1,borderRadius:21,padding:16,gap:11},
  goldCard:{backgroundColor:'#211C10',borderColor:'#504221'},
  action:{minHeight:46,borderRadius:15,backgroundColor:GOLD,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:7,padding:12},
  secondary:{backgroundColor:'#211C13',borderWidth:1,borderColor:'#574622'},
  actionText:{color:'#111111',fontSize:13,fontWeight:'800',textAlign:'center',flexShrink:1},
  iconButton:{width:44,height:44,borderRadius:15,backgroundColor:'#232323',borderWidth:1,borderColor:'#353535',alignItems:'center',justifyContent:'center'},
  grid:{flexDirection:'row',flexWrap:'wrap',rowGap:12},
  cell:{width:'33.333%',alignItems:'center',gap:5,paddingHorizontal:3},
  circle:{width:54,height:54,borderRadius:27,borderWidth:1.5,borderStyle:'dashed',borderColor:'#76694C',alignItems:'center',justifyContent:'center',backgroundColor:'#201B13'},
  filled:{borderStyle:'solid',borderColor:GOLD,backgroundColor:'#49391D'},
  city:{color:'#C8BDA7',fontSize:12,fontWeight:'700',textAlign:'center'},
  chip:{paddingHorizontal:10,paddingVertical:5,borderRadius:8,backgroundColor:'#49391D',color:'#F3D58A',fontSize:10,fontWeight:'800',alignSelf:'flex-start'},
  image:{width:'100%',aspectRatio:1.65,borderRadius:15,backgroundColor:'#25211B'},
  input:{minHeight:110,textAlignVertical:'top',padding:12,borderRadius:14,backgroundColor:'#0D0D0D',borderColor:'#393939',borderWidth:1,color:INK,fontSize:14,lineHeight:21},
});
