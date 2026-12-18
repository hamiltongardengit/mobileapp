import React, { useEffect, useRef } from 'react';
import { AppState, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider, onlineManager } from '@tanstack/react-query';
import NetInfo, { useNetInfo } from '@react-native-community/netinfo';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { PlayfairDisplay_600SemiBold, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { queryClient } from '@/services/queryClient';
import { useAuth } from '@/stores/authStore';
import { usePreferences } from '@/stores/preferencesStore';
import { useDiscovery } from '@/stores/wishlistStore';
import { Button, AppText, Screen, OfflineBanner } from '@/components/ui';
import { authenticate } from '@/features/auth/biometrics';
import { registerForPush } from '@/features/push/registerPush';
import { paths } from '@/navigation/paths';
import { useTheme, useIsDark } from '@/theme';
import { t } from '@/i18n';

void SplashScreen.preventAutoHideAsync();

const LOCK_AFTER_MS = 60_000;

onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((s) => setOnline(s.isConnected !== false && s.isInternetReachable !== false)),
);

function LockScreen() {
  const setLocked = useAuth((s) => s.setLocked);
  const signOut = useAuth((s) => s.signOut);
  const [busy, setBusy] = React.useState(false);

  const unlock = React.useCallback(async () => {
    setBusy(true);
    try {
      if (await authenticate('Unlock Hamilton Garden')) setLocked(false);
    } finally {
      setBusy(false);
    }
  }, [setLocked]);

  useEffect(() => {
    let active = true;
    void authenticate('Unlock Hamilton Garden').then((ok) => {
      if (active && ok) setLocked(false);
    });
    return () => {
      active = false;
    };
  }, [setLocked]);
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
        <AppText variant="eyebrow">Holiday membership</AppText>
        <AppText variant="display">Hamilton Garden</AppText>
        <AppText muted>Unlock to view your membership.</AppText>
        <Button title="Unlock" icon="finger-print-outline" onPress={unlock} loading={busy} />
        <Button title="Sign out" variant="danger" onPress={() => void signOut()} />
      </View>
    </Screen>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const { status, locked, biometricEnabled, bootstrap, setLocked } = useAuth();
  const loadPreferences = usePreferences((s) => s.loadPreferences);
  const loadDiscovery = useDiscovery((s) => s.loadDiscovery);
  const router = useRouter();
  const net = useNetInfo();
  const backgroundedAt = useRef<number | null>(null);
  const offline = net.isConnected === false || net.isInternetReachable === false;

  useEffect(() => {
    void loadPreferences();
    void loadDiscovery();
    void bootstrap();
  }, [bootstrap, loadDiscovery, loadPreferences]);
  useEffect(() => { if (status !== 'booting') void SplashScreen.hideAsync(); }, [status]);

  // Re-lock after the app has been in the background for a while.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background' || s === 'inactive') backgroundedAt.current = Date.now();
      else if (s === 'active' && backgroundedAt.current && biometricEnabled && useAuth.getState().status === 'signedIn') {
        if (Date.now() - backgroundedAt.current > LOCK_AFTER_MS) setLocked(true);
        backgroundedAt.current = null;
      }
    });
    return () => sub.remove();
  }, [biometricEnabled, setLocked]);

  // Silent notification permission check; prompting happens in Profile.
  useEffect(() => { if (status === 'signedIn') void registerForPush(false).catch(() => undefined); }, [status]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(() => {
      if (useAuth.getState().status === 'signedIn') router.push(paths.tabs.alerts);
    });
    return () => sub.remove();
  }, [router]);

  if (status === 'booting') return null;
  if (status === 'signedIn' && locked) return <LockScreen />;
  return (
    <View style={{ flex: 1 }}>
      <OfflineBanner visible={offline} message={t('common.offline')} />
      {children}
    </View>
  );
}

function Themed({ children }: { children: React.ReactNode }) {
  const c = useTheme();
  const isDark = useIsDark();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {children}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
    PlayfairDisplay_600SemiBold, PlayfairDisplay_700Bold,
  });
  const c = useTheme();
  if (!fontsLoaded && !fontError) return null;
  const header = {
    headerShown: true,
    headerStyle: { backgroundColor: c.bg },
    headerTintColor: c.primary,
    headerShadowVisible: false,
    headerTitleStyle: { fontFamily: 'Inter_600SemiBold', color: c.primary },
  } as const;
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <Themed>
          <Gate>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
              <Stack.Screen name="guest" options={{ headerShown: false }} />
              <Stack.Screen name="notifications" options={{ ...header, title: 'Notifications' }} />
              <Stack.Screen name="destination/[id]" options={{ ...header, title: 'Destination' }} />
              <Stack.Screen name="trip/[id]" options={{ ...header, title: 'Trip Details' }} />
              <Stack.Screen name="booking/new" options={{ ...header, title: 'Request a Stay', presentation: 'modal' }} />
              <Stack.Screen name="enquiry" options={{ ...header, title: 'Enquiry & Support' }} />
              <Stack.Screen name="concierge/[id]" options={{ ...header, title: 'Concierge Thread' }} />
              <Stack.Screen name="concierge/ai" options={{ ...header, title: 'AI Concierge' }} />
              <Stack.Screen name="membership/usage" options={{ ...header, title: 'Stay Usage Ledger' }} />
              <Stack.Screen name="membership/billing" options={{ ...header, title: 'Invoices & Payments' }} />
              <Stack.Screen name="membership/documents" options={{ ...header, title: 'Documents & KYC' }} />
              <Stack.Screen name="settings/index" options={{ ...header, title: 'Settings' }} />
              <Stack.Screen name="settings/edit-profile" options={{ ...header, title: 'Edit Profile' }} />
              <Stack.Screen name="settings/sessions" options={{ ...header, title: 'Security & Verification' }} />
              <Stack.Screen name="settings/change-password" options={{ ...header, title: 'Change Password' }} />
            </Stack>
          </Gate>
        </Themed>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
