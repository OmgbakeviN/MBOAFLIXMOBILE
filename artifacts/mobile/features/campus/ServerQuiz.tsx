import React, { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@/components/FeatherCompat';
import { ApiError } from '@/services/v2-api';
import { type Answers, type Attempt, type Campaign, type Result, failure, finishQuiz } from './api';
import { Button, Warning, gold, green, localDate, s, violet, white } from './ui';

export default function ServerQuiz({
  token,
  campaign,
  attempt,
  fr,
  close,
  expired,
}: {
  token: string;
  campaign: Campaign;
  attempt: Attempt;
  fr: boolean;
  close: () => void;
  expired: () => void;
}) {
  const [i, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [review, setReview] = useState(false);
  const lock = useRef(false);
  const lang = fr ? 'fr' : 'en',
    questions = attempt.questions,
    q = questions[i],
    last = i === questions.length - 1;
  const passed = result?.quiz.state === 'passed';
  function dismiss() {
    if (!lock.current) close();
  }
  async function submit() {
    if (lock.current || invalid || questions.some((x) => answers[x.id] === undefined)) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      setResult(await finishQuiz(token, campaign.campaign, attempt.attemptId, answers));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        expired();
        return;
      }
      if (e instanceof ApiError && [400, 403, 404, 409, 410].includes(e.status)) setInvalid(true);
      setError(failure(e, fr));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal visible animationType="slide" onRequestClose={dismiss}>
      <SafeAreaView style={s.safe}>
        <ScrollView key={result ? 'result' : q.id} contentContainerStyle={[s.content, { paddingBottom: 42 }]}>
          <View style={s.row}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={s.label}>{campaign.demo ? 'TEST  /  ' : ''}MBOA CAMPUS</Text>
              <Text style={s.title}>{fr ? 'Quiz culturel' : 'Culture quiz'}</Text>
            </View>
            <Pressable
              accessibilityLabel={fr ? 'Fermer' : 'Close'}
              accessibilityRole="button"
              disabled={busy}
              onPress={dismiss}
              style={s.icon}
            >
              <Feather name="x" color={white} size={21} />
            </Pressable>
          </View>
          {result ? (
            <View style={s.section}>
              <View style={[s.card, { alignItems: 'center', paddingVertical: 26 }]}>
                <Feather name={passed ? 'award' : 'book-open'} color={passed ? green : gold} size={38} />
                <Text style={[s.heading, { fontSize: 46, color: passed ? green : gold }]}>
                  {result.quiz.score}/5
                </Text>
                <Text style={s.title}>
                  {passed
                    ? fr
                      ? 'Quiz réussi !'
                      : 'Quiz passed!'
                    : fr
                      ? 'Encore un effort !'
                      : 'Keep practising!'}
                </Text>
                <Text style={[s.body, { textAlign: 'center' }]}>
                  {passed && campaign.progress && !campaign.progress.complete
                    ? fr
                      ? 'Votre score est enregistré. Il reste l’exploration à terminer.'
                      : 'Score saved. Finish exploring to unlock your coupon.'
                    : passed
                      ? fr
                        ? 'Consultez les offres pour choisir votre formule.'
                        : 'Check the offers to select your package.'
                      : result.quiz.retryAt
                        ? (fr ? 'Nouvelle tentative à partir du ' : 'Try again from ') +
                          localDate(result.quiz.retryAt, fr)
                        : fr
                          ? 'Vous pouvez refaire le quiz dès maintenant.'
                          : 'You can try the quiz again now.'}
                </Text>
              </View>
              <Button
                onPress={dismiss}
                label={
                  passed && campaign.progress && !campaign.progress.complete
                    ? fr
                      ? 'Continuer mon exploration'
                      : 'Continue exploring'
                    : passed
                      ? fr
                        ? 'Voir les offres'
                        : 'View offers'
                      : fr
                        ? 'Retour au Campus'
                        : 'Back to Campus'
                }
                icon="arrow-right"
              />
              <Button
                quiet
                label={
                  review
                    ? fr
                      ? 'Masquer la correction'
                      : 'Hide answers'
                    : fr
                      ? 'Voir la correction'
                      : 'Review answers'
                }
                icon="book-open"
                onPress={() => setReview((v) => !v)}
              />
              {review &&
                questions.map((item, j) => {
                  const correction = result.review.find((r) => r.id === item.id);
                  if (!correction) return null;
                  const ok = answers[item.id] === correction.correct;
                  return (
                    <View key={item.id} style={s.card}>
                      <Text style={s.title}>
                        {j + 1}. {item.prompt[lang]}
                      </Text>
                      {!ok && (
                        <Text style={s.body}>
                          {fr ? 'Votre choix • ' : 'Your choice • '}
                          {item.choices[answers[item.id]][lang]}
                        </Text>
                      )}
                      <Text style={[s.body, { color: green }]}>
                        {'✓ '}
                        {item.choices[correction.correct][lang]}
                      </Text>
                      <Text style={s.body}>{correction.explanation[lang]}</Text>
                    </View>
                  );
                })}
            </View>
          ) : (
            <>
              <View style={s.row}>
                {questions.map((item, j) => (
                  <View
                    key={item.id}
                    style={{
                      flex: 1,
                      height: 5,
                      borderRadius: 4,
                      backgroundColor: j <= i ? gold : '#34303C',
                    }}
                  />
                ))}
              </View>
              <Text style={s.label}>QUESTION {i + 1} / 5</Text>
              <Text accessibilityRole="header" style={[s.heading, { fontSize: 24, lineHeight: 31 }]}>
                {q.prompt[lang]}
              </Text>
              <View style={s.section}>
                {q.choices.map((choice, j) => {
                  const picked = answers[q.id] === j;
                  return (
                    <Pressable
                      key={j}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: picked }}
                      disabled={busy || invalid}
                      onPress={() => setAnswers((old) => ({ ...old, [q.id]: j }))}
                      style={[s.card, s.row, picked && styles.active]}
                    >
                      <Text style={[s.label, { color: picked ? gold : violet }]}>{'ABCD'[j]}</Text>
                      <Text style={[s.body, { flex: 1, color: white, fontSize: 16 }]}>{choice[lang]}</Text>
                      {picked && <Feather name="check" color={gold} size={19} />}
                    </Pressable>
                  );
                })}
              </View>
              {!!error && <Warning message={error} />}
              {invalid ? (
                <Button label={fr ? 'Retour au Campus' : 'Back to Campus'} onPress={dismiss} />
              ) : (
                <View style={s.row}>
                  {i > 0 && (
                    <View style={{ flex: 1 }}>
                      <Button
                        quiet
                        disabled={busy}
                        label={fr ? 'Précédent' : 'Back'}
                        onPress={() => setIndex(i - 1)}
                      />
                    </View>
                  )}
                  <View style={{ flex: 1.2 }}>
                    <Button
                      label={last ? (fr ? 'Valider' : 'Submit') : fr ? 'Suivant' : 'Next'}
                      busy={busy}
                      disabled={answers[q.id] === undefined}
                      onPress={() => (last ? void submit() : setIndex(i + 1))}
                    />
                  </View>
                </View>
              )}
              <Text style={s.small}>
                {fr ? 'Fin de la tentative • ' : 'Attempt ends • '}
                {localDate(attempt.expiresAt, fr)}
                {fr
                  ? '\nSi vous fermez le quiz, les réponses non envoyées seront perdues.'
                  : '\nClosing the quiz discards unsent answers.'}
              </Text>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
const styles = StyleSheet.create({ active: { backgroundColor: '#302619', borderColor: gold } });
