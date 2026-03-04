import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, Spacing, Typography, Shadows } from '@/lib/theme';
import { useDrawer } from '@/contexts/DrawerContext';

interface AppHeaderProps {
  title: string;
  canGoBack?: boolean;
  rightAction?: {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    color?: string;
  };
  subtitle?: string;
}

export default function AppHeader({ title, canGoBack = false, rightAction, subtitle }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const { toggleDrawer } = useDrawer();

  const paddingTop = Platform.OS === 'web' ? Spacing.md : Math.max(insets.top, Spacing.md);

  return (
    <View style={[styles.container, { paddingTop }]}>
      <View style={styles.inner}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={canGoBack ? () => router.back() : toggleDrawer}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={canGoBack ? 'arrow-back' : 'menu'}
            size={22}
            color={Colors.white}
          />
        </TouchableOpacity>

        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {!!subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
        </View>

        {rightAction ? (
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={rightAction.onPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={rightAction.icon}
              size={22}
              color={rightAction.color || Colors.white}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconBtn} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    ...Shadows.md,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    ...Typography.h4,
    color: Colors.white,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginTop: 2,
  },
});
