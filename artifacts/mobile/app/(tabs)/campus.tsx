import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { V2FeatureCard } from '@/components/V2FeatureCard';
import { V2PreviewList, V2PreviewScreen } from '@/components/V2PreviewScreen';

export default function CampusScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return <V2PreviewScreen title="Mboa Campus" subtitle="Nazli Tech School × MBOA FLIX">
    <View style={styles.logoPanel}>
      <Image source={require('@/assets/images/nazli-campus-logo.png')} style={styles.logo}
        resizeMode="contain" accessibilityLabel="Nazli Tech School" />
    </View>
    <V2FeatureCard purple icon="graduation-cap" eyebrow="COGNOSCENTIA ELIGIBILITY CARD"
      title={t('v2.campusIntroTitle')} description={t('v2.campusIntroDescription')}
      action={t('v2.browseFilms')} onPress={() => router.push('/explore')} />
    <V2PreviewList title={t('v2.eligibilitySteps')} items={[t('v2.campusStep1'), t('v2.campusStep2'), t('v2.campusStep3'), t('v2.campusStep4')]} />
  </V2PreviewScreen>;
}
const styles = StyleSheet.create({
  logoPanel: { backgroundColor: '#150714', borderColor: '#58206A', borderWidth: 1, borderRadius: 18, padding: 12, alignItems: 'center' },
  logo: { width: 190, height: 108 },
});
