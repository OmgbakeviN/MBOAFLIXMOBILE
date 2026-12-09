import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Polygon, Text as SvgText } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import Feather from '@/components/FeatherCompat';
import type { City } from './model';
import type { ShopCopy } from './copy';
import { Action, GOLD, INK, StampGrid, s } from './ui';

const LOGO = require('../../assets/images/nazli-campus-logo.png');
const PINS: {city:City;x:number;y:number;tx:number;ty:number}[] = [
  {city:'Yaoundé',x:94,y:144,tx:102,ty:145},
  {city:'Douala',x:48,y:151,tx:10,ty:154},
  {city:'Foumban',x:70,y:104,tx:80,ty:105},
  {city:'Kribi',x:63,y:177,tx:30,ty:182},
  {city:'Buea',x:35,y:136,tx:7,ty:133},
  {city:'Bafut',x:48,y:94,tx:11,ty:92},
];
function Lines({count=4}: {count?:number}) {return <View style={{gap:14,paddingVertical:10}}>{Array.from({length:count},(_,i)=><View key={i} style={d.line}/>)}</View>;}
function Map({stamps,c}:{stamps:readonly City[];c:ShopCopy}) {
  return <><Svg width="100%" height={225} viewBox="0 0 170 205" accessibilityLabel={c.map}>
    <Polygon points="105,7 118,13 112,30 123,52 140,78 128,95 146,113 141,132 157,155 135,185 100,193 63,194 48,181 28,157 25,136 39,114 39,90 60,74 68,52 85,31" fill="#302713" stroke={GOLD} strokeWidth={1.5}/>
    {PINS.map(p=><React.Fragment key={p.city}><Circle cx={p.x} cy={p.y} r={4} fill={stamps.includes(p.city)?GOLD:'#17120B'} stroke={GOLD} strokeWidth={1.5}/><SvgText x={p.tx} y={p.ty} fontSize={8} fill={INK}>{p.city}</SvgText></React.Fragment>)}
  </Svg><Text style={d.caption}>{c.mapHint}</Text></>;
}
export function DiaryPreview({c,stamps,onOpen,onStamp,canStamp}: {c:ShopCopy;stamps:readonly City[];onOpen:(page:number)=>void;onStamp:(city:City)=>void;canStamp:boolean}) {
  const [page,setPage]=useState(0);
  const cover=page===0;
  return <>
    <View style={[d.paper,cover&&d.cover]}>
      {cover&&<LinearGradient colors={['#4A1859','#1C0C26','#130A18']} style={StyleSheet.absoluteFill}/>}
      {page===0&&<View style={d.coverContent}>
        <Text style={[s.eyebrow,{textAlign:'center'}]}>{c.present}</Text>
        <Text style={d.lion}>🦁</Text><Text style={d.brand}>MBOA <Text style={{color:GOLD}}>FLIX</Text></Text>
        <Text style={d.caption}>{c.tagline}</Text><Text style={d.edition}>THE SMART DIARY</Text>
        <Image source={LOGO} resizeMode="contain" style={d.logo}/><Text style={d.caption}>{c.edition}</Text>
      </View>}
      {page===1&&<><Text style={d.pageTitle}>Karibu.</Text><Text style={s.body}>{c.welcome}</Text><Lines/><Feather name="book-open" color={GOLD} size={38}/></>}
      {page===2&&<><Text style={d.pageTitle}>{c.map}</Text><Map stamps={stamps} c={c}/></>}
      {page===3&&<><Text style={d.pageTitle}>Foumban</Text><Text style={s.body}>{c.foumban}</Text><Lines count={6}/><Action label={stamps.includes('Foumban')?c.collected:c.simulate} secondary disabled={!canStamp||stamps.includes('Foumban')} onPress={()=>onStamp('Foumban')}/></>}
      {page===4&&<><Text style={d.pageTitle}>{c.passport}</Text><StampGrid stamps={stamps} c={c}/><Text style={s.eyebrow}>{stamps.length}/6 {c.stamped}</Text><Text style={s.body}>{c.same}</Text></>}
      {page===5&&<><Text style={d.pageTitle}>{c.postcard}</Text><Lines count={5}/><View style={s.between}><Text style={s.body}>{c.to} __________________</Text><View style={d.postage}><Text style={s.eyebrow}>{c.stamp}</Text></View></View><Text style={d.caption}>{c.video}</Text></>}
      {page===6&&<><Text style={d.pageTitle}>{c.pages[6]}</Text><View style={d.pocket}><Feather name="award" color={GOLD} size={40}/><Text style={d.pocketTitle}>{c.pocket}</Text><Text style={d.caption}>{c.pocketDesc}</Text></View></>}
      {page===7&&<><Text style={d.pageTitle}>{c.pages[7]}</Text><Image source={LOGO} resizeMode="contain" style={d.schoolLogo}/><Text style={s.body}>{c.behind}</Text><Lines count={2}/></>}
    </View>
    <View style={s.between}>
      <Pressable accessibilityRole="button" accessibilityLabel={c.prev} accessibilityState={{disabled:page===0}} disabled={page===0} onPress={()=>setPage(p=>Math.max(0,p-1))} style={[s.iconButton,page===0&&{opacity:.35}]}><Feather name="chevron-left" color={GOLD} size={24}/></Pressable>
      <View style={{flex:1,alignItems:'center',gap:3}}><Text style={{fontWeight:'800',color:INK,textAlign:'center'}}>{c.pages[page]}</Text><Text style={s.muted}>{c.page} {page+1} {c.of} 8</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel={c.next} accessibilityState={{disabled:page===7}} disabled={page===7} onPress={()=>setPage(p=>Math.min(7,p+1))} style={[s.iconButton,page===7&&{opacity:.35}]}><Feather name="chevron-right" color={GOLD} size={24}/></Pressable>
    </View>
    <View style={d.dots}>{c.pages.map((_,i)=><Pressable accessibilityRole="button" accessibilityLabel={c.page+' '+(i+1)} accessibilityState={{selected:page===i}} key={i} onPress={()=>setPage(i)} style={d.dotTouch}><View style={[d.dot,page===i&&{backgroundColor:GOLD}]}/></Pressable>)}</View>
    <Text style={s.muted}>{c.qrTarget} · <Text style={{color:GOLD,fontWeight:'700'}}>{c.targets[page]}</Text></Text>
    <Action secondary label={c.open[page]} disabled={page===5} onPress={()=>onOpen(page)} icon="arrow-up-right"/>
    <Text style={s.muted}>{c.qrNote}</Text>
  </>;
}
const d=StyleSheet.create({
  paper:{borderWidth:1,borderColor:'#67552D',borderRadius:17,padding:19,minHeight:310,backgroundColor:'#201B15',gap:12,overflow:'hidden',justifyContent:'center'},
  cover:{minHeight:350,borderColor:'#A17D3D'},coverContent:{alignItems:'center',gap:12,paddingVertical:14},
  lion:{fontSize:46},brand:{fontSize:34,fontWeight:'900',color:INK,textAlign:'center',letterSpacing:1.1},
  caption:{color:'#BFB29F',fontSize:12,lineHeight:18,textAlign:'center'},
  edition:{fontSize:11,fontWeight:'800',letterSpacing:1.3,color:GOLD,borderWidth:1,borderColor:GOLD,padding:8,borderRadius:9},
  logo:{width:125,height:50},schoolLogo:{width:'100%',height:92,backgroundColor:'#31143C',borderRadius:13},
  pageTitle:{fontSize:25,fontWeight:'800',color:INK},line:{height:1,backgroundColor:'#66583C'},
  postage:{width:54,height:58,borderWidth:1,borderStyle:'dashed',borderColor:GOLD,alignItems:'center',justifyContent:'center'},
  pocket:{alignItems:'center',justifyContent:'center',minHeight:185,borderWidth:2,borderStyle:'dashed',borderColor:GOLD,borderRadius:17,padding:15,gap:10},
  pocketTitle:{color:INK,fontSize:17,fontWeight:'800',textAlign:'center'},
  dots:{flexDirection:'row',alignItems:'center',justifyContent:'center'},dotTouch:{minHeight:32,minWidth:24,alignItems:'center',justifyContent:'center'},dot:{width:8,height:8,borderRadius:4,backgroundColor:'#4B453B'},
});
