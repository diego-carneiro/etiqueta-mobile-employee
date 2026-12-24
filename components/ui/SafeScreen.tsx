import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "@/src/constants/Styles";

/**
 * Reserva a área segura do topo fora da rolagem (ajuste G.1): o conteúdo
 * nunca passa por baixo do relógio e dos ícones da barra de status.
 */
export function SafeScreen({
  children,
  background = Colors.background,
  style,
}: {
  children: React.ReactNode;
  background?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top, backgroundColor: background }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
