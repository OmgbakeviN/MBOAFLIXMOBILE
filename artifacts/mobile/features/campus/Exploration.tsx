import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ApiError } from '@/services/v2-api';
import { failure, type Progress, setTracking } from './api';
import { Button, gold, green, s, Warning } from './ui';

function Goal({
  label,
  value,
  target,
  unit,
}: {
  label: string;
  value: number;
  target: number;
  unit: string;
}) {
  if (!target) return null;
  const color = value >= target ? green : gold;
  return (
    <View style={{ gap: 7 }}>
      <View style={s.row}>
        <Text style={[s.body, { flex: 1, color: '#FAF7F3' }]}>{label}</Text>
        <Text style={[s.label, { color }]}>
          {Math.min(value, target)} / {target}
          {unit}
        </Text>
      </View>
      <View style={{ height: 6, borderRadius: 4, overflow: 'hidden', backgroundColor: '#363241' }}>
        <View
          style={{
            height: 6,
            backgroundColor: color,
            width: (Math.min(1, value / target) * 100 + '%') as `${number}%`,
          }}
        />
      </View>
    </View>
  );
}

export function Exploration({
  slug,
  progress: p,
  token,
  fr,
  refresh,
  expired,
}: {
  slug: string;
  progress: Progress;
  token: string;
  fr: boolean;
  refresh: () => void;
  expired: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await setTracking(token, slug, !p.enabled);
      refresh();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) expired();
      else setError(failure(e, fr));
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={s.card}>
      <Text style={[s.title, p.complete && { color: green }]}>
        {p.complete
          ? fr
            ? 'Exploration terminée'
            : 'Exploration complete'
          : fr
            ? 'Mon exploration'
            : 'My exploration'}
      </Text>
      <Goal
        label={fr ? 'Film ou court-métrage' : 'Film or short'}
        value={p.watchSeconds}
        target={p.watchRequired}
        unit=" s"
      />
      <Goal
        label={fr ? 'Fiches Culture' : 'Culture articles'}
        value={p.cultureCount}
        target={p.cultureRequired}
        unit=""
      />
      {!p.complete && (
        <>
          {p.watchRequired > p.watchSeconds && (
            <Text style={s.body}>
              {fr
                ? 'Regardez le même titre dans le lecteur de l’application. Les bandes-annonces et les épisodes sont exclus.'
                : 'Watch one title in the app player. Trailers and episodes do not count.'}
            </Text>
          )}
          {p.cultureRequired > p.cultureCount && (
            <Text style={s.body}>
              {fr
                ? `Ouvrez des fiches différentes dans Culture pendant au moins ${p.cardSeconds} s chacune. Attendez la confirmation.`
                : `Read different articles in Culture for at least ${p.cardSeconds} s each. Wait for confirmation.`}
            </Text>
          )}
          {!p.enabled && (
            <Text style={s.small}>
              {fr
                ? 'En activant le suivi, vous autorisez Campus à enregistrer sur votre compte les identifiants des contenus consultés et le temps de lecture utile à ces objectifs. Vous pouvez suspendre le suivi ici.'
                : 'Enable tracking to save content IDs and qualifying playback time to your account. You can pause tracking here.'}
            </Text>
          )}
          {p.enabled && p.watchSeconds < p.watchRequired && (
            <Button
              disabled={busy}
              label={fr ? 'Choisir un film' : 'Choose a film'}
              onPress={() => router.navigate('/')}
              icon="arrow-right"
            />
          )}
          {p.enabled && p.cultureCount < p.cultureRequired && (
            <Button
              quiet
              disabled={busy}
              label={fr ? 'Explorer la culture' : 'Explore culture'}
              onPress={() => router.navigate('/culture')}
              icon="book-open"
            />
          )}
        </>
      )}
      {(p.enabled || !p.complete) && (
        <Button
          label={
            p.enabled
              ? fr
                ? 'Suspendre le suivi'
                : 'Pause tracking'
              : fr
                ? 'Activer le suivi'
                : 'Enable tracking'
          }
          quiet={p.enabled}
          busy={busy}
          onPress={() => void toggle()}
        />
      )}
      {!!error && <Warning message={error} />}
    </View>
  );
}
