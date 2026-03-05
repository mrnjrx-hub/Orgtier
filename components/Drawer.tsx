import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, BorderRadius } from '@/lib/theme';
import { useDrawer } from '@/contexts/DrawerContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';

const DRAWER_WIDTH = 280;

interface NavItem {
  labelKey: 'nav_dashboard' | 'nav_goals' | 'nav_activities' | 'nav_procurement' | 'nav_analytics' | 'nav_gantt' | 'nav_reports' | 'nav_administration';
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
}

const NAV_ITEMS: NavItem[] = [
  { labelKey: 'nav_dashboard', icon: 'home-outline', route: '/dashboard' },
  { labelKey: 'nav_goals', icon: 'flag-outline', route: '/goals' },
  { labelKey: 'nav_activities', icon: 'layers-outline', route: '/activities' },
  { labelKey: 'nav_procurement', icon: 'cart-outline', route: '/procurement' },
  { labelKey: 'nav_analytics', icon: 'bar-chart-outline', route: '/analytics' },
  { labelKey: 'nav_gantt', icon: 'git-merge-outline', route: '/gantt' },
  { labelKey: 'nav_reports', icon: 'document-text-outline', route: '/reports' },
  { labelKey: 'nav_administration', icon: 'settings-outline', route: '/admin' },
];

export default function Drawer() {
  const { isOpen, closeDrawer } = useDrawer();
  const { t, language, setLanguage } = useLanguage();
  const { goals, activities, tasks } = useApp();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: isOpen ? 0 : -DRAWER_WIDTH,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }),
      Animated.timing(overlayAnim, {
        toValue: isOpen ? 1 : 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isOpen, slideAnim, overlayAnim]);

  const navigate = (route: string) => {
    closeDrawer();
    router.push(route as never);
  };

  const isActive = (route: string) => {
    if (route === '/dashboard') return pathname === '/dashboard' || pathname === '/';
    return pathname.startsWith(route);
  };

  const languages: { code: 'en' | 'fr' | 'mg'; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'fr', label: 'FR' },
    { code: 'mg', label: 'MG' },
  ];

  if (!isOpen && Platform.OS !== 'web') {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={isOpen ? 'auto' : 'none'}>
      {/* Overlay */}
      <Animated.View
        style={[styles.overlay, { opacity: overlayAnim }]}
        pointerEvents={isOpen ? 'auto' : 'none'}
      >
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={closeDrawer} />
      </Animated.View>

      {/* Drawer panel */}
      <Animated.View
        style={[
          styles.drawer,
          {
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: Math.max(insets.bottom, Spacing.lg),
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        {/* Logo / Brand */}
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Ionicons name="business" size={22} color={Colors.secondary} />
          </View>
          <View>
            <Text style={styles.brandName}>OrgTier</Text>
            <Text style={styles.brandTagline}>Professional Suite</Text>
          </View>
        </View>

        {/* Stats strip */}
        <View style={styles.statsStrip}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{goals.length}</Text>
            <Text style={styles.statLabel}>{t('nav_goals')}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{activities.length}</Text>
            <Text style={styles.statLabel}>{t('nav_activities')}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{tasks.length}</Text>
            <Text style={styles.statLabel}>{t('tasks_title')}</Text>
          </View>
        </View>

        {/* Nav items */}
        <ScrollView style={styles.navList} showsVerticalScrollIndicator={false}>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.route);
            return (
              <TouchableOpacity
                key={item.route}
                style={[styles.navItem, active && styles.navItemActive]}
                onPress={() => navigate(item.route)}
                activeOpacity={0.7}
              >
                <View style={[styles.navIconWrap, active && styles.navIconWrapActive]}>
                  <Ionicons
                    name={item.icon}
                    size={18}
                    color={active ? Colors.white : Colors.drawerTextMuted}
                  />
                </View>
                <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                  {t(item.labelKey)}
                </Text>
                {active && <View style={styles.activeIndicator} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Language switcher */}
        <View style={styles.langSection}>
          <Text style={styles.langTitle}>{t('admin_language')}</Text>
          <View style={styles.langRow}>
            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[styles.langBtn, language === lang.code && styles.langBtnActive]}
                onPress={() => setLanguage(lang.code)}
              >
                <Text style={[styles.langBtnText, language === lang.code && styles.langBtnTextActive]}>
                  {lang.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: Colors.drawerBg,
    paddingHorizontal: Spacing.md,
    zIndex: 999,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    marginBottom: Spacing.md,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(45, 122, 120, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    ...Typography.h3,
    color: Colors.white,
  },
  brandTagline: {
    ...Typography.caption,
    color: Colors.drawerTextMuted,
  },
  statsStrip: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    ...Typography.h3,
    color: Colors.white,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.drawerTextMuted,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 4,
  },
  navList: {
    flex: 1,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: 4,
    position: 'relative',
  },
  navItemActive: {
    backgroundColor: 'rgba(45, 122, 120, 0.2)',
  },
  navIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  navIconWrapActive: {
    backgroundColor: Colors.secondary,
  },
  navLabel: {
    ...Typography.body,
    color: Colors.drawerTextMuted,
    flex: 1,
  },
  navLabelActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  activeIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.secondary,
  },
  langSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: Spacing.md,
  },
  langTitle: {
    ...Typography.label,
    color: Colors.drawerTextMuted,
    marginBottom: Spacing.sm,
  },
  langRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  langBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
  },
  langBtnActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  langBtnText: {
    ...Typography.label,
    color: Colors.drawerTextMuted,
  },
  langBtnTextActive: {
    color: Colors.white,
  },
});
