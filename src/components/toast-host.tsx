import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { subscribeToast, type ToastMessage } from '@/lib/toast';

export function ToastHost() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<ToastMessage[]>([]);

  useEffect(() => {
    return subscribeToast((t) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== t.id));
      }, 3200);
    });
  }, []);

  if (items.length === 0) return null;

  return (
    <View pointerEvents="none" style={[styles.wrap, { top: insets.top + Spacing.two }]}>
      {items.map((t) => {
        const bg =
          t.kind === 'success' ? theme.success : t.kind === 'error' ? theme.danger : theme.text;
        return (
          <Animated.View
            key={t.id}
            entering={FadeInDown}
            exiting={FadeOutUp}
            style={[styles.toast, { backgroundColor: bg }]}>
            <ThemedText style={{ color: '#fff', fontWeight: '600' }}>{t.text}</ThemedText>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: Spacing.one,
    zIndex: 1000,
    paddingHorizontal: Spacing.three,
  },
  toast: {
    maxWidth: 480,
    width: '100%',
    borderRadius: 12,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
});
