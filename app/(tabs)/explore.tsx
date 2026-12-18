import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DestinationList } from '@/components/DestinationList';
import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

export default function Explore() {
  const c = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top']}>
      <DestinationList
        header={
          <AppText variant="title" color={c.text} accessibilityRole="header">
            Explore Destinations
          </AppText>
        }
      />
    </SafeAreaView>
  );
}
