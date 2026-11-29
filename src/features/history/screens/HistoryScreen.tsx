import React, { useMemo } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { useStatsStore } from '../../../store/statsStore';
import MatchRow from '../../game/components/MatchRow';

export default function HistoryScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const matches = useStatsStore((s) => s.matches); // já ordenado: mais recente primeiro
  const clearAll = useStatsStore((s) => s.clearAll);

  const confirmClear = () => {
    Alert.alert(
      'Apagar todos os dados?',
      'O histórico, o ranking e as estatísticas serão apagados. Essa ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Apagar', style: 'destructive', onPress: clearAll },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={matches}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <MatchRow match={item} />}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListHeaderComponent={
          matches.length > 0 ? (
            <View style={styles.headerRow}>
              <Text style={styles.header}>Suas partidas</Text>
              <View style={styles.countPill}>
                <Text style={styles.countText}>
                  {matches.length} {matches.length === 1 ? 'partida' : 'partidas'}
                </Text>
              </View>
            </View>
          ) : undefined
        }
        ListFooterComponent={
          matches.length > 0 ? (
            <Pressable
              onPress={confirmClear}
              style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Apagar todos os dados"
            >
              <Text style={styles.clearText}>Apagar todos os dados</Text>
            </Pressable>
          ) : undefined
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyBadge}>
              <Text style={styles.emptyEmoji}>📜</Text>
            </View>
            <Text style={styles.emptyTitle}>Nada por aqui ainda</Text>
            <Text style={styles.emptyText}>
              Seu histórico aparece aqui depois da primeira partida.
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
    pressed: { opacity: 0.8 },

    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    header: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
    countPill: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
    },
    countText: { color: colors.muted, fontSize: 12, fontWeight: '800' },

    clearButton: {
      marginTop: spacing.lg,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.danger,
      paddingVertical: 12,
      alignItems: 'center',
    },
    clearText: { color: colors.danger, fontSize: fontSize.md, fontWeight: '700' },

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