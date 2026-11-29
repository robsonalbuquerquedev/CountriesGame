import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { COUNTRIES } from '../../../data/countries';
import { Continent, Difficulty, RootStackParamList } from '../../../types';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { buildPool } from '../logic/gameLogic';
import { DIFFICULTY_LABELS, KIND_LABELS, MODE_LABELS } from '../../../utils/labels';

type Props = NativeStackScreenProps<RootStackParamList, 'Difficulty'>;

const OPTIONS: { key: Difficulty; icon: string; rule: string; example: string }[] = [
  { key: 'easy', icon: '🌱', rule: 'Até 6 letras', example: 'Japan, Brazil' },
  { key: 'medium', icon: '🌿', rule: '7 a 10 letras', example: 'Germany, Portugal' },
  { key: 'hard', icon: '🌳', rule: 'Mais de 10 letras', example: 'United States' },
  { key: 'all', icon: '🌍', rule: 'Todos os tamanhos', example: 'Qualquer país' },
];

// Continentes e quantidade de países, lidos direto dos dados (não dependem de texto fixo)
const CONTINENTS: Continent[] = Array.from(new Set(COUNTRIES.map((c) => c.continent)));
const CONTINENT_COUNT: Record<string, number> = {};
COUNTRIES.forEach((c) => {
  CONTINENT_COUNT[c.continent] = (CONTINENT_COUNT[c.continent] ?? 0) + 1;
});

export default function DifficultyScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const { mode, kind } = route.params;

  // Lista vazia = todos os continentes
  const [selected, setSelected] = useState<Continent[]>([]);

  const toggleContinent = (continent: Continent) => {
    setSelected((prev) => {
      const next = prev.includes(continent)
        ? prev.filter((c) => c !== continent)
        : [...prev, continent];
      // Se marcou todos, é o mesmo que não filtrar
      return next.length === CONTINENTS.length ? [] : next;
    });
  };

  // Quantos países existem em cada nível, considerando os continentes escolhidos
  const counts = useMemo(() => {
    const result = {} as Record<Difficulty, number>;
    OPTIONS.forEach(({ key }) => {
      result[key] = buildPool(key, selected, kind).length;
    });
    return result;
  }, [selected, kind]);

  const allSelected = selected.length === 0;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.heading}>Escolha o que treinar</Text>
          <View style={styles.modePill}>
            <Text style={styles.modeText}>
              {KIND_LABELS[kind]} · {MODE_LABELS[mode]}
            </Text>
          </View>
        </View>

        {/* Continentes (seleção múltipla) */}
        <View style={styles.block}>
          <View>
            <Text style={styles.section}>Continentes</Text>
            <Text style={styles.sectionHint}>
              Toque para escolher um ou mais. Sem escolha, jogam todos.
            </Text>
          </View>

          <View style={styles.chips}>
            <Pressable
              onPress={() => setSelected([])}
              style={[styles.chip, allSelected && styles.chipOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: allSelected }}
            >
              <Text style={[styles.chipText, allSelected && styles.chipTextOn]}>
                Todos · {COUNTRIES.length}
              </Text>
            </Pressable>

            {CONTINENTS.map((continent) => {
              const on = selected.includes(continent);
              return (
                <Pressable
                  key={continent}
                  onPress={() => toggleContinent(continent)}
                  style={[styles.chip, on && styles.chipOn]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>
                    {continent} · {CONTINENT_COUNT[continent]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {selected.length === 1 && (
            <Text style={styles.tip}>
              💡 Com um só continente, a Dica 1 mostra a capital em vez do continente.
            </Text>
          )}
        </View>

        {/* Dificuldade */}
        <View style={styles.block}>
          <Text style={styles.section}>Dificuldade</Text>

          <View style={styles.grid}>
            {OPTIONS.map(({ key, icon, rule, example }) => {
              const count = counts[key];
              const empty = count === 0;

              return (
                <Pressable
                  key={key}
                  disabled={empty}
                  onPress={() =>
                    navigation.navigate('Game', {
                      mode,
                      difficulty: key,
                      continents: allSelected ? undefined : selected,
                      kind,
                    })
                  }
                  style={({ pressed }) => [
                    styles.card,
                    empty && styles.cardDisabled,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: empty }}
                  accessibilityLabel={`${DIFFICULTY_LABELS[key]}. ${rule}. ${
                    empty ? 'Nenhum país com essa combinação' : `${count} países`
                  }`}
                >
                  <Text style={styles.cardIcon}>{icon}</Text>
                  <Text style={styles.cardTitle}>{DIFFICULTY_LABELS[key]}</Text>
                  <Text style={styles.cardRule}>{rule}</Text>
                  <Text style={styles.cardExample} numberOfLines={1}>
                    {empty ? 'Sem países nesta combinação' : example}
                  </Text>

                  {!empty && (
                    <View style={styles.count}>
                      <Text style={styles.countText}>
                        {count} {count === 1 ? 'país' : 'países'}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.lg },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },

    header: { gap: spacing.sm, alignItems: 'flex-start' },
    heading: { color: colors.text, fontSize: fontSize.xl, fontWeight: '900' },
    modePill: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: 5,
    },
    modeText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '800' },

    block: { gap: spacing.md },
    section: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
    sectionHint: { color: colors.muted, fontSize: fontSize.sm, marginTop: 2 },

    // Continentes
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    chip: {
      paddingHorizontal: spacing.md,
      paddingVertical: 8,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { color: colors.text, fontSize: fontSize.sm, fontWeight: '700' },
    chipTextOn: { color: colors.primaryText, fontWeight: '900' },
    tip: { color: colors.muted, fontSize: fontSize.sm, lineHeight: 19 },

    // Dificuldade (grade 2×2)
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    card: {
      flexGrow: 1,
      flexBasis: '45%',
      gap: 2,
      padding: spacing.md,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardDisabled: { opacity: 0.4 },
    cardIcon: { fontSize: 28, marginBottom: spacing.xs },
    cardTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '900' },
    cardRule: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600' },
    cardExample: { color: colors.muted, fontSize: 12 },
    count: {
      alignSelf: 'flex-start',
      backgroundColor: colors.tile,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      marginTop: spacing.sm,
    },
    countText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  });