import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { MatchRecord } from '../../../types';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { matchLabel } from '../../../utils/labels';
import { formatDate } from '../../../utils/format';
import { accuracy } from '../logic/gameLogic';

interface Props {
  match: MatchRecord;
  rank?: number; // quando informado, mostra a posição (usado no Ranking)
}

const MEDALS = ['🥇', '🥈', '🥉'];
const KIND_ICONS = { anagram: '🔤', flags: '🏳️', cryptogram: '🧩' } as const;

export default function MatchRow({ match, rank }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const pct = accuracy(match);
  const pctColor = pct >= 80 ? colors.success : pct >= 50 ? colors.warning : colors.danger;

  // Partidas antigas (sem filtro salvo) não mostram a linha: contam como "todos"
  const continentsLabel =
    match.continents && match.continents.length > 0 ? match.continents.join(', ') : null;

  const kind = match.kind ?? 'anagram';
  const isFirst = rank === 1;

  return (
    <View style={[styles.row, isFirst && styles.rowFirst]}>
      {/* Posição (ranking) ou tipo de jogo (histórico) */}
      <View style={styles.badge}>
        {rank !== undefined ? (
          <Text style={rank <= 3 ? styles.medal : styles.rank}>
            {rank <= 3 ? MEDALS[rank - 1] : `${rank}º`}
          </Text>
        ) : (
          <Text style={styles.medal}>{KIND_ICONS[kind]}</Text>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.score}>{match.score} pts</Text>
        <Text style={styles.detail} numberOfLines={1}>
          {matchLabel(match)}
        </Text>
        {continentsLabel && (
          <Text style={styles.continents} numberOfLines={2}>
            {continentsLabel}
          </Text>
        )}
        <Text style={styles.date}>{formatDate(match.date)}</Text>
      </View>

      <View style={styles.result}>
        <Text style={[styles.pct, { color: pctColor }]}>{pct}%</Text>
        <Text style={styles.hits}>
          {match.correct}/{match.total}
        </Text>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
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
    rowFirst: { borderColor: colors.warning, borderWidth: 1.5 },

    badge: {
      width: 44,
      height: 44,
      borderRadius: radius.md,
      backgroundColor: colors.tile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    medal: { fontSize: 24 },
    rank: { color: colors.text, fontSize: fontSize.md, fontWeight: '900' },

    info: { flex: 1, gap: 1 },
    score: { color: colors.text, fontSize: fontSize.lg, fontWeight: '900' },
    detail: { color: colors.muted, fontSize: fontSize.sm },
    continents: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '600' },
    date: { color: colors.muted, fontSize: 12, opacity: 0.8 },

    result: { alignItems: 'flex-end' },
    pct: { fontSize: fontSize.lg, fontWeight: '900' },
    hits: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  });