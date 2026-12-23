import { useCatalog } from '@/hooks/useCatalog';
import React, {
  useMemo,
  useState,
} from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Feather from '@/components/FeatherCompat';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CultureAdditions } from '@/features/culture/CultureCards';
import { THEME } from '@/constants/theme';
import { cultureCategoryLabel, cultureDescription, cultureTitle, localizedText } from '@/utils/localizedContent';
import { CultureItem } from '@/types';

type CultureFilter =
  | 'all'
  | CultureItem['category'];

type FeatherIconName =
  keyof typeof Feather.glyphMap;

const FILTERS: {
  id: CultureFilter;
  label: string;
}[] = [
  {
    id: 'all',
    label: 'All',
  },
  {
    id: 'music',
    label: 'Music',
  },
  {
    id: 'dance',
    label: 'Dance',
  },
  {
    id: 'tradition',
    label: 'Traditions',
  },
  {
    id: 'art',
    label: 'Art',
  },
  {
    id: 'festival',
    label: 'Festivals',
  },
  {
    id: 'heritage',
    label: 'Heritage',
  },
  {
    id: 'historical_place',
    label: 'Historical places',
  },
];

export default function CultureScreen() {
  const { CULTURE_ITEMS } = useCatalog();
  const router = useRouter();
  const { t } = useTranslation();

  const [
    activeFilter,
    setActiveFilter,
  ] =
    useState<CultureFilter>(
      'all'
    );

  const items = useMemo(() => {
    if (activeFilter === 'all') {
      return CULTURE_ITEMS;
    }

    return CULTURE_ITEMS.filter(
      (item) =>
        item.category ===
        activeFilter
    );
  }, [activeFilter, CULTURE_ITEMS]);

  return (
    <SafeAreaView
      style={styles.safe}
      edges={['top']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.scrollContent
        }
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>
            {t('culture.eyebrow')}
          </Text>

          <Text style={styles.title}>
            {t('culture.title')}
          </Text>

          <Text style={styles.subtitle}>
            {t('culture.subtitle')}
          </Text>
        </View>

        <View style={styles.foodGateway}>
          <LinearGradient
            colors={[
              '#292212',
              '#1C190D',
              '#16150D',
            ]}
            start={{
              x: 0,
              y: 0,
            }}
            end={{
              x: 1,
              y: 1,
            }}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.foodTop}>
            <Text style={styles.foodEyebrow}>
              {t('culture.cuisineEyebrow')}
            </Text>
            <Text style={styles.foodBadge}>{t('culture.cuisineExisting')}</Text>
          </View>
          <Text style={styles.foodTitle}>{t('culture.tasteCameroon')}</Text>
          <Text style={styles.foodDescription}>{t('culture.cuisineDescription')}</Text>
          <Pressable accessibilityRole="button" onPress={()=>router.push('/food')}
            style={({pressed})=>[styles.foodButton,pressed&&styles.pressed]}>
            <Text style={styles.foodButtonText}>{t('culture.cuisineAction')} ›</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t('culture.culturalStories')}
          </Text>

          <Text style={styles.sectionCount}>
            {t('culture.stories', { count: items.length })}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map(
            (filter) => (
              <Pressable
                key={filter.id}
                onPress={() => {
                  Haptics.selectionAsync();

                  setActiveFilter(
                    filter.id
                  );
                }}
                style={[
                  styles.filterButton,
                  activeFilter ===
                    filter.id &&
                    styles.filterActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter ===
                      filter.id &&
                      styles.filterTextActive,
                  ]}
                >
                  {t(`culture.filters.${filter.id === 'tradition' ? 'traditions' : filter.id}`)}
                </Text>
              </Pressable>
            )
          )}
        </ScrollView>

        <View style={styles.list}>
          {items.map((item) => {
            const icon =
              (
                item.icon in
                Feather.glyphMap
                  ? item.icon
                  : 'star'
              ) as FeatherIconName;

            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  Haptics.impactAsync(
                    Haptics
                      .ImpactFeedbackStyle
                      .Light
                  );

                  router.push(
                    `/discover/culture/${item.id}` as never
                  );
                }}
                style={({ pressed }) => [
                  styles.cultureCard,
                  pressed &&
                    styles.pressed,
                ]}
              >
                <Image
                  source={item.image}
                  contentFit="cover"
                  transition={180}
                  style={StyleSheet.absoluteFill}
                />

                <LinearGradient
                  colors={[
                    'rgba(0,0,0,0.18)',
                    'rgba(8,8,8,0.78)',
                    '#080808',
                  ]}
                  start={{
                    x: 0,
                    y: 0,
                  }}
                  end={{
                    x: 1,
                    y: 1,
                  }}
                  style={
                    StyleSheet.absoluteFill
                  }
                />

                <View
                  style={[
                    styles.cardGlow,
                    {
                      backgroundColor:
                        item.color,
                    },
                  ]}
                />

                <View style={styles.cardIcon}>
                  <Feather
                    name={icon}
                    size={23}
                    color="#FFFFFF"
                  />
                </View>

                <Text
                  style={
                    styles.cardCategory
                  }
                >
                  {cultureCategoryLabel(t, item.category).toUpperCase()}
                </Text>

                {item.region && (
                  <View style={styles.cardRegionRow}>
                    <Feather name="map-pin" size={11} color={THEME.goldLight} />
                    <Text style={styles.cardRegion}>{localizedText(item.region)}</Text>
                  </View>
                )}

                <Text style={styles.cardTitle}>
                  {cultureTitle(t, item)}
                </Text>

                <Text
                  style={
                    styles.cardDescription
                  }
                  numberOfLines={3}
                >
                  {cultureDescription(t, item)}
                </Text>

                <View style={styles.discoverRow}>
                  <View style={styles.discoverAction}>
                    <Text style={styles.discoverText}>{t('culture.discover')}</Text>
                    <Feather name="arrow-up-right" size={15} color={THEME.gold} />
                  </View>

                  <Text style={styles.photoCredit} numberOfLines={1}>
                    {t('culture.photoCredit', {
                      author: item.imageAttribution.author ?? t('culture.unknownAuthor'),
                      license: item.imageAttribution.license,
                    })}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        <CultureAdditions />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.background,
  },

  scrollContent: {
    paddingBottom: 135,
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
  },

  eyebrow: {
    color: THEME.gold,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 5,
  },

  subtitle: {
    color: 'rgba(255,255,255,0.44)',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
    maxWidth: 370,
  },

  foodGateway: {
    marginHorizontal: 18,
    borderRadius: 24,
    overflow: 'hidden',
    padding: 20,
    gap: 7,
    borderWidth: 1,
    borderColor: '#4A3D25',
  },
  foodTop: {flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:9,marginBottom:3},
  foodBadge: {color:'#F4F1EA',backgroundColor:'#343432',borderRadius:10,paddingHorizontal:8,paddingVertical:3,fontSize:9,fontWeight:'800',letterSpacing:1},
  foodEyebrow: {
    color: '#D8B45A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
  },

  foodTitle: {
    color: '#F4F1EA',
    fontSize: 24,
    fontWeight: '800',
  },

  foodDescription: {
    color: '#D1C8B6',
    fontSize: 14,
    lineHeight: 20,
  },
  foodButton: {
    minHeight: 46,
    padding: 12,
    marginTop: 5,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D8B45A',
  },
  foodButtonText: {color:'#111111',fontSize:14,fontWeight:'800',textAlign:'center'},

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 30,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },

  sectionCount: {
    color: 'rgba(255,255,255,0.32)',
    fontSize: 10,
  },

  filters: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 9,
  },

  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },

  filterActive: {
    backgroundColor: THEME.gold,
    borderColor: THEME.gold,
  },

  filterText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
    fontWeight: '600',
  },

  filterTextActive: {
    color: '#050505',
    fontWeight: '800',
  },

  list: {
    paddingHorizontal: 18,
    gap: 14,
  },

  cultureCard: {
    minHeight: 285,
    borderRadius: 27,
    overflow: 'hidden',
    padding: 19,
    justifyContent: 'flex-end',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },

  cardGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    right: -40,
    top: -50,
    opacity: 0.14,
  },

  cardIcon: {
    width: 46,
    height: 46,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.30)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    marginBottom: 18,
  },

  cardCategory: {
    color: THEME.goldLight,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.4,
  },

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 5,
  },

  cardRegionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },

  cardRegion: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 10,
    flex: 1,
  },

  cardDescription: {
    color: 'rgba(255,255,255,0.60)',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 7,
  },

  discoverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 15,
  },

  discoverAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  discoverText: {
    color: THEME.gold,
    fontSize: 11,
    fontWeight: '600',
  },

  photoCredit: {
    color: 'rgba(255,255,255,0.36)',
    fontSize: 8,
    flex: 1,
    textAlign: 'right',
  },

  pressed: {
    opacity: 0.78,
    transform: [
      {
        scale: 0.98,
      },
    ],
  },
});
