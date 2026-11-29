import React, { useMemo } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CryptogramLevel, RootStackParamList } from '../../../types';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { LINKS } from '../../../constants/links';
import { accuracy } from '../logic/gameLogic';
import { formatDuration } from '../logic/cryptogramLogic';
import { DIFFICULTY_LABELS, KIND_LABELS, MODE_LABELS, matchLabel } from '../../../utils/labels';
import { useReviewPrompt } from '../../../utils/useReviewPrompt';

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

function feedbackMessage(pct: number) {
  if (pct >= 80) return { icon: '🏆', text: 'Excelente!' };
  if (pct >= 50) return { icon: '👏', text: 'Bom trabalho!' };
  return { icon: '💪', text: 'Continue praticando!' };
}

async function openSite() {
  try {
    await Linking.openURL(LINKS.siteFromResult);
  } catch {
    Alert.alert('Não foi possível abrir o link', 'Verifique se há um navegador instalado.');
  }
}

export default function ResultScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const { match } = route.params;
  useReviewPrompt(match);
  const pct = accuracy(match);
  const kind = match.kind ?? 'anagram';
  const isCryptogram = kind === 'cryptogram';
  const message = feedbackMessage(pct);

  // Partidas antigas (sem filtro salvo) contam como "todos os continentes"
  const continentsLabel =
    match.continents && match.continents.length > 0 ? match.continents.join(', ') : null;

  const continentRows = Object.entries(match.byContinent).sort(
    ([, a], [, b]) => b.total - a.total
  );

  // Convite ao site só depois de uma partida boa (ou ao completar um criptograma)
  const showSiteInvite = isCryptogram || pct >= 70;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Destaque */}
        <View style={styles.hero}>
          <Text style={styles.heroIcon}>{message.icon}</Text>
          <Text style={styles.heading}>{message.text}</Text>
          <Text style={styles.subheading}>Fim da partida</Text>
        </View>

        <View style={styles.scoreCard}>
          <Text style={styles.score}>{match.score}</Text>
          <Text style={styles.scoreLabel}>pontos</Text>

          <View style={styles.stats}>
            {isCryptogram ? (
              <>
                <Stat icon="🧩" value={String(match.total)} label="palavras" colors={colors} />
                {match.durationSec !== undefined && (
                  <Stat
                    icon="⏱️"
                    value={formatDuration(match.durationSec)}
                    label="tempo"
                    colors={colors}
                  />
                )}
              </>
            ) : (
              <>
                <Stat
                  icon="✅"
                  value={`${match.correct}/${match.total}`}
                  label="acertos"
                  colors={colors}
                />
                <Stat icon="🎯" value={`${pct}%`} label="aproveitamento" colors={colors} />
              </>
            )}
          </View>
        </View>

        {/* Detalhes da partida */}
        <View style={styles.card}>
          <Row label="Jogo" value={KIND_LABELS[kind]} />
          {!isCryptogram && <Row label="Modo" value={MODE_LABELS[match.mode]} />}
          <Row label="Dificuldade" value={DIFFICULTY_LABELS[match.difficulty]} />
          {continentsLabel && <Row label="Continentes" value={continentsLabel} />}
        </View>

        {/* Desempenho por continente */}
        {continentRows.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Desempenho por continente</Text>
            {continentRows.map(([continent, s]) => {
              const ratio = s.total > 0 ? s.correct / s.total : 0;
              return (
                <View key={continent} style={styles.barRow}>
                  <View style={styles.barHeader}>
                    <Text style={styles.rowLabel}>{continent}</Text>
                    <Text style={styles.rowValue}>
                      {s.correct}/{s.total}
                    </Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.round(ratio * 100)}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Ações */}
        <View style={styles.actions}>
          <Pressable
            onPress={() =>
              isCryptogram
                ? navigation.replace('Cryptogram', { level: match.difficulty as CryptogramLevel })
                : navigation.replace('Game', {
                    mode: match.mode,
                    difficulty: match.difficulty,
                    continents: match.continents,
                    kind,
                  })
            }
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.primaryTitle}>Jogar novamente</Text>
            <Text style={styles.primarySubtitle} numberOfLines={2}>
              {`${matchLabel(match)}${continentsLabel ? ` · ${continentsLabel}` : ''}`}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.popToTop()}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryText}>Menu inicial</Text>
          </Pressable>
        </View>

        {/* Convite discreto para o site */}
        {showSiteInvite && (
          <Pressable
            onPress={openSite}
            style={({ pressed }) => [styles.invite, pressed && styles.pressed]}
            accessibilityRole="link"
            accessibilityLabel="Continue estudando no English Study Hub"
          >
            <Text style={styles.inviteIcon}>📚</Text>
            <View style={styles.inviteBody}>
              <Text style={styles.inviteTitle}>Gostou? Continue estudando</Text>
              <Text style={styles.inviteText}>
                Módulos e glossários grátis no English Study Hub.
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function Stat({
  icon,
  value,
  label,
  colors,
}: {
  icon: string;
  value: string;
  label: string;
  colors: Palette;
}) {
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.stat}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md },
    pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },

    hero: { alignItems: 'center', gap: 2, paddingTop: spacing.sm },
    heroIcon: { fontSize: 56 },
    heading: { color: colors.text, fontSize: fontSize.xl, fontWeight: '900', textAlign: 'center' },
    subheading: { color: colors.muted, fontSize: fontSize.md },

    scoreCard: {
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    score: { color: colors.warning, fontSize: 64, fontWeight: '900', lineHeight: 72 },
    scoreLabel: { color: colors.muted, fontSize: fontSize.md, fontWeight: '600' },
    stats: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.md,
      marginTop: spacing.md,
      alignSelf: 'stretch',
    },
    stat: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
      backgroundColor: colors.tile,
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
    },
    statIcon: { fontSize: 18 },
    statValue: { color: colors.text, fontSize: fontSize.lg, fontWeight: '900' },
    statLabel: { color: colors.muted, fontSize: 12, fontWeight: '600' },

    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.sm,
    },
    cardTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
    row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
    rowLabel: { color: colors.muted, fontSize: fontSize.md },
    rowValue: {
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: '700',
      flexShrink: 1,
      textAlign: 'right',
    },

    barRow: { gap: 6 },
    barHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    track: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.tile,
      overflow: 'hidden',
    },
    fill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },

    actions: { gap: spacing.sm, marginTop: spacing.sm },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.lg,
      paddingVertical: 14,
      paddingHorizontal: spacing.md,
      alignItems: 'center',
      gap: 2,
    },
    primaryTitle: { color: colors.primaryText, fontSize: fontSize.lg, fontWeight: '900' },
    primarySubtitle: {
      color: colors.primaryText,
      opacity: 0.8,
      fontSize: fontSize.sm,
      textAlign: 'center',
    },
    secondaryButton: {
      borderRadius: radius.lg,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.card,
      paddingVertical: 14,
      alignItems: 'center',
    },
    secondaryText: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },

    invite: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    inviteIcon: { fontSize: 26 },
    inviteBody: { flex: 1, gap: 2 },
    inviteTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },
    inviteText: { color: colors.muted, fontSize: fontSize.sm, lineHeight: 18 },
    chevron: { color: colors.muted, fontSize: 24, fontWeight: '300' },
  });