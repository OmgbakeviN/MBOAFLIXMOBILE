import React, { useEffect, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getCampaigns, reportActivity } from './api';
import { green, gold, s } from './ui';

type Props = { kind: 'films' | 'culture'; id: string; playing?: boolean };

export function ActivityNote({ kind, id, playing = true }: Props) {
  const { token, user } = useAuth();
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => setActive(state === 'active'));
    return () => sub.remove();
  }, []);
  if (!token || !user || !focused || !active || !playing) return null;
  return <Tracker key={JSON.stringify([user.id, kind, id])} token={token} kind={kind} id={id} />;
}

function Tracker({ kind, id, token }: Props & { token: string }) {
  const fr = useLanguage().currentLanguage === 'fr';
  const [notes, setNotes] = useState<Record<string, { text: string; done: boolean }>>({});
  useEffect(() => {
    let stopped = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    function later(action: () => void, ms: number) {
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!stopped) action();
      }, ms);
      timers.add(timer);
    }
    function show(slug: string, text: string, done = false) {
      if (!stopped) setNotes((prev) => ({ ...prev, [slug]: { text, done } }));
    }
    async function start() {
      let campaigns;
      try {
        campaigns = await getCampaigns(token);
      } catch {
        if (!stopped) later(() => void start(), 15000);
        return;
      }
      if (stopped) return;
      for (const c of campaigns) {
        const p = c.progress;
        if (!p?.enabled || p.complete) continue;
        if (kind === 'films' ? p.watchSeconds >= p.watchRequired : p.cultureCount >= p.cultureRequired)
          continue;
        const slug = c.campaign;
        const prefix = campaigns.length > 1 ? c.title + ' · ' : 'Campus · ';
        const tick = async (receipt?: string) => {
          if (stopped) return;
          try {
            const result = await reportActivity(token, slug, kind, id, receipt);
            if (stopped) return;
            const { progress, done, value } = result;
            const message =
              kind === 'films'
                ? done
                  ? fr
                    ? 'Visionnage validé'
                    : 'Viewing complete'
                  : `${value} / ${progress.watchRequired} s`
                : done
                  ? fr
                    ? `Fiche comptée · ${progress.cultureCount}/${progress.cultureRequired}`
                    : `Article counted · ${progress.cultureCount}/${progress.cultureRequired}`
                  : fr
                    ? `Gardez cette fiche ouverte ${progress.cardSeconds} s`
                    : `Keep this article open for ${progress.cardSeconds} s`;
            show(slug, prefix + message, done);
            if (!done && result.receipt) {
              const next = result.receipt;
              later(() => void tick(next), kind === 'culture' ? progress.cardSeconds * 1000 + 150 : 5000);
            }
          } catch {
            show(
              slug,
              prefix +
                (fr
                  ? 'Suivi interrompu. Rouvrez le contenu pour réessayer.'
                  : 'Tracking interrupted. Reopen this content to retry.'),
            );
          }
        };
        void tick();
      }
    }
    void start();
    return () => {
      stopped = true;
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [token, kind, id, fr]);
  if (!Object.keys(notes).length) return null;
  return (
    <View style={{ padding: 12, backgroundColor: '#201D27', borderRadius: 12, marginVertical: 8 }}>
      {Object.entries(notes).map(([slug, n]) => (
        <Text key={slug} accessibilityLiveRegion="polite" style={[s.body, { color: n.done ? green : gold }]}>
          {n.text}
        </Text>
      ))}
    </View>
  );
}
