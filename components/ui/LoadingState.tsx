import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import {
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  Shadows,
  Spacing,
} from "@/src/constants/Styles";

/** Carregamento de tela inteira, visível (cartão + mensagem), em vez de um ponto solto. */
export function LoadingState({ message = "Carregando..." }: { message?: string }) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <ActivityIndicator color={Colors.primary} size="large" />
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    gap: Spacing.md,
    minWidth: 220,
    ...Shadows.card,
  },
  message: {
    fontFamily: Fonts.bodySemibold,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
    textAlign: "center",
  },
});
