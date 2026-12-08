import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { Colors, Fonts } from "@/src/constants/Styles";

/**
 * Barra do topo do novo visual: seta de voltar preta e título em Oxanium
 * ExtraBold, caixa alta, sobre o fundo da tela (sem faixa branca).
 * Os títulos são passados já em caixa alta em cada _layout.
 */
export const stackScreenOptions: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: Colors.background },
  headerTintColor: Colors.badgeDark,
  headerTitleStyle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.badgeDark,
  },
  headerTitleAlign: "left",
  headerShadowVisible: false,
  headerBackButtonDisplayMode: "minimal",
  contentStyle: { backgroundColor: Colors.background },
};
