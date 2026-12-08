import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { Colors, Fonts, FontSizes } from "@/src/constants/Styles";

/** Barra do topo padrão: seta de voltar + título (Oxanium) sobre fundo branco. */
export const stackScreenOptions: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: Colors.cardBg },
  headerTintColor: Colors.primary,
  headerTitleStyle: {
    fontFamily: Fonts.heading,
    fontSize: FontSizes.lg,
    color: Colors.badgeDark,
  },
  headerTitleAlign: "left",
  headerShadowVisible: false,
  headerBackButtonDisplayMode: "minimal",
  contentStyle: { backgroundColor: Colors.background },
};
