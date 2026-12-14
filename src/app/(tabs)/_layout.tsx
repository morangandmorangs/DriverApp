import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { OfferSheet } from '@/components/jobs/offer-sheet';
import { Icon, type IconName } from '@/components/ui/icon';
import { palette, radii, typography } from '@/constants/tokens';
import { useDashboard, useDriverSync } from '@/hooks/use-driver';
import { useDriverHeartbeat } from '@/lib/driver-heartbeat';
import { useDriverPosition } from '@/lib/driver-position';
import { usePushRegistration } from '@/lib/push';

function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  return (
    <View style={[styles.icon, focused && styles.iconFocused]}>
      <Icon name={name} size={20} color={focused ? 'brand' : 'textFaint'} strokeWidth={focused ? 2.2 : 1.8} />
    </View>
  );
}

export default function TabsLayout() {
  useDriverSync();
  usePushRegistration();
  const { available, online } = useDashboard();
  useDriverPosition(online);
  useDriverHeartbeat(online);
  return (
    <>
    <Tabs
      screenOptions={{
        headerTitleStyle: typography.h2,
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: palette.bg },
        tabBarActiveTintColor: palette.brand,
        tabBarInactiveTintColor: palette.textFaint,
        tabBarLabelStyle: typography.label,
        tabBarStyle: { backgroundColor: palette.surface, borderTopColor: palette.hairline },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', headerShown: false, tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} /> }}
      />
      <Tabs.Screen
        name="jobs"
        options={{
          title: 'Deliveries',
          tabBarIcon: ({ focused }) => <TabIcon name="jobs" focused={focused} />,
          tabBarBadge: online && available.length > 0 ? available.length : undefined,
          tabBarBadgeStyle: { backgroundColor: palette.danger, ...typography.pill },
        }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ focused }) => <TabIcon name="user" focused={focused} /> }} />
    </Tabs>
    <OfferSheet />
    </>
  );
}

const styles = StyleSheet.create({
  icon: { paddingHorizontal: 14, paddingVertical: 3, borderRadius: radii.full },
  iconFocused: { backgroundColor: palette.brandTint },
});
