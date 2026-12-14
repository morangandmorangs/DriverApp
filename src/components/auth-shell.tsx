import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Hero } from "@/components/ui/hero";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { palette, radii, space } from "@/constants/tokens";

/**
 * The frame of the sign-in and sign-up screens: the green band with the app's mark, name and the
 * delivery rider artwork, and a white sheet pulled up over it that holds the screen's heading and form.
 */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <Screen
      top={
        <View style={styles.top}>
          <Hero
            overlap={space.section + space.xl}
            art={require("../../assets/images/SignUpDriver.png")}
          >
            <View style={styles.brandText}>
              <AppText variant='hero' color='onBrand'>
                Local Mart Delivery Partner
              </AppText>
              <AppText variant='body' color='onBrandMuted'>
                Deliver fresh produce around town and get paid for every drop.
              </AppText>
            </View>
          </Hero>

          <View style={styles.sheet}>
            <View style={styles.heading}>
              <AppText
                variant='hero'
                color='brandDeep'
                style={styles.title}
                accessibilityRole='header'
              >
                {title}
              </AppText>
              <AppText variant='body' color='textMuted'>
                {subtitle}
              </AppText>
            </View>
            {children}
          </View>
        </View>
      }
    >
      {null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { backgroundColor: palette.surface },
  mark: {
    width: 56,
    height: 56,
    borderRadius: radii.card,
    backgroundColor: palette.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: space.sm,
  },
  // Kept narrower than the band so the text stays clear of the artwork.
  brandText: { gap: space.xs, maxWidth: "62%" },
  sheet: {
    marginTop: -radii.sheet,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    backgroundColor: palette.surface,
    paddingHorizontal: space.gutter + space.xs,
    paddingTop: space.xl,
    paddingBottom: space.section,
    gap: space.lg,
  },
  title: { fontSize: 28, lineHeight: 34 },
  heading: { gap: space.xs },
});
