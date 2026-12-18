import React from 'react';
import type { ColorValue } from 'react-native';
import { View } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/stores/authStore';
import { useTheme, fonts } from '@/theme';
import { useConversations } from '@/hooks/queries';
import { paths } from '@/navigation/paths';
import { t } from '@/i18n';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const makeIcon = (outline: IconName, filled: IconName, activeColor: string) => {
  const TabIcon = ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 3 }}>
      <Ionicons name={focused ? filled : outline} color={typeof color === 'string' ? color : activeColor} size={size - 1} />
    </View>
  );
  TabIcon.displayName = `TabIcon(${outline})`;
  return TabIcon;
};

export default function TabsLayout() {
  const status = useAuth((s) => s.status);
  const c = useTheme();
  const conversations = useConversations();
  const unread = (conversations.data ?? []).reduce((sum, item) => sum + (item.unreadCountCustomer ?? 0), 0);
  if (status !== 'signedIn') return <Redirect href={paths.welcome} />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11, marginBottom: 4 },
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.border,
          borderTopWidth: 1,
          minHeight: 60,
          paddingTop: 2,
        },
        tabBarBadgeStyle: { backgroundColor: c.danger, color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 10 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home'), tabBarIcon: makeIcon('home-outline', 'home', c.primary) }} />
      <Tabs.Screen name="explore" options={{ title: t('tabs.explore'), tabBarIcon: makeIcon('compass-outline', 'compass', c.primary) }} />
      <Tabs.Screen name="bookings" options={{ title: t('tabs.bookings'), tabBarIcon: makeIcon('briefcase-outline', 'briefcase', c.primary) }} />
      <Tabs.Screen name="alerts" options={{ title: t('tabs.alerts'), tabBarIcon: makeIcon('chatbubbles-outline', 'chatbubbles', c.primary), tabBarBadge: unread > 0 ? unread : undefined }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile'), tabBarIcon: makeIcon('person-outline', 'person', c.primary) }} />
    </Tabs>
  );
}
