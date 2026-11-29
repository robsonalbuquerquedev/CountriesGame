import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GameMode, RootStackParamList } from '../../../types';
import { KIND_LABELS, MODE_LABELS } from '../../../utils/labels';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';

type Props = NativeStackScreenProps<RootStackParamList, 'ModeSelect'>;

type ModeOption = {
  mode: GameMode;
  preview: string;
  previewSize: number;
  description: string;
  tag: string;
};

const MODES: ModeOption[] = [
  {
    mode: 'classic',
    preview: '♥♥♥',
    previewSize: 20,
    description: 'Cada erro consome uma vida, e o jogo termina quando elas acabam.',
    tag: '3 vidas',
  },
  {
    mode: 'free',
    preview: '∞',
    previewSize: 38,
    description: 'Pratique a escrita sem pressão, pelo tempo que quiser.',
    tag: 'Vidas infinitas',
  },
];

export default function ModeSelectScreen({ navigation, route }: Props) {
  const { kind } = route.params;
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.heading}>Como você quer jogar?</Text>
          <View style={styles.kindPill}>
            <Text style={styles.kindText}>{KIND_LABELS[kind]}</Text>
          </View>
        </View>

        <View style={styles.list}>
          {MODES.map(({ mode, preview, previewSize, description, tag }) => (
            <Pressable
              key={mode}
              onPress={() => navigation.navigate('Difficulty', { mode, kind })}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`${MODE_LABELS[mode]}. ${tag}. ${description}`}
            >
              <View style={styles.preview}>
                <Text
                  style={[
                    styles.previewText,
                    mode === 'classic' && styles.previewHearts,
                    { fontSize: previewSize },
                  ]}
                >
                  {preview}
                </Text>
              </View>

              <View style={styles.body}>
                <Text style={styles.title}>{MODE_LABELS[mode]}</Text>
                <Text style={styles.description}>{description}</Text>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              </View>

              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.lg },
    pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },

    header: { gap: spacing.sm, alignItems: 'flex-start' },
    heading: { color: colors.text, fontSize: fontSize.xl, fontWeight: '900' },
    kindPill: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: 5,
    },
    kindText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '800' },

    list: { gap: spacing.md },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },

    preview: {
      width: 72,
      height: 72,
      borderRadius: radius.md,
      backgroundColor: colors.tile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewText: { color: colors.primary, fontWeight: '900', textAlign: 'center' },
    previewHearts: { color: colors.danger, letterSpacing: 1 },

    body: { flex: 1, gap: 4 },
    title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
    description: { color: colors.muted, fontSize: fontSize.sm, lineHeight: 19 },
    tag: {
      alignSelf: 'flex-start',
      backgroundColor: colors.tile,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      marginTop: 4,
    },
    tagText: { color: colors.muted, fontSize: 12, fontWeight: '700' },

    chevron: { color: colors.muted, fontSize: 28, fontWeight: '300' },
  });