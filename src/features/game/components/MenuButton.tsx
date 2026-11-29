import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Palette, fontSize, radius, spacing } from '../../../theme';
import { useTheme } from '../../../utils/useTheme';

interface Props {
  title: string;
  subtitle?: string;
  icon?: string; // emoji opcional, mostrado em uma caixinha à esquerda
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
}

export default function MenuButton({
  title,
  subtitle,
  icon,
  onPress,
  variant = 'secondary',
  disabled = false,
}: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon ? (
        <View style={[styles.iconBox, isPrimary && styles.iconBoxPrimary]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
      ) : null}

      <View style={styles.body}>
        <Text style={[styles.title, isPrimary && styles.titlePrimary]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, isPrimary && styles.subtitlePrimary]}>{subtitle}</Text>
        ) : null}
      </View>

      <Text style={[styles.chevron, isPrimary && styles.chevronPrimary]}>›</Text>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      borderRadius: radius.lg,
      paddingVertical: 14,
      paddingHorizontal: spacing.md,
    },
    primary: { backgroundColor: colors.primary },
    secondary: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    ghost: { borderWidth: 1, borderColor: colors.border },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
    disabled: { opacity: 0.4 },

    iconBox: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      backgroundColor: colors.tile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconBoxPrimary: { backgroundColor: colors.primaryText, opacity: 0.9 },
    icon: { fontSize: 20 },

    body: { flex: 1 },
    title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
    titlePrimary: { color: colors.primaryText, fontWeight: '900' },
    subtitle: { color: colors.muted, fontSize: fontSize.sm, marginTop: 2, lineHeight: 19 },
    subtitlePrimary: { color: colors.primaryText, opacity: 0.8 },

    chevron: { color: colors.muted, fontSize: 24, fontWeight: '300' },
    chevronPrimary: { color: colors.primaryText },
  });