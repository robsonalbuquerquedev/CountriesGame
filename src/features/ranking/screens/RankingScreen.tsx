import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { useStatsStore } from '../../../store/statsStore';
import { accuracy } from '../../game/logic/gameLogic';
import MatchRow from '../../game/components/MatchRow';

const MAX_ITEMS = 50;

export default function RankingScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const matches = useStatsStore((s) => s.matches);

  // Maior pontuação primeiro. Empate: maior % de acerto, depois a partida mais recente.
  const ranked = useMemo(
    () =>
      [...matches]
        .sort(
          (a, b) =>
            b.score - a.score ||
            accuracy(b) - accuracy(a) ||
            (a.date < b.date ? 1 : -1)
        )
        .slice(0, MAX_ITEMS),
    [matches]
  );

  const best = ranked.length > 0 ? ranked[0].score : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={ranked}
        keyExtractor={(m) => m.id}
        renderItem={({ item, index }) => <MatchRow match={item} rank={index + 1} />}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListHeaderComponent={
          ranked.length > 0 ? (
            <View style={styles.hero}>
              <Text style={styles.heroIcon}>🏆</Text>
              <View style={styles.heroBody}>
                <Text style={styles.heroLabel}>Seu recorde</Text>
                <Text style={styles.heroScore}>{best} pts</Text>
              </View>
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>
                  {ranked.length === 1 ? '1 partida' : `Top ${ranked.length}`}
                </Text>
              </View>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyBadge}>
              <Text style={styles.emptyEmoji}>🏆</Text>
            </View>
            <Text style={styles.emptyTitle}>Ranking vazio</Text>
            <Text style={styles.emptyText}>
              Nenhuma partida ainda. Jogue para entrar no ranking!
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, flexGrow: 1 },

    hero: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    heroIcon: { fontSize: 36 },
    heroBody: { flex: 1 },
    heroLabel: { color: colors.muted, fontSize: fontSize.sm, fontWeight: '600' },
    heroScore: { color: colors.warning, fontSize: fontSize.xl, fontWeight: '900' },
    heroPill: {
      backgroundColor: colors.tile,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
    },
    heroPillText: { color: colors.muted, fontSize: 12, fontWeight: '800' },

    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingTop: 80,
    },
    emptyBadge: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.sm,
    },
    emptyEmoji: { fontSize: 48 },
    emptyTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
    emptyText: {
      color: colors.muted,
      fontSize: fontSize.md,
      textAlign: 'center',
      paddingHorizontal: spacing.lg,
    },
  });