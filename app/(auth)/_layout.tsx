import { Stack, Redirect } from 'expo-router';
import { useAuth } from '@/stores/authStore';

export default function AuthLayout() {
  const status = useAuth((s) => s.status);
  if (status === 'signedIn') return <Redirect href="/(tabs)" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
