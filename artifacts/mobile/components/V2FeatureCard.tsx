import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Feather, { FeatherCompatName } from '@/components/FeatherCompat';

interface Props {
  icon: FeatherCompatName;
  eyebrow: string;
  title: string;
  description: string;
  action: string;
  onPress: () => void;
  purple?: boolean;
}

export function V2FeatureCard({ icon, eyebrow, title, description, action, onPress, purple = false }: Props) {
  const accent = purple ? '#E9A8F2' : '#D8B45A';
  return (
    <View style={[styles.card, { borderColor: purple ? '#58206A' : '#4A3D1C' }]}>
      <LinearGradient
        colors={purple ? ['#2C0F33', '#120815'] : ['#2A2210', '#12100A']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.top}>
        <Text style={[styles.eyebrow, { color: accent }]}>{eyebrow}</Text>
        <View style={[styles.icon, { borderColor: purple ? '#58206A' : '#4A3D1C' }]}>
          <Feather name={icon} size={23} color={accent} />
        </View>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <Pressable accessibilityRole="button" onPress={onPress}
        style={({ pressed }) => [styles.button, { backgroundColor: purple ? '#7A1A88' : '#D8B45A' }, pressed && { opacity: 0.75 }]}>
        <Text style={[styles.buttonText, { color: purple ? '#FFFFFF' : '#111111' }]}>{action}</Text>
        <Feather name="arrow-right" size={17} color={purple ? '#FFFFFF' : '#111111'} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 24, overflow: 'hidden', padding: 18 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  eyebrow: { flex: 1, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  icon: { width: 44, height: 44, borderWidth: 1, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF08' },
  title: { color: '#F4F1EA', fontSize: 24, fontWeight: '800', marginTop: 7 },
  description: { color: '#CFC8B8', fontSize: 14, lineHeight: 21, marginTop: 7 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 16, padding: 13, minHeight: 48, marginTop: 15 },
  buttonText: { flexShrink: 1, fontSize: 14, fontWeight: '700', textAlign: 'center' },
});
