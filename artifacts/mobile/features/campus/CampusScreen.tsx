import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { useAccountStorage } from '@/hooks/useAccountStorage';
import { useRouter } from 'expo-router';
import Feather, { FeatherCompatName } from '@/components/FeatherCompat';
import { V2PreviewScreen } from '@/components/V2PreviewScreen';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { COPY } from './copy';
import { isValidContact, Lang, makeQuiz, parseResult, PASS_MARK, Question, QuizResult, retryRemaining, scoreQuiz } from './quiz';

const GOLD = '#D8B45A', PURPLE = '#E9A8F2', GREEN = '#4CC38A', TEXT = '#F4F1EA', MUTED = '#CFC8B8';
type Copy = (typeof COPY)[Lang];
const STORE = '@mboa_flix_campus_practice_v1:';
const PLAY_LINK = 'https://play.google.com/store/apps/details?id=com.kevinomgba.mobile';
const SCHOOL_LINK = 'https://www.nazlitechschool.org';

function Button({ label, onPress, icon, disabled = false, secondary = false }: {label:string; onPress:()=>void; icon?:FeatherCompatName; disabled?:boolean; secondary?:boolean}) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
    style={({pressed})=>[s.button, secondary && s.secondary, disabled && s.disabled, pressed && {opacity:0.78}]}>
    {icon && <Feather name={icon} size={17} color={secondary ? GOLD : '#FFFFFF'}/>}
    <Text style={[s.buttonLabel, secondary && {color:GOLD}]}>{label}</Text>
  </Pressable>;
}
function Sheet({ title, close, closeLabel, children, bottom = false }: {title:string; close:()=>void; closeLabel:string; children:React.ReactNode;bottom?:boolean}) {
  return <Modal visible animationType="slide" onRequestClose={close} transparent={bottom}>
    <SafeAreaView style={[s.modalSafe,bottom&&s.modalOverlay]} edges={['top','bottom']}>
      <KeyboardAvoidingView style={[{flex:1},bottom&&{justifyContent:'flex-end'}]} behavior={Platform.OS==='ios'?'padding':undefined}>
        <View style={bottom?s.bottomSheet:{flex:1}}>
        <View style={s.modalHeader}>
          <Text accessibilityRole="header" style={s.modalTitle}>{title}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={close} style={s.close}><Feather name="x" color={TEXT} size={22}/></Pressable>
        </View>
        <ScrollView contentContainerStyle={s.modalContent} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
}
function QuizSheet({ c, lang, close, onResult }: {c:Copy;lang:Lang;close:()=>void;onResult:(result:QuizResult)=>void}) {
  const [questions] = useState<Question[]>(makeQuiz);
  const [answers,setAnswers] = useState<Record<string,string>>({});
  const [index,setIndex] = useState(0);
  const [result,setResult] = useState<QuizResult|null>(null);
  const [review,setReview] = useState(false);
  const question = questions[index];
  function finish() {
    if(result || questions.some(q=>answers[q.id]===undefined)) return;
    const value={score:scoreQuiz(questions,answers),at:Date.now()};
    setResult(value);onResult(value);
  }
  return <Sheet title={c.quizTitle} close={close} closeLabel={c.close}>
    {result ? <>
      <View style={s.card}>
        <Feather name={result.score>=PASS_MARK?'award':'book-open'} color={result.score>=PASS_MARK?GREEN:GOLD} size={36}/>
        <Text style={s.eyebrow}>{c.result}</Text><Text style={s.score}>{result.score}/5</Text>
        <Text style={s.title}>{result.score>=PASS_MARK?c.passed:c.failed}</Text>
        <Text style={s.body}>{result.score<PASS_MARK?`${c.retry} 24 ${c.hours}.`:c.local}</Text>
        <Button label={c.review} secondary icon="book-open" onPress={()=>setReview(v=>!v)}/>
      </View>
      {review && questions.map((q,i)=><View key={q.id} style={s.card}>
        <Text style={s.title}>{i+1}. {q.prompt[lang]}</Text>
        <Text style={[s.body,{color:answers[q.id]===q.correct?GREEN:GOLD}]}>{c.chosen}: {q.choices.find(a=>a.id===answers[q.id])?.label[lang]}</Text>
        <Text style={s.body}>{c.correct}: {q.choices.find(a=>a.id===q.correct)?.label[lang]}</Text>
        <Text style={s.muted}>{q.explanation[lang]}</Text>
      </View>)}
      <Button label={c.close} onPress={close}/>
    </> : <>
      <Text style={s.body}>{c.quizIntro}</Text>
      <Text style={s.eyebrow}>{c.question} {index+1}/5</Text>
      <View style={s.track}><View style={[s.fill,{width:`${(index+1)*20}%`}]}/></View>
      <Text style={s.question}>{question.prompt[lang]}</Text>
      {question.choices.map(choice=>{const selected=answers[question.id]===choice.id;return <Pressable key={choice.id} accessibilityRole="radio" accessibilityState={{selected}} onPress={()=>setAnswers(a=>({...a,[question.id]:choice.id}))} style={[s.option,selected&&s.selected]}>
        <View style={[s.circle,selected&&s.selectedCircle]}>{selected&&<Feather name="check" size={15} color="#111"/>}</View><Text style={s.optionLabel}>{choice.label[lang]}</Text>
      </Pressable>;})}
      <View style={s.buttonRow}>
        <View style={{flex:1}}><Button label={c.previous} secondary disabled={index===0} onPress={()=>setIndex(i=>Math.max(0,i-1))}/></View>
        <View style={{flex:1}}><Button label={index===4?c.finish:c.next} disabled={answers[question.id]===undefined} onPress={()=>index===4?finish():setIndex(i=>Math.min(4,i+1))}/></View>
      </View>
    </>}
  </Sheet>;
}
function ApplicationSheet({ c, close }: {c:Copy;close:()=>void}) {
  const [name,setName]=useState(''); const [contact,setContact]=useState(''); const [consent,setConsent]=useState(false);
  const [error,setError]=useState(false); const [validated,setValidated]=useState(false);
  function submit() {
    if(name.trim().length<2 || !isValidContact(contact) || !consent){setError(true);return;}
    // Intentionally local and ephemeral: no API, storage, email or real application.
    setName('');setContact('');setConsent(false);setError(false);setValidated(true);
  }
  return <Sheet title={c.application} close={close} closeLabel={c.close} bottom>
    <View style={s.notice}><Feather name="info" color={GOLD} size={20}/><Text style={s.flexText}>{c.appNote}</Text></View>
    {validated ? <View style={s.card}><Feather name="check-circle" size={35} color={GREEN}/><Text style={s.title}>{c.submitted}</Text><Button label={c.close} onPress={close}/></View> : <>
      <Text style={s.label}>{c.name}</Text><TextInput accessibilityLabel={c.name} value={name} onChangeText={setName} maxLength={100} style={s.input} placeholder={c.name} placeholderTextColor="#9A958A" autoComplete="off"/>
      <Text style={s.label}>{c.contact}</Text><TextInput accessibilityLabel={c.contact} value={contact} onChangeText={setContact} maxLength={180} style={s.input} placeholder={c.contact} placeholderTextColor="#9A958A" autoCapitalize="none" autoCorrect={false} autoComplete="off"/>
      <Pressable accessibilityRole="checkbox" accessibilityState={{checked:consent}} onPress={()=>setConsent(v=>!v)} style={s.option}><View style={[s.circle,consent&&s.selectedCircle]}>{consent&&<Feather name="check" size={15} color="#111"/>}</View><Text style={s.optionLabel}>{c.consent}</Text></Pressable>
      {error&&<Text accessibilityLiveRegion="polite" style={{color:'#FFB2B2',lineHeight:20}}>{c.invalid}</Text>}
      <Button label={c.submit} onPress={submit}/><Button label={c.cancel} secondary onPress={close}/>
    </>}
    <Text style={s.muted}>{c.appFooter}</Text>
  </Sheet>;
}
export default function CampusScreen({exitPractice}:{exitPractice:()=>void}) {
  const {user,isReady}=useAuth(); const {currentLanguage:lang}=useLanguage();
  const scope=user?.email?.trim().toLowerCase() || 'guest';
  if(!isReady) return <V2PreviewScreen title={COPY[lang].title} subtitle={COPY[lang].subtitle}><ActivityIndicator color={GOLD}/></V2PreviewScreen>;
  return <CampusContent exitPractice={exitPractice} key={scope} scope={scope} hasProfile={!!user} lang={lang}/>;
}
function CampusContent({scope,hasProfile,lang,exitPractice}:{exitPractice:()=>void;scope:string;hasProfile:boolean;lang:Lang}) {
  const c=COPY[lang];const router=useRouter();const key=STORE+scope; const storage=useAccountStorage('campus',key);
  const [loaded,setLoaded]=useState(false);const [result,setResult]=useState<QuizResult|null>(null);
  const [demo,setDemo]=useState(false);const [demoSteps,setDemoSteps]=useState([false,false,false,false]);
  const [sheet,setSheet]=useState<'quiz'|'apply'|null>(null);const [now,setNow]=useState(Date.now());
  useEffect(()=>{let active=true;storage.getItem().then(raw=>{if(active)setResult(parseResult(raw));}).catch(()=>{}).finally(()=>{if(active)setLoaded(true);});return()=>{active=false;};},[storage]);
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),60000);return()=>clearInterval(timer);},[]);
  const passed=!!result&&result.score>=PASS_MARK;
  const remaining=retryRemaining(result,now);
  const actual=[false,passed,false,false];
  const steps=demo?demoSteps:actual;
  const count=steps.filter(Boolean).length;
  const canPreview=demo&&count===4;
  const toggleDemo=()=>{setDemo(v=>!v);setDemoSteps([false,false,false,false]);setSheet(null);};
  function onResult(value:QuizResult){setResult(value);setNow(Date.now());void storage.setItem(JSON.stringify(value)).catch(()=>Alert.alert(c.storageError));}
  async function share(){try{await Share.share({message:`${c.shareMessage}\n${PLAY_LINK}`});}catch{Alert.alert(c.shareError);}}
  async function website(){try{await WebBrowser.openBrowserAsync(SCHOOL_LINK);}catch{Alert.alert(c.websiteError);}}
  const actions=[
    {title:c.films,note:c.filmsNote,icon:'film' as const,action:c.openFilms,onPress:()=>router.push('/explore')},
    {title:c.quiz,note:`${c.quizNote}\n${result?`${c.resultSaved}: ${result.score}/5`:c.noResult}${remaining>0?` · ${c.retry} ${Math.ceil(remaining/3600000)} ${c.hours}`:''}`,icon:'book-open' as const,action:passed?c.study:c.takeQuiz,onPress:()=>passed?router.push('/(tabs)/culture'):setSheet('quiz'),disabled:!loaded||remaining>0},
    {title:c.invite,note:c.inviteNote,icon:'share-2' as const,action:c.share,onPress:()=>{void share();}},
    {title:c.profile,note:hasProfile?`${c.profileNote}\n${c.localProfile}`:c.profileNote,icon:'user' as const,action:c.openProfile,onPress:()=>router.push(hasProfile?'/(tabs)/profile':'/register')},
  ];
  const courseRoutes=['/explore','/film-trails','/food'] as const;
  return <V2PreviewScreen title={lang==='fr'?'Entraînement':'Practice'} subtitle={c.subtitle}>
    <Button secondary icon="arrow-left" label={lang==='fr'?'Retour au Campus':'Back to Campus'} onPress={exitPractice}/>
    <View style={s.logoPanel}><Image source={require('@/assets/images/nazli-campus-logo.png')} style={s.logo} resizeMode="contain" accessibilityLabel="Nazli Tech School"/></View>
    <View style={s.hero}>
      <LinearGradient colors={['#35133F','#120815']} start={{x:0,y:0}} end={{x:1,y:1}} style={StyleSheet.absoluteFill}/>
      <Text style={s.eyebrow}>{c.eyebrow}</Text><Text style={s.headline}>{c.headline}</Text><Text style={s.body}>{c.intro}</Text>
      <View style={s.progressRow}><Text style={s.score}>{count}/4</Text><Text style={s.body}>{c.steps}</Text></View>
      <View style={s.levels}>{[1,2,3,4].map(n=><View key={n} style={[s.level,n<=count&&s.activeLevel]}><Text style={[s.levelText,n<=count&&{color:'#111'}]}>{c.level} {n}</Text></View>)}</View>
      <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:4,now:count}} style={s.track}><View style={[s.fill,{width:`${count*25}%`}]}/></View>
      <Text style={s.label}>{c.status}: {canPreview?c.ready:c.building}</Text><Text style={s.muted}>{c.discount}</Text>
      <Button label={canPreview?c.apply:c.complete} disabled={!canPreview} icon="graduation-cap" onPress={()=>setSheet('apply')}/>
      <Text style={s.muted}>{demo?c.demoHint:c.local}</Text><Text style={s.muted}>{c.official}</Text>
    </View>
    <View style={[s.card,{borderColor:'#58206A'}]}><Text style={s.eyebrow}>{demo?c.demoActive:c.demoTitle}</Text><Text style={s.body}>{c.demoNote}</Text><Button secondary label={demo?c.leaveDemo:c.startDemo} onPress={toggleDemo}/></View>
    <Text style={s.section}>{c.stepsTitle}</Text>
    {!loaded&&<ActivityIndicator color={GOLD}/>}
    {actions.map((a,i)=><View key={i} style={s.card}>
      <View style={s.taskHeader}>
        <Pressable accessibilityRole="checkbox" accessibilityLabel={`${c.demoToggle}: ${a.title}`} accessibilityState={{checked:steps[i],disabled:!demo}} disabled={!demo} onPress={()=>setDemoSteps(old=>old.map((v,j)=>i===j?!v:v))} hitSlop={10} style={[s.circle,steps[i]&&s.doneCircle]}>{steps[i]&&<Feather name="check" size={15} color="#111"/>}</Pressable>
        <View style={{flex:1,gap:4}}><Text style={s.title}>{a.title}</Text><Text style={[s.small,{color:steps[i]?GREEN:PURPLE}]}>{steps[i]?(demo?c.done:c.practice):c.pending}</Text></View><Feather name={a.icon} color={PURPLE} size={22}/>
      </View><Text style={s.body}>{a.note}</Text><Button secondary label={a.action} disabled={a.disabled} onPress={a.onPress}/>
    </View>)}
    <View style={[s.card,{borderColor:'#58206A'}]}><Text style={s.eyebrow}>{c.bonus}</Text><Text style={s.body}>{c.bonusText}</Text></View>
    <View style={s.card}><Text style={s.section}>{c.how}</Text>{c.howSteps.map((step,i)=><View key={step} style={s.taskHeader}><View style={s.number}><Text style={{color:GOLD,fontWeight:'800'}}>{i+1}</Text></View><Text style={s.flexText}>{step}</Text></View>)}</View>
    <Text style={s.section}>{c.courses}</Text>
    {c.courseNames.map((title,i)=><View key={i} style={s.card}><Text style={s.eyebrow}>{['FILM','TRIP','CUISINE'][i]}</Text><Text style={s.title}>{title}</Text><Text style={s.body}>{c.courseNotes[i]}</Text><Button secondary label={c.courseLinks[i]} icon="arrow-right" onPress={()=>router.push(courseRoutes[i] as never)}/></View>)}
    <Text style={s.muted}>{c.websiteNote}</Text><Button label={c.website} icon="arrow-up-right" onPress={()=>{void website();}}/>
    <Text style={s.section}>{c.alumni}</Text><View style={s.card}><Feather name="award" size={25} color={GOLD}/><Text style={s.title}>MBOA FLIX</Text><Text style={s.body}>{c.alumniText}</Text></View>
    <Text style={s.section}>{c.students}</Text><View style={s.card}><Feather name="video" size={25} color={GOLD}/><Text style={s.body}>{c.studentsText}</Text></View>
    {sheet==='quiz'&&<QuizSheet c={c} lang={lang} close={()=>setSheet(null)} onResult={onResult}/>}
    {sheet==='apply'&&canPreview&&<ApplicationSheet c={c} close={()=>setSheet(null)}/>}
  </V2PreviewScreen>;
}
const s=StyleSheet.create({
  logoPanel:{backgroundColor:'#150714',borderColor:'#58206A',borderWidth:1,borderRadius:18,padding:12,alignItems:'center'},logo:{width:190,height:108},
  hero:{borderWidth:1,borderColor:'#58206A',borderRadius:24,overflow:'hidden',padding:18,gap:12},card:{backgroundColor:'#151515',borderWidth:1,borderColor:'#262626',borderRadius:20,padding:16,gap:10},
  eyebrow:{color:PURPLE,fontSize:11,fontWeight:'800',letterSpacing:1.1},headline:{fontSize:26,fontWeight:'800',color:TEXT,lineHeight:31},section:{fontSize:20,fontWeight:'800',color:TEXT},title:{fontSize:17,fontWeight:'700',color:TEXT},body:{fontSize:14,color:MUTED,lineHeight:21},muted:{fontSize:12,color:'#B6AFA4',lineHeight:18},small:{fontSize:12,fontWeight:'600'},label:{fontSize:14,color:TEXT,fontWeight:'700'},score:{fontSize:32,fontWeight:'800',color:GOLD},progressRow:{flexDirection:'row',alignItems:'baseline',gap:8},
  levels:{flexDirection:'row',gap:5},level:{flex:1,alignItems:'center',justifyContent:'center',borderRadius:12,paddingVertical:8,paddingHorizontal:2,backgroundColor:'#302435'},activeLevel:{backgroundColor:GOLD},levelText:{fontSize:11,fontWeight:'700',color:TEXT,textAlign:'center'},track:{height:8,borderRadius:5,backgroundColor:'#393039',overflow:'hidden'},fill:{height:8,backgroundColor:GOLD,borderRadius:5},
  button:{minHeight:46,borderRadius:14,backgroundColor:'#7A1A88',paddingHorizontal:12,paddingVertical:12,justifyContent:'center',alignItems:'center',flexDirection:'row',gap:8},secondary:{backgroundColor:'#242024',borderWidth:1,borderColor:'#4A3D1C'},disabled:{opacity:0.42},buttonLabel:{color:'#FFF',fontSize:14,fontWeight:'700',textAlign:'center',flexShrink:1},buttonRow:{flexDirection:'row',gap:10},taskHeader:{flexDirection:'row',alignItems:'center',gap:10},circle:{width:26,height:26,borderRadius:13,borderWidth:2,borderColor:'#666',alignItems:'center',justifyContent:'center'},doneCircle:{backgroundColor:GREEN,borderColor:GREEN},selectedCircle:{backgroundColor:GOLD,borderColor:GOLD},number:{width:28,height:28,borderRadius:14,backgroundColor:'#2A2210',alignItems:'center',justifyContent:'center'},flexText:{flex:1,color:MUTED,fontSize:14,lineHeight:21},
  modalSafe:{flex:1,backgroundColor:'#0A0A0A'},modalOverlay:{backgroundColor:'rgba(0,0,0,0.72)'},bottomSheet:{maxHeight:'93%',backgroundColor:'#121212',borderTopLeftRadius:26,borderTopRightRadius:26,borderTopWidth:1,borderColor:'#393039',overflow:'hidden'},modalHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,paddingHorizontal:18,paddingVertical:12,borderBottomWidth:1,borderColor:'#262626'},modalTitle:{flex:1,fontSize:22,fontWeight:'800',color:TEXT},close:{width:44,height:44,borderRadius:22,backgroundColor:'#222',alignItems:'center',justifyContent:'center'},modalContent:{padding:18,gap:14,paddingBottom:40},question:{fontSize:23,lineHeight:29,fontWeight:'800',color:TEXT},option:{flexDirection:'row',alignItems:'center',gap:12,backgroundColor:'#151515',borderWidth:1,borderColor:'#383338',borderRadius:16,padding:14,minHeight:54},selected:{borderColor:GOLD,backgroundColor:'#2A2210'},optionLabel:{flex:1,color:TEXT,fontSize:15,lineHeight:22},input:{backgroundColor:'#151515',borderWidth:1,borderColor:'#383338',borderRadius:14,padding:14,fontSize:16,color:TEXT,minHeight:50},notice:{flexDirection:'row',alignItems:'center',gap:10,padding:14,borderRadius:14,backgroundColor:'#2A2210',borderWidth:1,borderColor:'#4A3D1C'},
});
