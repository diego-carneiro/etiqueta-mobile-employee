/**
 * Tema do "novo visual" (canvas App Motorista — novo visual), aplicado ao app
 * do funcionário. Paleta do manual: #121CFA, #5EC667, #00020E, #E5F4FF.
 */
export const Colors = {
  primary: '#121CFA',      // Azul principal (manual da marca)
  secondary: '#FF9A3C',    // Laranja (atenção)

  success: '#5EC667',      // Verde (manual da marca)
  warning: '#FF9A3C',      // Laranja de atenção
  error: '#D62828',        // Vermelho (vencido / erro)

  background: '#F4F9FF',   // Fundo geral das telas
  cardBg: '#FFFFFF',       // Fundo dos cards e campos

  badgeNeutral: '#E5F4FF', // Azul muito claro (chips claros, avatar, trilho do anel)
  badgeDark: '#00020E',    // Preto da marca (títulos, chips escuros, botão escuro)
  onDark: '#E5F4FF',       // Texto sobre o preto da marca

  textPrimary: '#00020E',  // Texto principal
  textSecondary: '#4A5170', // Texto secundário e rótulos
  textLight: '#6B7590',    // Placeholder e texto terciário

  border: '#DCE6F5',       // Contorno de cards e divisórias
  inputBorder: '#9AA6BF',  // Contorno de campos

  overlay: 'rgba(0, 2, 14, 0.5)',
  whiteTransparent: 'rgba(255, 255, 255, 0.2)',
  whiteTransparent80: 'rgba(255, 255, 255, 0.8)',
};

// Anel da próxima troca (regra do manual, canvas "Aviso da Home").
export const StatusColors = {
  ok: '#5EC667',       // EM DIA — 15 dias ou mais
  warning: '#FF9A3C',  // ATENÇÃO — 3 a 14 dias
  expired: '#D62828',  // TROQUE JÁ (0 a 2 dias) / VENCIDA
  pending: '#9AA6BF',  // SEM REGISTRO
};

// Fontes da marca: Oxanium (títulos, placa e valores) e Manrope (textos).
// No Android, fontWeight não seleciona o peso de fontes customizadas,
// por isso cada peso é uma família própria.
export const Fonts = {
  display: 'Oxanium_800ExtraBold',
  heading: 'Oxanium_700Bold',
  headingSemibold: 'Oxanium_600SemiBold',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_500Medium',
  bodySemibold: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
  bodyExtraBold: 'Manrope_800ExtraBold',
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
  md: 14,
  lg: 18,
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
  // Novo visual: cards planos, com contorno fino e sem sombra.
  card: {
    borderWidth: 1,
    borderColor: '#DCE6F5',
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