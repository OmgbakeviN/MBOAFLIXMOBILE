import { z } from 'zod';
import { ApiError, request } from '@/services/v2-api';

const date = z.string().refine((s) => Number.isFinite(Date.parse(s)));
const pair = z.object({ fr: z.string(), en: z.string() });
const pack = z.enum(['student', 'institution']);
const quiz = z.object({
  state: z.enum(['ready', 'in_progress', 'cooldown', 'passed']),
  passMark: z.number().int().min(1).max(5),
  score: z.number().int().min(0).max(5).nullable(),
  retryAt: date.optional(),
  expiresAt: date.optional(),
});
const offer = z.object({
  package: pack,
  state: z.enum(['locked', 'available', 'sold_out', 'claimed']),
  standardXaf: z.number().int().positive(),
  discountedXaf: z.number().int().positive(),
});
const count = z.number().int().nonnegative();
const progress = z.object({
  enabled: z.boolean(),
  complete: z.boolean(),
  watchSeconds: count,
  watchRequired: count,
  cultureCount: count,
  cultureRequired: count,
  cardSeconds: z.number().int().positive(),
});
const activity = z.object({
  progress,
  done: z.boolean(),
  receipt: z.string().uuid().nullable(),
  value: count,
});
export type Progress = z.infer<typeof progress>;
export async function setTracking(token: string, campaign: string, enabled: boolean) {
  return progress.parse(await request('campus/tracking/', 'POST', { campaign, enabled }, token));
}
export async function reportActivity(
  token: string,
  campaign: string,
  kind: 'culture' | 'films',
  id: string,
  receipt?: string,
) {
  return activity.parse(await request('campus/activity/', 'POST', { campaign, kind, id, receipt }, token));
}
const campaign = z.object({
  campaign: z.string().min(1),
  title: z.string().min(1),
  demo: z.boolean(),
  endsAt: date.nullable(),
  quiz,
  progress: progress.optional(),
  offers: z.array(offer).min(1),
});
const status = z.object({ campaigns: z.array(campaign) });
const challenge = z.object({
  attemptId: z.string().uuid(),
  expiresAt: date,
  questions: z
    .array(
      z.object({
        id: z.string(),
        prompt: pair,
        choices: z.array(pair).length(4),
      }),
    )
    .length(5),
});
const result = z.object({
  quiz,
  review: z
    .array(
      z.object({
        id: z.string(),
        correct: z.number().int().min(0).max(3),
        explanation: pair,
      }),
    )
    .length(5),
});
const coupon = z.object({
  campaign: z.string(),
  package: pack,
  demo: z.boolean(),
  code: z.string().min(1).max(100),
  claimedAt: date,
  registrationUrl: z.string().nullable(),
});
export type Campaign = z.infer<typeof campaign>;
export type Offer = z.infer<typeof offer>;
export type Attempt = z.infer<typeof challenge>;
export type Result = z.infer<typeof result>;
export type Coupon = z.infer<typeof coupon>;
export type Answers = Record<string, number>;

export function registrationLink(value: Coupon): string | null {
  if (value.demo || !value.registrationUrl || /^test-/i.test(value.code)) return null;
  const url = value.registrationUrl;
  if (/[\s\\]/.test(url) || !/^https:\/\/(www\.)?nazlitechschool\.org(?:[/?#]|$)/i.test(url)) return null;
  return url;
}

export async function getCampaigns(token: string) {
  return status.parse(await request('campus/status/', 'GET', undefined, token)).campaigns;
}

export async function startQuiz(token: string, slug: string) {
  return challenge.parse(await request('campus/quiz/start/', 'POST', { campaign: slug }, token));
}

export async function finishQuiz(token: string, slug: string, attemptId: string, answers: Answers) {
  return result.parse(
    await request('campus/quiz/submit/', 'POST', { campaign: slug, attemptId, answers }, token),
  );
}

export async function claim(token: string, current: Campaign, selected: Offer) {
  const value = coupon.parse(
    await request(
      'campus/coupons/claim/',
      'POST',
      {
        campaign: current.campaign,
        package: selected.package,
      },
      token,
    ),
  );
  if (
    value.campaign !== current.campaign ||
    value.package !== selected.package ||
    value.demo !== current.demo
  )
    throw new Error('Unexpected coupon');
  return value;
}

export function failure(e: unknown, fr: boolean) {
  if (e instanceof ApiError) {
    if (e.status === 401)
      return fr ? 'Session expirée. Reconnectez-vous.' : 'Session expired. Please sign in again.';
    if (e.status === 410)
      return fr
        ? 'Le temps est écoulé. Fermez le quiz pour recommencer.'
        : 'Time is up. Close the quiz to start over.';
    if (e.status === 404)
      return fr
        ? 'Parcours indisponible. Vérifiez le serveur V2 ou actualisez Campus.'
        : 'Unavailable. Check the V2 server or refresh Campus.';
    if (e.message === 'sold_out')
      return fr ? 'Tous les codes de cette offre ont été attribués.' : 'No codes remain for this offer.';
    if (e.status === 409 || e.status === 403)
      return fr
        ? 'Votre progression a changé. Actualisez Campus.'
        : 'Your progress has changed. Refresh Campus.';
    if (e.status === 429 || e.status === 503)
      return fr ? 'Serveur occupé. Réessayez dans quelques instants.' : 'Server busy. Try again shortly.';
    if (e.status === 400)
      return fr ? 'Réponses non valides. Relancez le quiz.' : 'Invalid answers. Restart the quiz.';
  }
  if (e instanceof z.ZodError)
    return fr
      ? 'Réponse Campus incompatible. Vérifiez la version du serveur.'
      : 'Incompatible Campus response. Check the server version.';
  return fr
    ? 'Impossible de joindre Campus. Vérifiez votre connexion et réessayez.'
    : 'Campus is unreachable. Check your connection and try again.';
}
