import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { LinearGradient } from 'expo-linear-gradient';
import Feather from '@/components/FeatherCompat';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { ApiError } from '@/services/v2-api';
import {
  type Attempt,
  type Campaign,
  type Coupon,
  type Offer,
  claim,
  failure,
  getCampaigns,
  registrationLink,
  startQuiz,
} from './api';
import { Button, Warning, gold, green, localDate, muted, price, s, violet, white } from './ui';
import { Exploration } from './Exploration';
import ServerQuiz from './ServerQuiz';

function Hero({ fr }: { fr: boolean }) {
  return (
    <LinearGradient
      colors={['#49205B', '#261431', '#1B1127']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <View style={styles.orbit} />
      <View style={[styles.orbit, { right: -110, top: -110 }]} />
      <View style={s.row}>
        <Image
          source={require('@/assets/images/nazli-campus-logo.png')}
          resizeMode="contain"
          style={styles.logo}
        />
        <Text style={[s.label, { flex: 1, textAlign: 'right', color: gold }]}>
          {fr ? 'CAMEROUN' : 'CAMEROON'}
        </Text>
      </View>
      <Text style={[s.heading, { fontSize: 25 }]}>Mboa Roots &amp; Code</Text>
      <Text style={[s.body, { color: '#E7DCEF' }]}>
        {fr
          ? 'En 12 semaines, créez une application et développez un projet autour de l’artisanat camerounais avec l’IA.'
          : 'Build an app and develop a business idea around Cameroonian crafts using AI over 12 weeks.'}
      </Text>
      <Text style={[s.label, { letterSpacing: 0.6 }]}>
        AI TECH COGNOSCENTIA / {fr ? 'COHORTE 2' : 'COHORT 2'}
      </Text>
    </LinearGradient>
  );
}

function Ticket({
  value,
  offer,
  fr,
  close,
}: {
  value: Coupon;
  offer: Offer;
  fr: boolean;
  close: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const link = registrationLink(value);
  async function copy() {
    setError('');
    try {
      const clipboard = await import('expo-clipboard');
      const ok = await clipboard.setStringAsync(value.code, {
        android: { isSensitive: true },
        ios: { localOnly: true },
      });
      if (!ok) throw new Error();
      setCopied(true);
    } catch {
      setError(fr ? 'Appuyez longuement sur le code pour le copier.' : 'Press and hold the code to copy it.');
    }
  }
  async function register() {
    if (!link) return;
    try {
      await WebBrowser.openBrowserAsync(link);
    } catch {
      setError(fr ? 'Impossible d’ouvrir le site de Nazli.' : 'Unable to open the Nazli website.');
    }
  }
  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={s.content}>
          <View style={s.row}>
            <Text style={[s.heading, { flex: 1 }]}>{fr ? 'Mon coupon' : 'My coupon'}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={fr ? 'Fermer' : 'Close'}
              onPress={close}
              style={s.icon}
            >
              <Feather name="x" size={20} color={white} />
            </Pressable>
          </View>
          <LinearGradient colors={['#391849', '#1E1428']} style={styles.ticket}>
            <Feather name="award" size={38} color={gold} />
            <Text style={[s.label, { color: gold }]}>
              {value.demo ? (fr ? 'COUPON DE TEST' : 'TEST COUPON') : 'NAZLI TECH SCHOOL'}
            </Text>
            <Text style={s.title}>{packageName(offer, fr)}</Text>
            <Text style={s.heading}>{price(offer.discountedXaf)}</Text>
            <Text style={s.body}>
              {fr ? 'Économie de ' : 'Save '}
              {price(offer.standardXaf - offer.discountedXaf)}
            </Text>
            <View style={styles.divider} />
            <Text selectable style={styles.code}>
              {value.code}
            </Text>
            <Text style={s.small}>
              {fr ? 'Attribué le ' : 'Issued '}
              {localDate(value.claimedAt, fr)}
            </Text>
          </LinearGradient>
          <Button
            label={copied ? (fr ? 'Code copié' : 'Code copied') : fr ? 'Copier le code' : 'Copy code'}
            onPress={copy}
            icon={copied ? 'check' : 'credit-card'}
          />
          {value.demo ? (
            <Text style={s.body}>
              {fr
                ? 'Ce code de test ne donne aucune réduction réelle. Aucune inscription ni aucun paiement ne sera transmis.'
                : 'Test code only. No actual discount, registration or payment.'}
            </Text>
          ) : link ? (
            <>
              <Text style={s.body}>
                {fr
                  ? 'Saisissez le code sur le site de Nazli Tech School au moment du paiement. L’école confirme le tarif et votre inscription.'
                  : 'Enter the code at checkout on the Nazli Tech School website. The school confirms your price and enrollment.'}
              </Text>
              <Button
                quiet
                icon="arrow-up-right"
                label={fr ? 'S’inscrire chez Nazli' : 'Register with Nazli'}
                onPress={register}
              />
            </>
          ) : (
            <Warning
              message={
                fr
                  ? 'Lien d’inscription indisponible. Contactez Nazli Tech School.'
                  : 'Registration link unavailable. Contact Nazli Tech School.'
              }
            />
          )}
          {!!error && <Warning message={error} />}
          <Button quiet label={fr ? 'Retour au Campus' : 'Back to Campus'} onPress={close} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function packageName(offer: Offer, fr: boolean) {
  return offer.package === 'student' ? (fr ? 'Étudiant' : 'Student') : fr ? 'Établissement' : 'Institution';
}

function Course({
  campaign,
  fr,
  token,
  refresh,
  expired,
}: {
  campaign: Campaign;
  fr: boolean;
  token: string;
  refresh: () => void;
  expired: () => void;
}) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [ticket, setTicket] = useState<{ value: Coupon; offer: Offer } | null>(null);
  const locked = useRef(false);
  const quiz = campaign.quiz;
  const progress = campaign.progress;
  const exploring = progress && !progress.complete;
  const passed = quiz.state === 'passed';
  const waiting = quiz.state === 'cooldown';
  const resume = quiz.state === 'in_progress';
  async function perform(offer?: Offer) {
    if (locked.current) return;
    locked.current = true;
    setBusy(offer?.package ?? 'quiz');
    setError('');
    try {
      if (offer) setTicket({ value: await claim(token, campaign, offer), offer });
      else setAttempt(await startQuiz(token, campaign.campaign));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        expired();
        return;
      }
      setError(failure(e, fr));
    } finally {
      locked.current = false;
      setBusy('');
    }
  }
  const blocked = Boolean(busy);
  return (
    <View style={s.section}>
      <View style={s.row}>
        <Text style={[s.title, { flex: 1 }]}>
          {campaign.title === 'Mboa Roots and Code'
            ? fr
              ? 'Votre progression'
              : 'Your progress'
            : campaign.title}
        </Text>
        {campaign.demo && <Text style={styles.pill}>{fr ? 'DÉMO' : 'DEMO'}</Text>}
      </View>
      {campaign.demo && (
        <Text style={s.small}>
          {fr
            ? 'Environnement de test • Les codes sont fictifs.'
            : 'Test environment • Codes have no cash value.'}
        </Text>
      )}
      {campaign.endsAt && (
        <Text style={s.small}>
          {fr ? 'Fin de l’offre • ' : 'Offer ends • '}
          {localDate(campaign.endsAt, fr)}
        </Text>
      )}
      {progress && (progress.watchRequired > 0 || progress.cultureRequired > 0) && (
        <Exploration
          token={token}
          slug={campaign.campaign}
          progress={progress}
          fr={fr}
          refresh={refresh}
          expired={expired}
        />
      )}
      <View style={s.card}>
        <View style={s.row}>
          <Feather name={passed ? 'check-circle' : 'book-open'} color={passed ? green : violet} size={22} />
          <Text style={[s.title, { flex: 1 }]}>
            {passed ? (fr ? 'Quiz réussi' : 'Quiz passed') : fr ? 'Quiz culturel' : 'Culture quiz'}
          </Text>
          {quiz.score !== null && (
            <Text style={[s.title, { color: passed ? green : gold }]}>{quiz.score}/5</Text>
          )}
        </View>
        <Text style={s.body}>
          {passed && exploring
            ? fr
              ? 'Note enregistrée. Terminez votre exploration.'
              : 'Score saved. Finish exploring.'
            : passed
              ? fr
                ? 'Choisissez votre formule ci-dessous.'
                : 'Select your package below.'
              : (fr ? '5 questions sur le Cameroun • Objectif ' : '5 questions on Cameroon • Target ') +
                quiz.passMark +
                '/5'}
        </Text>
        {waiting && quiz.retryAt && (
          <Text style={s.body}>
            {fr ? 'Nouvel essai à partir du ' : 'Retry from '}
            {localDate(quiz.retryAt, fr)}
          </Text>
        )}
        {!passed &&
          (waiting ? (
            <Button quiet icon="refresh-cw" label={fr ? 'Actualiser' : 'Refresh'} onPress={refresh} />
          ) : (
            <Button
              label={
                resume ? (fr ? 'Reprendre le quiz' : 'Resume quiz') : fr ? 'Commencer le quiz' : 'Start quiz'
              }
              onPress={() => void perform()}
              icon="arrow-right"
              busy={busy === 'quiz'}
              disabled={blocked && busy !== 'quiz'}
            />
          ))}
      </View>
      <Text style={s.label}>{fr ? 'FORMULES ET TARIFS' : 'PACKAGES AND PRICING'}</Text>
      {campaign.offers.map((o) => {
        const claimed = o.state === 'claimed',
          sold = o.state === 'sold_out',
          unlocked = o.state === 'available' || claimed;
        const discount = (100 * (o.standardXaf - o.discountedXaf)) / o.standardXaf;
        return (
          <View style={s.card} key={o.package}>
            <View style={s.row}>
              <Text style={[s.title, { flex: 1 }]}>{packageName(o, fr)}</Text>
              {discount > 0 && Number.isInteger(discount) && <Text style={styles.saving}>−{discount}%</Text>}
            </View>
            {o.package === 'institution' && (
              <Text style={s.small}>{fr ? 'Jusqu’à 30 apprenants' : 'Up to 30 learners'}</Text>
            )}
            <View style={[s.row, { flexWrap: 'wrap' }]}>
              <Text style={styles.price}>{price(o.discountedXaf)}</Text>
              <Text style={[s.small, { textDecorationLine: 'line-through' }]}>{price(o.standardXaf)}</Text>
            </View>
            {unlocked ? (
              <Button
                icon={claimed ? 'eye' : 'award'}
                quiet={claimed}
                onPress={() => void perform(o)}
                busy={busy === o.package}
                disabled={blocked && busy !== o.package}
                label={
                  claimed
                    ? fr
                      ? 'Revoir mon coupon'
                      : 'View my coupon'
                    : campaign.demo
                      ? fr
                        ? 'Obtenir un code test'
                        : 'Get test code'
                      : fr
                        ? 'Obtenir mon coupon'
                        : 'Get my coupon'
                }
              />
            ) : (
              <View style={s.row}>
                <Feather name={sold ? 'alert-circle' : 'lock'} color={muted} size={14} />
                <Text style={[s.small, { flex: 1 }]}>
                  {sold
                    ? fr
                      ? 'Tous les codes ont été attribués.'
                      : 'No more codes available.'
                    : exploring
                      ? fr
                        ? 'Terminez l’exploration et réussissez le quiz.'
                        : 'Finish exploring and pass the quiz.'
                      : fr
                        ? 'Coupon accessible après réussite du quiz.'
                        : 'Pass the quiz to unlock this coupon.'}
                </Text>
              </View>
            )}
          </View>
        );
      })}
      {!!error && (
        <View style={s.section}>
          <Warning message={error} />
          <Button quiet label={fr ? 'Actualiser' : 'Refresh'} onPress={refresh} />
        </View>
      )}
      {attempt && (
        <ServerQuiz
          token={token}
          campaign={campaign}
          attempt={attempt}
          fr={fr}
          expired={expired}
          close={() => {
            setAttempt(null);
            refresh();
          }}
        />
      )}
      {ticket && (
        <Ticket
          {...ticket}
          fr={fr}
          close={() => {
            setTicket(null);
            refresh();
          }}
        />
      )}
    </View>
  );
}

function Dashboard({ token, fr, refresh }: { token: string | null; fr: boolean; refresh: () => void }) {
  const router = useRouter();
  const [courses, setCourses] = useState<Campaign[] | null>(null);
  const [error, setError] = useState('');
  const [needsLogin, setNeedsLogin] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setCourses(null);
      setError('');
      setNeedsLogin(false);
      if (token)
        getCampaigns(token)
          .then((list) => {
            if (active) setCourses(list);
          })
          .catch((e) => {
            if (!active) return;
            if (e instanceof ApiError && e.status === 401) setNeedsLogin(true);
            else setError(failure(e, fr));
          });
      return () => {
        active = false;
        setCourses(null);
      };
    }, [token, fr]),
  );
  const signIn = () => router.push({ pathname: '/login', params: { redirect: '/campus' } });
  const signUp = () => router.push({ pathname: '/register', params: { redirect: '/campus' } });
  if (!token || needsLogin)
    return (
      <View style={s.card}>
        <Text style={s.title}>
          {needsLogin
            ? fr
              ? 'Session expirée'
              : 'Session expired'
            : fr
              ? 'Débloquez votre coupon'
              : 'Unlock your coupon'}
        </Text>
        <Text style={s.body}>
          {fr
            ? 'Connectez-vous pour découvrir les missions, passer le quiz et retrouver votre code sur ce compte.'
            : 'Sign in to see offers, take the culture quiz and retrieve your code on this account.'}
        </Text>
        <Button label={fr ? 'Se connecter' : 'Sign in'} icon="user" onPress={signIn} />
        {!needsLogin && (
          <Button quiet label={fr ? 'Créer un compte' : 'Create an account'} onPress={signUp} />
        )}
      </View>
    );
  if (error)
    return (
      <View style={s.card}>
        <Warning message={error} />
        <Button label={fr ? 'Réessayer' : 'Try again'} onPress={refresh} />
      </View>
    );
  if (courses === null) return <ActivityIndicator size="large" color={gold} style={{ margin: 24 }} />;
  return (
    <View style={{ gap: 18 }}>
      {courses.length === 0 && (
        <Text style={s.body}>
          {fr ? 'Aucune campagne ouverte pour le moment.' : 'There are no open campaigns right now.'}
        </Text>
      )}
      {courses.map((course) => (
        <Course
          key={course.campaign}
          token={token}
          campaign={course}
          fr={fr}
          refresh={refresh}
          expired={() => setNeedsLogin(true)}
        />
      ))}
      <Button
        quiet
        icon="refresh-cw"
        label={fr ? 'Actualiser les offres' : 'Refresh offers'}
        onPress={refresh}
      />
    </View>
  );
}

export default function CampusHome() {
  const [revision, reload] = useState(0);
  const refresh = () => reload((n) => n + 1);
  const { user, token, isReady } = useAuth();
  const { currentLanguage } = useLanguage();
  const fr = currentLanguage === 'fr';
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 160 }]}
      >
        <Text accessibilityRole="header" style={s.heading}>
          Mboa Campus
        </Text>
        <Hero fr={fr} />
        {isReady ? (
          <Dashboard key={JSON.stringify([user?.id, revision])} refresh={refresh} token={token} fr={fr} />
        ) : (
          <ActivityIndicator color={gold} />
        )}
        <View style={[s.section, { borderTopWidth: 1, borderColor: '#302B35', paddingTop: 16 }]}>
          <Text style={s.title}>{fr ? 'Espace d’entraînement' : 'Practice area'}</Text>
          <Text style={s.body}>
            {fr
              ? 'Découvrez les quatre missions en simulation. Les résultats de cet espace ne débloquent aucun coupon.'
              : 'Try the four simulated missions. Practice results cannot unlock a coupon.'}
          </Text>
          <Button
            quiet
            icon="book-open"
            label={fr ? 'Explorer les missions' : 'Explore the missions'}
            onPress={() => router.push('/campus-practice' as never)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  hero: {
    gap: 10,
    borderRadius: 24,
    padding: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#664078',
  },
  orbit: {
    width: 216,
    height: 216,
    borderRadius: 108,
    borderWidth: 1,
    borderColor: '#DAAE5940',
    position: 'absolute',
    right: -81,
    top: -80,
  },
  logo: { width: 99, height: 56, borderRadius: 8 },
  pill: {
    fontWeight: '800',
    color: gold,
    backgroundColor: '#352B19',
    fontSize: 11,
    letterSpacing: 0.7,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  saving: {
    color: green,
    backgroundColor: '#15352D',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: '800',
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  price: { color: gold, fontWeight: '800', fontSize: 21 },
  ticket: {
    gap: 13,
    padding: 22,
    borderRadius: 26,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6D4980',
  },
  code: { fontWeight: '800', fontSize: 21, letterSpacing: 1.1, textAlign: 'center', color: gold },
  divider: { width: '100%', height: 1, backgroundColor: '#896E9F', marginVertical: 5 },
});
