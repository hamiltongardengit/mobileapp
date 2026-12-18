import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export type PushResult = 'registered' | 'denied' | 'unsupported' | 'unconfigured';

/**
 * Configures local notification permissions and Android notification channel.
 * Note: HamiltonServer-v2 handles member updates via in-app Concierge conversations and email;
 * this sets up local/device notification permissions without calling unimplemented device routes.
 */
export async function registerForPush(prompt: boolean): Promise<PushResult> {
  if (!Device.isDevice) return 'unsupported';
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Hamilton Garden',
      importance: 5 as Notifications.AndroidImportance,
    });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted' && prompt) status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return 'denied';
  return 'registered';
}

export async function unregisterPush(): Promise<void> {
  /* Local notifications only; nothing to deregister server-side. */
}
