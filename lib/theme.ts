export const Colors = {
  primary: '#1A2B3C',
  secondary: '#2D7A78',
  background: '#F4F7F6',
  white: '#FFFFFF',
  green: '#27AE60',
  amber: '#F39C12',
  red: '#C0392B',
  textPrimary: '#1A2B3C',
  textSecondary: '#6B7C8E',
  textMuted: '#9AAAB8',
  border: '#E0E7E5',
  divider: '#EDF2F1',
  cardBg: '#FFFFFF',
  priorityLow: '#27AE60',
  priorityMedium: '#F39C12',
  priorityHigh: '#E67E22',
  priorityCritical: '#C0392B',
  drawerBg: '#1A2B3C',
  drawerActive: '#2D7A78',
  drawerText: '#FFFFFF',
  drawerTextMuted: 'rgba(255,255,255,0.6)',
  overlay: 'rgba(26, 43, 60, 0.5)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 16,
  xl: 24,
  round: 100,
};

export const Typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' as const },
  h4: { fontSize: 16, fontWeight: '600' as const },
  body: { fontSize: 14, fontWeight: '400' as const },
  bodySmall: { fontSize: 12, fontWeight: '400' as const },
  label: { fontSize: 11, fontWeight: '600' as const, textTransform: 'uppercase' as const, letterSpacing: 0.8 },
  caption: { fontSize: 11, fontWeight: '400' as const },
};

export const Shadows = {
  sm: {
    shadowColor: '#1A2B3C',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#1A2B3C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1A2B3C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};
