import React from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { V2FeatureCard } from '@/components/V2FeatureCard';
import { V2PreviewList, V2PreviewScreen } from '@/components/V2PreviewScreen';

export default function ShopScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return <V2PreviewScreen standalone title="Mboa Shop" subtitle={t('v2.shopSubtitle')}>
    <V2PreviewList title="Explorer Kit" items={[t('v2.diaryDescription'), t('v2.braceletDescription')]} />
    <V2FeatureCard icon="compass" eyebrow="MBOA TRIP" title={t('v2.filmTitle')}
      description={t('v2.filmDescription')} action={t('v2.filmAction')} onPress={() => router.navigate('/trip')} />
  </V2PreviewScreen>;
}
