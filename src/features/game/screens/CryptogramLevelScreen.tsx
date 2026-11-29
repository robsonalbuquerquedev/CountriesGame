// src/features/game/screens/CryptogramLevelScreen.tsx
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CryptogramLevel, RootStackParamList } from '../../../types';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { LEVEL_CONFIG } from '../logic/cryptogramLogic';

type Props = NativeStackScreenProps<RootStackParamList, 'CryptogramLevel'>;

const OPTIONS: { level: CryptogramLevel; icon: string; title: string; rule: string }[] = [
  {
    level: 'easy',
    icon: '🌱',
    title: 'Fácil',
    rule: 'Nomes curtos, com a dica em português e o continente',
  },
  {
    level: 'medium',
    icon: '🌿',
    title: 'Médio',
    rule: 'Nomes médios, com a dica em português',
  },
  {
    level: 'hard',
    icon: '🌳',
    title: 'Difícil',
    rule: 'Nomes longos, com a dica da capital e o continente',
  },
];

const STEPS = [
  'Cada símbolo esconde uma letra, e o mesmo símbolo é sempre a mesma letra.',
  'Toque em uma casinha e escolha a letra no teclado. Todas as casinhas com o mesmo símbolo são preenchidas juntas.',
  'Cada país tem uma dica. Letras descobertas em uma palavra ajudam nas outras.',
  'Se uma letra só aparece uma vez, use a dica para descobri-la.',
];

// Exemplo ilustrativo: BRAZIL com um símbolo para cada letra
const EXAMPLE_SYMBOLS = ['★', '♠', '●', '▲', '■', '◆'];
const EXAMPLE_LETTERS = ['B', 'R', 'A', 'Z', 'I', 'L'];

export default function CryptogramLevelScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.heading}>Criptograma</Text>
          <Text style={styles.subheading}>Descubra os países trocando símbolos por letras.</Text>
        </View>

        {/* Exemplo + como jogar */}
        <View style={styles.card}>
          <View style={styles.example} accessibilityLabel="Exemplo: símbolos que formam a palavra Brazil">
            {EXAMPLE_SYMBOLS.map((symbol, i) => (
              <View key={symbol} style={styles.cell}>
                <Text style={styles.cellSymbol}>{symbol}</Text>
                <Text style={styles.cellLetter}>{EXAMPLE_LETTERS[i]}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.cardTitle}>Como jogar</Text>
          {STEPS.map((step, index) => (
            <View key={step} style={styles.step}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Dificuldade */}
        <Text style={styles.section}>Escolha a dificuldade</Text>
        <View style={styles.list}>
          {OPTIONS.map(({ level, icon, title, rule }) => (
            <Pressable
              key={level}
              onPress={() => navigation.navigate('Cryptogram', { level })}
              style={({ pressed }) => [styles.level, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`${title}. ${LEVEL_CONFIG[level].words} países. ${rule}`}
            >
              <View style={styles.levelIcon}>
                <Text style={styles.levelIconText}>{icon}</Text>
              </View>

              <View style={styles.levelBody}>
                <Text style={styles.levelTitle}>{title}</Text>
                <Text style={styles.levelRule}>{rule}</Text>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{LEVEL_CONFIG[level].words} países</Text>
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

    header: { gap: spacing.xs },
    heading: { color: colors.text, fontSize: fontSize.xl, fontWeight: '900' },
    subheading: { color: colors.muted, fontSize: fontSize.md },

    // Como jogar
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.md,
    },
    example: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
    cell: {
      width: 40,
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.tile,
      borderRadius: radius.sm,
      paddingVertical: spacing.sm,
    },
    cellSymbol: { color: colors.primary, fontSize: 18, fontWeight: '900' },
    cellLetter: { color: colors.text, fontSize: fontSize.md, fontWeight: '900' },

    cardTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
    step: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
    stepBadge: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    stepNumber: { color: colors.primaryText, fontSize: fontSize.sm, fontWeight: '900' },
    stepText: { flex: 1, color: colors.muted, fontSize: fontSize.md, lineHeight: 22 },

    // Dificuldade
    section: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
    list: { gap: spacing.md },
    level: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    levelIcon: {
      width: 56,
      height: 56,
      borderRadius: radius.md,
      backgroundColor: colors.tile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    levelIconText: { fontSize: 28 },
    levelBody: { flex: 1, gap: 2 },
    levelTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '900' },
    levelRule: { color: colors.muted, fontSize: fontSize.sm, lineHeight: 19 },
    tag: {
      alignSelf: 'flex-start',
      backgroundColor: colors.tile,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      marginTop: 4,
    },
    tagText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
    chevron: { color: colors.muted, fontSize: 28, fontWeight: '300' },
  });