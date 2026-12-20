import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { palette, radii, sizes, space, typography } from '@/constants/tokens';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

/**
 * A labelled text input whose border turns brand-coloured while it has focus. Given `secureTextEntry`,
 * it is a password field with an eye button that shows or hides what was typed. `icon` leads the box and
 * says what goes in it (an envelope for email); `prefix` and `suffix` sit inside it, for a unit such as ₹ or kg.
 */
export function TextField({
  label,
  secureTextEntry,
  icon,
  prefix,
  suffix,
  hint,
  error,
  pill = false,
  ...rest
}: TextInputProps & { label: string; icon?: IconName; prefix?: string; suffix?: string; hint?: string; error?: string | null; pill?: boolean }) {
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const isPassword = secureTextEntry === true;

  return (
    <View style={styles.wrap}>
      <AppText variant={pill ? 'captionBold' : 'label'} color={pill ? 'text' : 'textMuted'}>
        {label}
      </AppText>
      <View style={[styles.field, pill && styles.pill, focused && styles.focused, error ? styles.invalid : null]}>
        {icon ? <Icon name={icon} size={20} color={focused ? 'brand' : 'textMuted'} /> : null}
        {prefix ? (
          <AppText variant="bodyBold" color="textMuted">
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={hint}
          placeholderTextColor={palette.textFaint}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          secureTextEntry={isPassword && hidden}
        />
        {suffix ? (
          <AppText variant="caption" color="textMuted">
            {suffix}
          </AppText>
        ) : null}
        {isPassword && (
          <Pressable
            onPress={() => setHidden(!hidden)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            className="active:opacity-60"
            style={styles.toggle}>
            <Icon name={hidden ? 'eye' : 'eye-off'} size={20} color="textMuted" />
          </Pressable>
        )}
      </View>
      {error ? (
        <AppText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" color="textFaint">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 50,
    paddingHorizontal: space.md,
    borderRadius: radii.control,
    borderWidth: 1.5,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  pill: { minHeight: sizes.touchLarge, borderRadius: radii.full, borderWidth: 1 },
  focused: { borderColor: palette.brand },
  invalid: { borderColor: palette.danger },
  input: {
    ...typography.body,
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    color: palette.text,
  },
  toggle: {
    width: sizes.touch,
    height: sizes.touch,
    marginRight: -space.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
