// src/features/game/screens/HomeScreen.tsx
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../types';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { useThemeStore } from '../../../store/themeStore';
import { useStatsStore } from '../../../store/statsStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type Shortcut = {
  icon: string;
  label: string;
  route: 'Countries' | 'Ranking' | 'History' | 'Stats';
};

const SHORTCUTS: Shortcut[] = [
  { icon: '🗺️', label: 'Países', route: 'Countries' },
  { icon: '🏆', label: 'Ranking', route: 'Ranking' },
  { icon: '📜', label: 'Histórico', route: 'History' },
  { icon: '📊', label: 'Estatísticas', route: 'Stats' },
];

export default function HomeScreen({ navigation }: Props) {
  const { colors, scheme } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { height } = useWindowDimensions();

  // Em telas baixas o cabeçalho encolhe para não apertar o resto
  const compact = height < 700;

  const setMode = useThemeStore((s) => s.setMode);
  const isDark = scheme === 'dark';

  const matches = useStatsStore((s) => s.matches);
  const bestScore = useMemo(
    () => matches.reduce((max, m) => Math.max(max, m.score), 0),
    [matches]
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Barra superior: Sobre à esquerda, tema à direita */}
        <View style={styles.topRow}>
          <Pressable
            onPress={() => navigation.navigate('About')}
            style={styles.aboutPill}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Sobre o app e o English Study Hub"
          >
            <Text style={styles.aboutIcon}>ⓘ</Text>
            <Text style={styles.aboutText}>Sobre</Text>
          </Pressable>

          <Pressable
            onPress={() => setMode(isDark ? 'light' : 'dark')}
            style={styles.themeToggle}
            hitSlop={8}
            accessibilityRole="switch"
            accessibilityLabel="Tema escuro"
            accessibilityState={{ checked: isDark }}
          >
            <Text style={[styles.themeIcon, !isDark && styles.themeIconOn]}>☀️</Text>
            <Text style={[styles.themeIcon, isDark && styles.themeIconOn]}>🌙</Text>
          </Pressable>
        </View>

        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={[styles.badge, compact && styles.badgeSmall]}>
            <Text style={[styles.badgeEmoji, compact && styles.badgeEmojiSmall]}>🌍</Text>
          </View>
          <Text style={[styles.title, compact && styles.titleSmall]}>Countries Game</Text>
          <Text style={styles.subtitle}>Memorize os países em inglês</Text>
          {bestScore > 0 && (
            <View style={styles.bestPill}>
              <Text style={styles.bestText}>🏆 Recorde: {bestScore} pts</Text>
            </View>
          )}
        </View>

        {/* Ação principal */}
        <Pressable
          onPress={() => navigation.navigate('GameSelect')}
          style={({ pressed }) => [styles.playCard, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Jogar. Anagramas, bandeiras ou criptograma"
        >
          <View style={styles.playBody}>
            <Text style={styles.playKicker}>JOGAR</Text>
            <Text style={styles.playTitle}>Escolha seu jogo</Text>
            <Text style={styles.playGames}>🔤 Anagramas · 🏳️ Bandeiras · 🧩 Criptograma</Text>
          </View>
          <Text style={styles.playArrow}>→</Text>
        </Pressable>

        {/* Atalhos */}
        <View style={styles.grid}>
          {SHORTCUTS.map(({ icon, label, route }) => (
            <Pressable
              key={route}
              onPress={() => navigation.navigate(route)}
              style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={label}
            >
              <View style={styles.tileIconBox}>
                <Text style={styles.tileIcon}>{icon}</Text>
              </View>
              <Text style={styles.tileLabel}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Convite discreto para o site (a tela Sobre tem o link) */}
        <Pressable
          onPress={() => navigation.navigate('About')}
          style={({ pressed }) => [styles.siteHint, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Estude mais no English Study Hub"
        >
          <Text style={styles.siteHintText}>Estude mais no English Study Hub</Text>
          <Text style={styles.siteHintArrow}>›</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    // flexGrow + justifyContent: centraliza em telas altas e rola em telas baixas
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: spacing.lg,
      gap: spacing.lg,
    },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },

    // Barra superior
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    aboutPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      height: 36,
    },
    aboutIcon: { color: colors.muted, fontSize: fontSize.md, fontWeight: '700' },
    aboutText: { color: colors.muted, fontSize: fontSize.sm, fontWeight: '700' },

    themeToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 3,
      gap: 2,
    },
    themeIcon: {
      fontSize: 16,
      width: 32,
      height: 28,
      textAlign: 'center',
      textAlignVertical: 'center',
      lineHeight: 28,
      borderRadius: radius.lg,
      opacity: 0.45,
      overflow: 'hidden',
    },
    themeIconOn: { opacity: 1, backgroundColor: colors.tile },

    // Cabeçalho
    header: { alignItems: 'center', gap: spacing.xs },
    badge: {
      width: 104,
      height: 104,
      borderRadius: 52,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.sm,
    },
    badgeSmall: { width: 72, height: 72, borderRadius: 36, marginBottom: spacing.xs },
    badgeEmoji: { fontSize: 56 },
    badgeEmojiSmall: { fontSize: 38 },
    title: { color: colors.text, fontSize: 32, fontWeight: '900', textAlign: 'center' },
    titleSmall: { fontSize: 26 },
    subtitle: { color: colors.muted, fontSize: fontSize.md, textAlign: 'center' },
    bestPill: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: 5,
      marginTop: spacing.sm,
    },
    bestText: { color: colors.warning, fontSize: fontSize.sm, fontWeight: '800' },

    // Cartão principal
    playCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primary,
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: spacing.md,
    },
    playBody: { flex: 1, gap: 4 },
    playKicker: {
      color: colors.primaryText,
      opacity: 0.7,
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 1.2,
    },
    playTitle: { color: colors.primaryText, fontSize: fontSize.xl, fontWeight: '900' },
    playGames: { color: colors.primaryText, opacity: 0.85, fontSize: fontSize.sm, lineHeight: 20 },
    playArrow: { color: colors.primaryText, fontSize: 28, fontWeight: '900' },

    // Atalhos
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    tile: {
      flexGrow: 1,
      flexBasis: '45%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    tileIconBox: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      backgroundColor: colors.tile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tileIcon: { fontSize: 20 },
    tileLabel: { flexShrink: 1, color: colors.text, fontSize: fontSize.md, fontWeight: '700' },

    // Convite para o site
    siteHint: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.sm,
    },
    siteHintText: { color: colors.muted, fontSize: fontSize.sm, fontWeight: '600' },
    siteHintArrow: { color: colors.muted, fontSize: fontSize.lg },
  });