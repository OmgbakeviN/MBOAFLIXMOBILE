import React, { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Feather from '@/components/FeatherCompat';

export function V2PreviewScreen({ title, subtitle, children, standalone = false }: {
  title: string; subtitle: string; children: ReactNode; standalone?: boolean;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={styles.safe} edges={standalone ? ['top', 'bottom'] : ['top']}>
      <ScrollView showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: standalone ? 24 : Math.max(145, insets.bottom + 130) }]}>
        <View style={styles.header}>
          {standalone && <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')}
            style={styles.back} onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
            <Feather name="arrow-left" size={22} color="#F4F1EA" />
          </Pressable>}
          <View style={styles.headerText}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </View>
        <View style={styles.notice}>
          <Feather name="info" size={17} color="#D8B45A" />
          <Text style={styles.noticeText}>{t('v2.previewNotice')}</Text>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function V2PreviewList({ title, items }: { title: string; items: string[] }) {
  return <View style={styles.list}>
    <Text style={styles.listTitle}>{title}</Text>
    {items.map((item) => <View key={item} style={styles.listRow}>
      <Feather name="chevron-right" size={17} color="#D8B45A" />
      <Text style={styles.item}>{item}</Text>
    </View>)}
  </View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A0A' },
  content: { paddingHorizontal: 18, paddingTop: 18, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  headerText: { flex: 1 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#151515', borderWidth: 1, borderColor: '#262626' },
  title: { color: '#F4F1EA', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#9A958A', fontSize: 13, marginTop: 4 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 12, backgroundColor: '#151515', borderRadius: 14, borderWidth: 1, borderColor: '#262626' },
  noticeText: { color: '#CFC8B8', flex: 1, fontSize: 12, lineHeight: 18 },
  list: { borderWidth: 1, borderColor: '#262626', backgroundColor: '#151515', borderRadius: 20, padding: 16, gap: 12 },
  listTitle: { color: '#F4F1EA', fontSize: 17, fontWeight: '700' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  item: { flex: 1, color: '#CFC8B8', fontSize: 14, lineHeight: 20 },
});
