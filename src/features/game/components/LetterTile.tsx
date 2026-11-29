import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';

interface Props {
  letter: string;
  index: number;
  celebrate: number; // contador: a cada acerto aumenta e faz as letras pularem
}

export default function LetterTile({ letter, index, celebrate }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const enter = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const lastCelebrate = useRef(celebrate);

  // Entrada: cada letra aparece com um pequeno atraso, da esquerda para a direita
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 220,
      delay: Math.min(index * 25, 400),
      useNativeDriver: true,
    }).start();
  }, [enter, index]);

  // Acerto: as letras pulam em onda
  useEffect(() => {
    if (celebrate === lastCelebrate.current) return;
    lastCelebrate.current = celebrate;

    Animated.sequence([
      Animated.delay(Math.min(index * 35, 500)),
      Animated.timing(hop, { toValue: -14, duration: 120, useNativeDriver: true }),
      Animated.spring(hop, { toValue: 0, friction: 4, tension: 160, useNativeDriver: true }),
    ]).start();
  }, [celebrate, hop, index]);

  const scale = enter.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });

  return (
    <Animated.View
      style={[
        styles.tile,
        { opacity: enter, transform: [{ translateY: hop }, { scale }] },
      ]}
    >
      <Text style={styles.text}>{letter}</Text>
    </Animated.View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    // Peça com a base mais grossa, parecida com uma tecla
    tile: {
      minWidth: 40,
      height: 50,
      paddingHorizontal: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: { color: colors.primary, fontSize: fontSize.lg, fontWeight: '900' },
  });