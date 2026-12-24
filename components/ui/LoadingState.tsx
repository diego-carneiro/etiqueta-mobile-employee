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
import { Button } from "./Button";

/**
 * Carregamento de tela inteira, visível (cartão + mensagem), em vez de um
 * ponto solto. Com `onRetry`, vira o aviso de erro com "Tentar de novo".
 */
export function LoadingState({
  message = "Carregando...",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.card} accessibilityRole={onRetry ? "alert" : undefined}>
        {!onRetry && <ActivityIndicator color={Colors.primary} size="large" />}
        <Text style={styles.message}>{message}</Text>
        {onRetry && <Button title="Tentar de novo" onPress={onRetry} style={styles.retry} />}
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
    borderRadius: BorderRadius.xxl,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    gap: Spacing.md,
    minWidth: 220,
    maxWidth: 360,
    ...Shadows.card,
  },
  retry: {
    alignSelf: "stretch",
  },
  message: {
    fontFamily: Fonts.bodyBold,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
    textAlign: "center",
  },
});
