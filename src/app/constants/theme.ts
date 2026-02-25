export const COLORS = {
  // Brand Colors
  primary: '#FFC83D',      // Warm Sun Yellow
  secondary: '#3C9EFF',    // Professional Sky Blue
  success: '#5ED3A1',      // Mint
  warning: '#FF6F61',      // Soft Coral
  
  // Neutrals
  background: '#F8FAFC',
  cardBg: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  
  // Status Colors
  info: '#3C9EFF',
  error: '#EF4444',
  
  // Gradients
  primaryGradient: 'linear-gradient(135deg, #FFC83D 0%, #FFB020 100%)',
  secondaryGradient: 'linear-gradient(135deg, #3C9EFF 0%, #2D7DD2 100%)',
} as const;

export const SPACING = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
} as const;

export const RADIUS = {
  sm: '8px',
  md: '14px',
  lg: '16px',
  full: '9999px',
} as const;
