import { Redirect } from 'expo-router';
import { useAuth } from '@/stores/authStore';

export default function Index() {
  const { status, mustChangePassword } = useAuth();
  if (status === 'signedIn') return <Redirect href={mustChangePassword ? '/settings/change-password' : '/(tabs)'} />;
  return <Redirect href="/(auth)/welcome" />;
}
