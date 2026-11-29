import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Country, RootStackParamList } from '../../../types';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';
import { flagEmoji } from '../../../data/flags';
import { useStatsStore } from '../../../store/statsStore';
import { useSettingsStore } from '../../../store/settingsStore';
import { useSounds } from '../../../utils/useSounds';
import LetterTile from '../components/LetterTile';
import {
  INITIAL_LIVES,
  POINTS_PER_CORRECT,
  TOTAL_HINTS,
  applyAnswer,
  buildMatchRecord,
  buildPool,
  checkAnswer,
  getHints,
  initialStats,
  isGameOver,
  isPoolExhausted,
  pickCountry,
  scramble,
} from '../logic/gameLogic';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

export default function GameScreen({ navigation, route }: Props) {
  const { mode, difficulty, continents, kind = 'anagram' } = route.params;
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const addMatch = useStatsStore((s) => s.addMatch);
  const { playCorrect, playWrong } = useSounds();
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const toggleSound = useSettingsStore((s) => s.toggleSound);

  // Com um só continente, a dica do continente não ajuda (ver getHints)
  const singleContinent = !!continents && continents.length === 1;

  // Países disponíveis para a dificuldade escolhida e controle dos já usados
  const pool = useMemo(
    () => buildPool(difficulty, continents, kind),
    [difficulty, continents, kind]
  );
  const usedRef = useRef<Set<string>>(new Set());

  const [country, setCountry] = useState<Country>(() =>
    pickCountry(pool, usedRef.current)
  );
  const [stats, setStats] = useState(() => initialStats(mode));
  const [hintsShown, setHintsShown] = useState(0);
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [result, setResult] = useState<boolean | null>(null); // null = ainda não respondeu
  const [celebrate, setCelebrate] = useState(0); // aumenta a cada acerto (animação das letras)

  const shakeX = useRef(new Animated.Value(0)).current;

  const letters = useMemo(() => scramble(country.name), [country]);
  const hints = useMemo(() => getHints(country, singleContinent), [country, singleContinent]);
  const flag = kind === 'flags' ? flagEmoji(country) : undefined;

  const answered = result !== null;
  const gameOver = answered && isGameOver(stats, mode);

  /* ───────────── Animações ───────────── */

  // Tremida horizontal do campo de resposta ao errar
  const runShake = () => {
    const step = (toValue: number) =>
      Animated.timing(shakeX, { toValue, duration: 50, useNativeDriver: true });

    Animated.sequence([step(10), step(-10), step(8), step(-8), step(0)]).start();
  };

  /* ───────────── Ações ───────────── */

  const handleSubmit = () => {
    if (answered || input.trim() === '') return;
    Keyboard.dismiss();

    const isCorrect = checkAnswer(input, country);
    setStats((prev) => applyAnswer(prev, country, isCorrect, mode));
    setResult(isCorrect);

    if (isCorrect) {
      playCorrect();
      setCelebrate((n) => n + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      playWrong();
      runShake();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const finishGame = () => {
    // Partida sem nenhuma resposta não entra no histórico
    if (stats.total === 0) {
      navigation.goBack();
      return;
    }
    const match = buildMatchRecord(stats, mode, difficulty, continents, kind);
    addMatch(match);
    navigation.replace('Result', { match });
  };

  const showNext = (restart = false) => {
    setCountry(pickCountry(pool, usedRef.current, restart ? country.name : undefined));
    setHintsShown(0);
    setInput('');
    setResult(null);
  };

  const handleNext = () => {
    if (gameOver) {
      finishGame();
      return;
    }
    // Conjunto pequeno (ex.: poucos países no filtro): avisa em vez de repetir em silêncio
    if (isPoolExhausted(pool, usedRef.current)) {
      const n = pool.length;
      Alert.alert(
        'Você passou por todos! 🎉',
        `Foram ${n} ${n === 1 ? 'país' : 'países'} nesta seleção. Quer repetir a lista ou encerrar a partida?`,
        [
          { text: 'Encerrar', onPress: finishGame },
          { text: 'Repetir', onPress: () => showNext(true) },
        ],
        { cancelable: false }
      );
      return;
    }
    showNext();
  };

  const handleExit = () => {
    Alert.alert('Sair da partida?', 'Seu progresso será salvo no histórico.', [
      { text: 'Continuar jogando', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: finishGame },
    ]);
  };

  /* ───────────── Interface ───────────── */

  const livesLabel =
    mode === 'classic'
      ? '♥'.repeat(Math.max(stats.lives, 0)) + '♡'.repeat(INITIAL_LIVES - Math.max(stats.lives, 0))
      : '∞ Treino livre';

  const hintsDisabled = answered || hintsShown >= TOTAL_HINTS;
  const accent = result ? colors.success : colors.danger;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Barra superior */}
        <View style={styles.topBar}>
          <View style={styles.pill}>
            <Text style={styles.lives}>{livesLabel}</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.score}>⭐ {stats.score} pts</Text>
          </View>
          <View style={styles.topActions}>
            <Pressable
              onPress={toggleSound}
              style={styles.roundButton}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={soundEnabled ? 'Desligar som' : 'Ligar som'}
            >
              <Text style={styles.soundIcon}>{soundEnabled ? '🔊' : '🔇'}</Text>
            </Pressable>
            <Pressable
              onPress={handleExit}
              style={styles.roundButton}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Sair da partida"
            >
              <Text style={styles.exitText}>✕</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Pergunta */}
          <View style={styles.header}>
            <Text style={styles.kicker}>{kind === 'flags' ? 'BANDEIRA' : 'ANAGRAMA'}</Text>
            <Text style={styles.title}>
              {kind === 'flags' ? 'De que país é esta bandeira?' : 'Decifre o país'}
            </Text>
          </View>

          {/* Anagrama (a key inclui o país para as letras animarem a entrada a cada rodada) */}
          {kind === 'flags' ? (
            <View style={styles.flagBox} accessibilityLabel="Bandeira do país">
              <Text style={styles.flag}>{flag}</Text>
            </View>
          ) : (
            <View style={styles.tiles}>
              {letters.map((letter, index) => (
                <LetterTile
                  key={`${country.name}-${index}`}
                  letter={letter}
                  index={index}
                  celebrate={celebrate}
                />
              ))}
            </View>
          )}

          {/* Dicas reveladas uma a uma */}
          <View style={styles.hintsBox}>
            <View style={styles.hintsHeader}>
              <Text style={styles.hintsTitle}>Dicas</Text>
              <View style={styles.dots} accessibilityLabel={`${hintsShown} de ${TOTAL_HINTS} dicas`}>
                {Array.from({ length: TOTAL_HINTS }).map((_, i) => (
                  <View key={i} style={[styles.dot, i < hintsShown && styles.dotOn]} />
                ))}
              </View>
            </View>

            {hintsShown === 0 && (
              <Text style={styles.hintPlaceholder}>
                Precisa de ajuda? Toque em "Mostrar dica".
              </Text>
            )}
            {hints.slice(0, hintsShown).map((hint) => (
              <View key={hint.label} style={styles.hintRow}>
                <Text style={styles.hintLabel}>{hint.label}</Text>
                <Text style={styles.hintValue}>{hint.value}</Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={() => setHintsShown((n) => Math.min(n + 1, TOTAL_HINTS))}
            disabled={hintsDisabled}
            style={[styles.secondaryButton, hintsDisabled && styles.disabled]}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryText}>
              💡 Mostrar dica ({hintsShown}/{TOTAL_HINTS})
            </Text>
          </Pressable>

          {/* Resposta (treme ao errar) */}
          <Animated.View style={{ transform: [{ translateX: shakeX }] }}>
            <TextInput
              value={input}
              onChangeText={setInput}
              onSubmitEditing={handleSubmit}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              editable={!answered}
              placeholder="Digite o nome em inglês"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="off"
              spellCheck={false}
              returnKeyType="done"
              style={[
                styles.input,
                focused && styles.inputFocused,
                answered && styles.disabled,
                result === false && styles.inputWrong,
              ]}
            />
          </Animated.View>

          {!answered ? (
            <Pressable
              onPress={handleSubmit}
              disabled={input.trim() === ''}
              style={[styles.primaryButton, input.trim() === '' && styles.disabled]}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>Responder</Text>
            </Pressable>
          ) : (
            <View style={[styles.feedback, { borderColor: accent }]}>
              <View style={[styles.feedbackBadge, { backgroundColor: accent }]}>
                <Text style={styles.feedbackBadgeText}>{result ? '✓' : '✕'}</Text>
              </View>

              <Text style={[styles.feedbackTitle, { color: accent }]}>
                {result ? `Correto! +${POINTS_PER_CORRECT} pontos` : 'Não foi dessa vez'}
              </Text>

              <View style={styles.answerBox}>
                <Text style={styles.feedbackAnswer}>{country.name}</Text>
                <Text style={styles.feedbackPt}>{country.namePt}</Text>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoChip}>
                  <Text style={styles.infoText}>🏛️ {country.capital}</Text>
                </View>
                <View style={styles.infoChip}>
                  <Text style={styles.infoText}>🌍 {country.continent}</Text>
                </View>
              </View>

              {gameOver && (
                <Text style={styles.gameOver}>Fim de jogo: suas vidas acabaram.</Text>
              )}

              <Pressable
                onPress={handleNext}
                style={styles.primaryButton}
                accessibilityRole="button"
              >
                <Text style={styles.primaryText}>
                  {gameOver ? 'Ver resultado' : 'Próximo país'}
                </Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    safe: { flex: 1, backgroundColor: colors.background },

    // Barra superior
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      gap: spacing.sm,
    },
    pill: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      height: 36,
      justifyContent: 'center',
    },
    lives: { color: colors.danger, fontSize: fontSize.md, fontWeight: '800' },
    score: { color: colors.warning, fontSize: fontSize.md, fontWeight: '800' },
    topActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    roundButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    soundIcon: { fontSize: 16 },
    exitText: { color: colors.muted, fontSize: fontSize.md, fontWeight: '800' },

    content: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },

    // Pergunta
    header: { alignItems: 'center', gap: 2 },
    kicker: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 1.4,
    },
    title: {
      color: colors.text,
      fontSize: fontSize.xl,
      fontWeight: '900',
      textAlign: 'center',
    },

    flagBox: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.lg,
    },
    flag: { fontSize: 110 },

    tiles: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: spacing.sm,
    },

    // Dicas
    hintsBox: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.sm,
      minHeight: 88,
    },
    hintsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    hintsTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },
    dots: { flexDirection: 'row', gap: 6 },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.tile },
    dotOn: { backgroundColor: colors.primary },
    hintPlaceholder: { color: colors.muted, fontSize: fontSize.sm, lineHeight: 19 },
    hintRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingTop: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    hintLabel: { color: colors.muted, fontSize: fontSize.sm, flexShrink: 1 },
    hintValue: {
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: '800',
      flexShrink: 1,
      textAlign: 'right',
    },

    // Resposta
    input: {
      backgroundColor: colors.card,
      color: colors.text,
      borderRadius: radius.lg,
      borderWidth: 1.5,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
      fontSize: fontSize.lg,
      fontWeight: '700',
      textAlign: 'center',
    },
    inputFocused: { borderColor: colors.primary },
    inputWrong: { borderColor: colors.danger, borderWidth: 2 },

    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: radius.lg,
      paddingVertical: 15,
      alignItems: 'center',
    },
    primaryText: { color: colors.primaryText, fontSize: fontSize.lg, fontWeight: '900' },
    secondaryButton: {
      borderRadius: radius.lg,
      borderWidth: 1.5,
      borderColor: colors.primary,
      paddingVertical: 12,
      alignItems: 'center',
    },
    secondaryText: { color: colors.primary, fontSize: fontSize.md, fontWeight: '800' },
    disabled: { opacity: 0.4 },

    // Resultado da rodada
    feedback: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 2,
      padding: spacing.md,
      gap: spacing.md,
      alignItems: 'stretch',
    },
    feedbackBadge: {
      alignSelf: 'center',
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    feedbackBadgeText: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },
    feedbackTitle: { fontSize: fontSize.lg, fontWeight: '900', textAlign: 'center' },
    answerBox: { alignItems: 'center', gap: 2 },
    feedbackAnswer: {
      color: colors.text,
      fontSize: fontSize.xl,
      fontWeight: '900',
      textAlign: 'center',
    },
    feedbackPt: { color: colors.muted, fontSize: fontSize.md, textAlign: 'center' },
    infoRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
    infoChip: {
      backgroundColor: colors.tile,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
    },
    infoText: { color: colors.text, fontSize: fontSize.sm, fontWeight: '700' },
    gameOver: {
      color: colors.danger,
      fontSize: fontSize.md,
      fontWeight: '800',
      textAlign: 'center',
    },
  });