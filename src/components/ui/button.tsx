import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { palette, radii, shadows, sizes, space } from '@/constants/tokens';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

type Variant = 'primary' | 'accent' | 'secondary' | 'tonal' | 'outline' | 'ghost' | 'danger';

const variants = {
  primary: { bg: palette.brand, fg: 'onBrand', border: palette.brand },
  accent: { bg: palette.accent, fg: 'accentInk', border: palette.accent },
  secondary: { bg: palette.surface, fg: 'brand', border: palette.border },
  /** Brand tint with a brand outline: the other way forward on a screen, e.g. "Create a shop account". */
  tonal: { bg: palette.brandTint, fg: 'brand', border: palette.brand },
  /** White with a brand outline: the quieter way forward, e.g. "Sign in to your account". */
  outline: { bg: palette.surface, fg: 'brand', border: palette.brand },
  ghost: { bg: palette.transparent, fg: 'brand', border: palette.transparent },
  danger: { bg: palette.surface, fg: 'danger', border: palette.dangerTint },
} as const;

/**
 * The app's button. Pressed feedback is a NativeWind `active:` class, not a function `style`: NativeWind
 * wraps every Pressable and drops a function style on native, which would leave the button unstyled.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  leadingIcon,
  loading = false,
  disabled = false,
  flex = false,
  pill = false,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: 'md' | 'lg';
  /** Drawn after the label, e.g. an arrow on a "go on" button. */
  icon?: IconName;
  /** Drawn before the label, for what the button is about, e.g. a shop on "Create a shop account". */
  leadingIcon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  flex?: boolean;
  /** Fully rounded ends; a tonal button loses its outline and a primary one gains a soft shadow. */
  pill?: boolean;
}) {
  const v = variants[variant];
  const inactive = disabled || loading;
  const gradient = pill && variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      className="active:opacity-80"
      style={[
        styles.base,
        size === 'lg' && styles.large,
        { backgroundColor: v.bg, borderColor: v.border },
        pill && styles.pill,
        pill && variant === 'tonal' && styles.flat,
        pill && variant === 'primary' && !inactive && shadows.raised,
        inactive && styles.inactive,
        flex && styles.flex,
      ]}>
      {gradient ? (
        <LinearGradient
          colors={[palette.brandGlow, palette.brand, palette.brandDeep]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        />
      ) : null}
      {loading ? (
        <ActivityIndicator color={palette[v.fg]} />
      ) : (
        <View style={styles.content}>
          {leadingIcon ? <Icon name={leadingIcon} size={20} color={v.fg} /> : null}
          <AppText variant="button" color={v.fg}>
            {label}
          </AppText>
          {icon ? <Icon name={icon} size={18} color={v.fg} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.touch,
    paddingHorizontal: space.lg,
    borderRadius: radii.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: { minHeight: sizes.touchLarge, borderRadius: radii.card },
  pill: { borderRadius: radii.full },
  gradient: { ...StyleSheet.absoluteFill, borderRadius: radii.full },
  flat: { borderColor: palette.transparent },
  content: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  inactive: { opacity: 0.45 },
  flex: { flex: 1 },
});
