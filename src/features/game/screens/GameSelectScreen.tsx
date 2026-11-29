// src/features/game/screens/GameSelectScreen.tsx
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../types';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';

type Props = NativeStackScreenProps<RootStackParamList, 'GameSelect'>;

type Game = {
  key: 'anagram' | 'flags' | 'cryptogram';
  title: string;
  description: string;
  tag: string;
  preview: string; // miniatura do jogo
  previewSize: number;
};

const GAMES: Game[] = [
  {
    key: 'anagram',
    title: 'Anagramas',
    description: 'Decifre o nome do país a partir das letras embaralhadas.',
    tag: 'Classic · Free Practice',
    preview: 'ZLI\nBRA',
    previewSize: 18,
  },
  {
    key: 'flags',
    title: 'Bandeiras',
    description: 'Veja a bandeira e escreva o nome do país em inglês.',
    tag: 'Classic · Free Practice',
    preview: '🇧🇷',
    previewSize: 34,
  },
  {
    key: 'cryptogram',
    title: 'Criptograma',
    description: 'Cada símbolo é uma letra. Use as dicas para descobrir todos os países.',
    tag: '3 níveis',
    preview: '★ ♠ ●\n▲ ■ ◆',
    previewSize: 16,
  },
];

export default function GameSelectScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const open = (key: Game['key']) => {
    if (key === 'cryptogram') navigation.navigate('CryptogramLevel');
    else navigation.navigate('ModeSelect', { kind: key });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.heading}>Escolha o jogo</Text>
          <Text style={styles.subheading}>Três jeitos de treinar os países em inglês.</Text>
        </View>

        <View style={styles.list}>
          {GAMES.map((game) => (
            <Pressable
              key={game.key}
              onPress={() => open(game.key)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`${game.title}. ${game.description}`}
            >
              <View style={styles.preview}>
                <Text
                  style={[
                    styles.previewText,
                    { fontSize: game.previewSize, lineHeight: game.previewSize + 6 },
                  ]}
                >
                  {game.preview}
                </Text>
              </View>

              <View style={styles.body}>
                <Text style={styles.title}>{game.title}</Text>
                <Text style={styles.description}>{game.description}</Text>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{game.tag}</Text>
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
    previewText: {
      color: colors.primary,
      fontWeight: '900',
      textAlign: 'center',
      letterSpacing: 2,
    },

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