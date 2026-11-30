import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@/components/FeatherCompat';
import { Currency, formatBudget, INTERESTS, Language, TripInput } from './planner';
import { tripCopy } from './copy';

const GOLD = '#D8B45A';
function StepSlider({ label, value, formatted, min, max, step, onChange }: {
  label: string; value: number; formatted: string; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const ratio = (value - min) / (max - min);
  const change = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  return <View style={{ gap: 7 }}>
    <View style={styles.row}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{formatted}</Text></View>
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label} −`} disabled={value === min} onPress={() => change(value-step)} style={[styles.step, value === min && styles.disabled]}><Text style={styles.stepText}>−</Text></Pressable>
      <Pressable accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ min, max, now: value, text: formatted }}
        accessibilityActions={[{name:'increment'}, {name:'decrement'}]} onAccessibilityAction={e => change(value + (e.nativeEvent.actionName === 'increment' ? step : -step))}
        onLayout={e => setWidth(e.nativeEvent.layout.width)} onPress={e => { if (width > 0) change(min + Math.round((e.nativeEvent.locationX / width) * (max-min)/step)*step); }} style={styles.slider}>
        <View pointerEvents="none" style={styles.track}><View style={[styles.fill,{width: `${ratio*100}%`}]} /></View>
        <View pointerEvents="none" style={[styles.thumb,{left: Math.max(0, Math.min(width-18, ratio*width-9))}]} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label} +`} disabled={value === max} onPress={() => change(value+step)} style={[styles.step,value === max && styles.disabled]}><Text style={styles.stepText}>+</Text></Pressable>
    </View>
  </View>;
}
export function TripPlanner({ input, onChange, onGenerate, lang }: { input: TripInput; onChange: (v: TripInput) => void; onGenerate: () => void; lang: Language }) {
  const c = tripCopy[lang];
  return <View style={styles.card}>
    <View style={styles.row}><Text style={styles.eyebrow}>{c.planner}</Text><Feather name="compass" size={24} color={GOLD} /></View>
    <StepSlider label={c.duration} value={input.days} formatted={`${input.days} ${c.days}`} min={3} max={14} step={1} onChange={days => onChange({...input,days})}/>
    <StepSlider label={c.budget} value={input.budgetUsd} formatted={formatBudget(input.budgetUsd,input.currency,lang)} min={200} max={3000} step={100} onChange={budgetUsd => onChange({...input,budgetUsd})}/>
    <Text style={styles.label}>{c.currency}</Text>
    <View style={styles.wrap}>{(['USD','XAF','EUR'] as Currency[]).map(currency => <Pressable key={currency} accessibilityRole="button" accessibilityState={{selected: input.currency === currency}} onPress={() => onChange({...input,currency})} style={[styles.currency,input.currency === currency && styles.active]}><Text style={[styles.chipText,input.currency === currency && styles.activeText]}>{currency}</Text></Pressable>)}</View>
    {input.currency !== 'USD' && <Text style={styles.hint}>{c.fx}</Text>}
    <Text style={styles.label}>{c.interests}</Text>
    <View style={styles.wrap}>{INTERESTS.map(i => { const active = input.interests.includes(i); return <Pressable key={i} accessibilityRole="button" accessibilityState={{selected:active}} onPress={() => onChange({...input,interests:active ? input.interests.filter(x => x !== i) : [...input.interests,i]})} style={[styles.chip,active && styles.active]}>{active && <Feather name="check" size={14} color="#111"/>}<Text style={[styles.chipText,active && styles.activeText]}>{c.interested[i]}</Text></Pressable>; })}</View>
    {!input.interests.length && <Text style={styles.hint}>{c.choose}</Text>}
    <Pressable accessibilityRole="button" accessibilityState={{disabled:!input.interests.length}} disabled={!input.interests.length} onPress={onGenerate} style={({pressed}) => [styles.primary,(!input.interests.length || pressed) && styles.disabled]}><Feather name="compass" color="#111" size={19}/><Text style={styles.primaryText}>{c.create}</Text></Pressable>
  </View>;
}
const styles = StyleSheet.create({
  card:{backgroundColor:'#151515',borderWidth:1,borderColor:'#4A3D1C',borderRadius:24,padding:16,gap:15}, row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10}, eyebrow:{color:GOLD,fontSize:12,fontWeight:'800',letterSpacing:1.2}, label:{color:'#CFC8B8',fontSize:14,fontWeight:'600'},value:{color:'#F4F1EA',fontSize:16,fontWeight:'800'},step:{width:42,height:42,alignItems:'center',justifyContent:'center',backgroundColor:'#262626',borderRadius:13},stepText:{fontSize:23,color:GOLD,fontWeight:'700'},disabled:{opacity:.4}, slider:{height:42,flex:1,justifyContent:'center',minWidth:35},track:{height:7,backgroundColor:'#333',borderRadius:6,overflow:'hidden'},fill:{height:'100%',backgroundColor:GOLD,borderRadius:6},thumb:{position:'absolute',top:12,width:18,height:18,borderRadius:9,backgroundColor:'#F0D58A',borderWidth:2,borderColor:'#A8801F'}, wrap:{flexDirection:'row',flexWrap:'wrap',gap:8},currency:{flex:1,minHeight:42,alignItems:'center',justifyContent:'center',borderRadius:12,borderWidth:1,borderColor:'#333',backgroundColor:'#101010'},chip:{flexDirection:'row',gap:5,alignItems:'center',minHeight:44,paddingHorizontal:12,borderWidth:1,borderColor:'#333',borderRadius:22,backgroundColor:'#101010'},active:{backgroundColor:GOLD,borderColor:GOLD},chipText:{color:'#F4F1EA',fontSize:13,fontWeight:'600'},activeText:{color:'#111',fontWeight:'800'},hint:{color:'#B9B2A5',fontSize:12,lineHeight:18},primary:{backgroundColor:GOLD,borderRadius:16,minHeight:50,padding:12,flexDirection:'row',gap:8,justifyContent:'center',alignItems:'center'},primaryText:{color:'#111',fontSize:15,fontWeight:'800',flexShrink:1,textAlign:'center'},
});
