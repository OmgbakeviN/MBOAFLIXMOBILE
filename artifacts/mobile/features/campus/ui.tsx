import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather, { type FeatherCompatName } from '@/components/FeatherCompat';

export const gold = '#EBC673',
  violet = '#D7AEFC',
  green = '#7ADDB1',
  white = '#FAF7F3',
  muted = '#C0B9CA';
export function Button({
  label,
  onPress,
  icon,
  quiet = false,
  busy = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  icon?: FeatherCompatName;
  quiet?: boolean;
  busy?: boolean;
  disabled?: boolean;
}) {
  const ink = quiet ? white : '#1B1406';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: busy || disabled, busy }}
      disabled={busy || disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, quiet && s.quiet, { opacity: disabled ? 0.45 : pressed ? 0.76 : 1 }]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={ink} />
      ) : icon ? (
        <Feather name={icon} size={17} color={ink} />
      ) : null}
      <Text style={[s.buttonText, { color: ink }]}>{label}</Text>
    </Pressable>
  );
}
export function Warning({ message }: { message: string }) {
  return (
    <View style={s.row}>
      <Feather name="alert-circle" color="#FFB3A6" size={18} />
      <Text accessibilityLiveRegion="polite" style={[s.body, { flex: 1, color: '#FFB3A6' }]}>
        {message}
      </Text>
    </View>
  );
}
export function localDate(value: string, fr: boolean) {
  return new Date(value).toLocaleString(fr ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
export function price(x: number) {
  return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
}
export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B0A0E' },
  content: { padding: 18, gap: 18, width: '100%', maxWidth: 620, alignSelf: 'center' },
  section: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  card: {
    gap: 12,
    backgroundColor: '#19171F',
    borderWidth: 1,
    borderColor: '#322F3B',
    borderRadius: 20,
    padding: 16,
  },
  heading: { fontSize: 28, fontWeight: '800', color: white, letterSpacing: -0.7 },
  title: { fontSize: 18, fontWeight: '700', lineHeight: 24, color: white },
  body: { fontSize: 14, lineHeight: 21, color: muted },
  small: { fontSize: 12, color: muted, lineHeight: 18 },
  label: { fontSize: 11, lineHeight: 16, letterSpacing: 1.25, color: violet, fontWeight: '800' },
  button: {
    backgroundColor: gold,
    borderRadius: 14,
    minHeight: 48,
    padding: 12,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quiet: { backgroundColor: '#25212F', borderWidth: 1, borderColor: '#44394F' },
  buttonText: { fontWeight: '700', fontSize: 15, textAlign: 'center', flexShrink: 1 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#201D27',
  },
});
