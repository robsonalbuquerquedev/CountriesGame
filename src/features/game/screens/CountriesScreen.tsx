// src/features/game/screens/CountriesScreen.tsx
import React, { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COUNTRIES } from '../../../data/countries';
import { flagEmoji } from '../../../data/flags';
import { Continent, Country } from '../../../types';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';

type Section = { title: Continent; data: Country[] };

// Continentes lidos dos próprios dados
const CONTINENTS: Continent[] = Array.from(new Set(COUNTRIES.map((c) => c.continent)));
const CONTINENT_COUNT: Record<string, number> = {};
COUNTRIES.forEach((c) => {
  CONTINENT_COUNT[c.continent] = (CONTINENT_COUNT[c.continent] ?? 0) + 1;
});

// Para a busca ignorar maiúsculas e acentos
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

export default function CountriesScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  // Lista vazia = todos os continentes
  const [selected, setSelected] = useState<Continent[]>([]);
  const [query, setQuery] = useState('');

  const toggleContinent = (continent: Continent) => {
    setSelected((prev) => {
      const next = prev.includes(continent)
        ? prev.filter((c) => c !== continent)
        : [...prev, continent];
      return next.length === CONTINENTS.length ? [] : next;
    });
  };

  const sections: Section[] = useMemo(() => {
    const q = norm(query);
    return CONTINENTS.filter((cont) => selected.length === 0 || selected.includes(cont))
      .map((cont) => ({
        title: cont,
        data: COUNTRIES.filter((c) => c.continent === cont)
          .filter((c) => !q || [c.name, c.namePt, c.capital].some((t) => norm(t).includes(q)))
          .sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .filter((s) => s.data.length > 0);
  }, [selected, query]);

  const total = sections.reduce((sum, s) => sum + s.data.length, 0);
  const allSelected = selected.length === 0;

  const header = (
    <View style={styles.header}>
      {/* Busca */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar país ou capital"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          autoCapitalize="none"
          style={styles.search}
        />
        {query.length > 0 && (
          <Pressable
            onPress={() => setQuery('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Limpar busca"
          >
            <Text style={styles.clear}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* Continentes */}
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

      <Text style={styles.total}>
        {total} {total === 1 ? 'país' : 'países'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <SectionList<Country, Section>
        sections={sections}
        keyExtractor={(country) => country.name}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCount}>
              <Text style={styles.sectionCountText}>{section.data.length}</Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.flagBox}>
              <Text style={styles.flag}>{flagEmoji(item) ?? '🏳️'}</Text>
            </View>
            <View style={styles.rowMain}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.pt}>{item.namePt}</Text>
            </View>
            <View style={styles.rowSide}>
              <Text style={styles.capitalLabel}>Capital</Text>
              <Text style={styles.capital}>{item.capital}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🔎</Text>
            <Text style={styles.empty}>Nenhum país encontrado para essa busca.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, paddingTop: spacing.md },

    header: { gap: spacing.md, marginBottom: spacing.sm },

    // Busca
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
    },
    searchIcon: { fontSize: 16 },
    search: {
      flex: 1,
      color: colors.text,
      paddingVertical: 12,
      fontSize: fontSize.md,
    },
    clear: { color: colors.muted, fontSize: fontSize.md, fontWeight: '800' },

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
    total: { color: colors.muted, fontSize: fontSize.sm, fontWeight: '600' },

    // Seções
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.background,
      paddingVertical: spacing.sm,
      marginTop: spacing.sm,
    },
    sectionTitle: { color: colors.primary, fontSize: fontSize.lg, fontWeight: '900' },
    sectionCount: {
      backgroundColor: colors.tile,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.sm,
      paddingVertical: 1,
    },
    sectionCountText: { color: colors.muted, fontSize: 12, fontWeight: '800' },

    // Linhas
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.md,
    },
    flagBox: {
      width: 44,
      height: 44,
      borderRadius: radius.md,
      backgroundColor: colors.tile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    flag: { fontSize: 26 },
    rowMain: { flex: 1, gap: 2 },
    name: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },
    pt: { color: colors.muted, fontSize: fontSize.sm },
    rowSide: { alignItems: 'flex-end', flexShrink: 1, maxWidth: '38%' },
    capitalLabel: { color: colors.muted, fontSize: 11 },
    capital: { color: colors.text, fontSize: fontSize.sm, fontWeight: '700', textAlign: 'right' },

    emptyBox: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xl },
    emptyIcon: { fontSize: 40 },
    empty: { color: colors.muted, fontSize: fontSize.md, textAlign: 'center' },
  });