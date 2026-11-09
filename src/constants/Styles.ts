export const Colors = {
  primary: '#121CFA',      // Azul principal (manual da marca)
  secondary: '#F97316',    // Laranja (alertas/destaque)
  
  success: '#5EC667',      // Verde (manual da marca)
  warning: '#F59E0B',      // Amarelo
  error: '#EF4444',        // Vermelho
  
  background: '#E5F4FF',   // Fundo geral do app (azul claro da marca)
  cardBg: '#FFFFFF',       // Fundo dos cards
  
  badgeNeutral: '#E5F4FF', // Badges claros
  badgeDark: '#00020E',    // Badges escuros (preto da marca)
  
  textPrimary: '#334155',  // Texto principal
  textSecondary: '#64748B', // Texto secundário
  textLight: '#94A3B8',    // Texto terciário
  
  border: '#E2E8F0',       // Bordas sutis
  
  overlay: 'rgba(0, 0, 0, 0.5)',
  whiteTransparent: 'rgba(255, 255, 255, 0.2)',
  whiteTransparent80: 'rgba(255, 255, 255, 0.8)',
};

// Status do anel de próxima manutenção (Painel)
export const StatusColors = {
  ok: '#5EC667',       // Verde — 10 a 180 dias
  warning: '#F97316',  // Laranja — 2 a 9 dias
  expired: '#EF4444',  // Vermelho — vencido
  pending: '#121CFA',  // Azul — pendente
};

// Fontes da marca: Oxanium (títulos, placa e valores) e Manrope (textos).
// No Android, fontWeight não seleciona o peso de fontes customizadas,
// por isso cada peso é uma família própria.
export const Fonts = {
  heading: 'Oxanium_700Bold',
  headingSemibold: 'Oxanium_600SemiBold',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_500Medium',
  bodySemibold: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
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
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999, 
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  massive: 60,
};

export const FontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const Shadows = {
  card: {
    shadowColor: '#CBD5E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  button: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButton: {
    shadowColor: '#121CFA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  counter: {
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
};

export const IconSizes = {
  sm: 20,
  md: 24,
  lg: 28,
  xl: 32,
};

export const CommonStyles = {
  // Card padrão
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  
  badgeNeutral: {
    backgroundColor: Colors.badgeNeutral,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
  },
  
  badgeDark: {
    backgroundColor: Colors.badgeDark,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  
  badgeText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
  },
  
  buttonPrimary: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    ...Shadows.button,
  },
  
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  
  paddingHorizontal: {
    paddingHorizontal: Spacing.lg,
  },
};