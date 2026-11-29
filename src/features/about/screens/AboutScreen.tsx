// src/features/about/screens/AboutScreen.tsx
import React, { useMemo } from 'react';
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { LINKS, SHARE_MESSAGE, PARTNERS_PAGE_ENABLED } from '../../../constants/links';

async function openUrl(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Não foi possível abrir o link', 'Verifique se há um navegador instalado.');
  }
}

async function shareApp() {
  try {
    await Share.share({ message: SHARE_MESSAGE });
  } catch {
    // o jogador fechou a janela de compartilhamento; nada a fazer
  }
}

const FACTS = ['Gratuito', 'Sem anúncios', 'Funciona offline'];

type RowItem = { icon: string; title: string; subtitle?: string; onPress: () => void };

export default function AboutScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const rows: RowItem[] = [
    {
      icon: '💬',
      title: 'Compartilhar com amigos',
      subtitle: 'Convide quem também estuda inglês',
      onPress: shareApp,
    },
    {
      icon: '⭐',
      title: 'Avaliar na Play Store',
      subtitle: 'Ajuda o app a chegar a mais pessoas',
      onPress: () => openUrl(LINKS.playStoreReviews),
    },
    ...(PARTNERS_PAGE_ENABLED
      ? [
          {
            icon: '👩‍🏫',
            title: 'Professoras parceiras',
            subtitle: 'englishstudyhub.com.br/professoras',
            onPress: () => openUrl(LINKS.partners),
          },
        ]
      : []),
    {
      icon: '🔒',
      title: 'Política de privacidade',
      onPress: () => openUrl(LINKS.privacy),
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.badge}>
            <Text style={styles.badgeEmoji}>🌍</Text>
          </View>
          <Text style={styles.title}>Countries Game</Text>
          <View style={styles.versionPill}>
            <Text style={styles.versionText}>Versão {version}</Text>
          </View>
          <Text style={styles.pitch}>
            Memorize os países em inglês e treine a ortografia, com anagramas, bandeiras e
            criptogramas.
          </Text>
        </View>

        {/* Fatos rápidos */}
        <View style={styles.facts}>
          {FACTS.map((fact) => (
            <View key={fact} style={styles.fact}>
              <Text style={styles.factCheck}>✓</Text>
              <Text style={styles.factText}>{fact}</Text>
            </View>
          ))}
        </View>

        {/* Destaque: leva ao site */}
        <Pressable
          onPress={() => openUrl(LINKS.site)}
          style={({ pressed }) => [styles.siteCard, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel="Visitar o English Study Hub no navegador"
        >
          <Text style={styles.siteKicker}>ENGLISH STUDY HUB</Text>
          <Text style={styles.siteTitle}>Continue estudando no site</Text>
          <Text style={styles.siteText}>
            Módulos do básico ao avançado e glossários por tema, grátis e sem cadastro. O jogo é
            só o começo.
          </Text>
          <View style={styles.siteCta}>
            <Text style={styles.siteCtaText}>englishstudyhub.com.br</Text>
            <Text style={styles.siteCtaArrow}>→</Text>
          </View>
        </Pressable>

        {/* Lista de ações */}
        <View style={styles.list}>
          {rows.map((row, index) => (
            <Pressable
              key={row.title}
              onPress={row.onPress}
              style={({ pressed }) => [
                styles.row,
                index > 0 && styles.rowDivider,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={row.title}
            >
              <View style={styles.rowIcon}>
                <Text style={styles.rowIconText}>{row.icon}</Text>
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{row.title}</Text>
                {row.subtitle ? <Text style={styles.rowSubtitle}>{row.subtitle}</Text> : null}
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.footer}>
          Seus dados ficam apenas neste aparelho. Feito com carinho pelo English Study Hub.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.lg },
    pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },

    // Cabeçalho
    header: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.md },
    badge: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeEmoji: { fontSize: 52 },
    title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '900', marginTop: spacing.xs },
    versionPill: {
      backgroundColor: colors.tile,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: 3,
    },
    versionText: { color: colors.muted, fontSize: fontSize.sm, fontWeight: '600' },
    pitch: {
      color: colors.muted,
      fontSize: fontSize.md,
      lineHeight: 22,
      textAlign: 'center',
      marginTop: spacing.xs,
      paddingHorizontal: spacing.sm,
    },

    // Fatos rápidos
    facts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
    fact: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
    },
    factCheck: { color: colors.success, fontSize: fontSize.sm, fontWeight: '900' },
    factText: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600' },

    // Destaque do site
    siteCard: {
      backgroundColor: colors.primary,
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    siteKicker: {
      color: colors.primaryText,
      opacity: 0.7,
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 1.2,
    },
    siteTitle: { color: colors.primaryText, fontSize: fontSize.lg, fontWeight: '900' },
    siteText: { color: colors.primaryText, opacity: 0.85, fontSize: fontSize.md, lineHeight: 22 },
    siteCta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.sm,
      paddingTop: spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.primaryText,
    },
    siteCtaText: { color: colors.primaryText, fontSize: fontSize.md, fontWeight: '800' },
    siteCtaArrow: { color: colors.primaryText, fontSize: fontSize.lg, fontWeight: '900' },

    // Lista de ações
    list: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: 14,
      paddingHorizontal: spacing.md,
    },
    rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    rowIcon: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      backgroundColor: colors.tile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowIconText: { fontSize: 20 },
    rowBody: { flex: 1, gap: 2 },
    rowTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
    rowSubtitle: { color: colors.muted, fontSize: fontSize.sm },
    chevron: { color: colors.muted, fontSize: 24, fontWeight: '300' },

    footer: {
      color: colors.muted,
      fontSize: fontSize.sm,
      textAlign: 'center',
      lineHeight: 20,
      paddingHorizontal: spacing.md,
    },
  });