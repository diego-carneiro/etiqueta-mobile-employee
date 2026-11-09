import React from "react";
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import {
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  Spacing,
} from "@/src/constants/Styles";

// Padrão do manual: principal azul, secundário com contorno azul,
// vermelho (danger) só para a confirmação de "Sair".
export type ButtonVariant = "primary" | "secondary" | "danger";

const DANGER = "#DC2626";

type Props = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  style,
}: Props) {
  const isInactive = disabled || loading;
  const textColor = variant === "secondary" ? Colors.primary : Colors.cardBg;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isInactive}
      activeOpacity={0.85}
      style={[
        styles.base,
        styles[variant],
        // Desabilitado sem carregar: esmaece. Carregando: mantém a cor cheia
        // (evita o "roxo claro" do azul com opacidade).
        disabled && !loading && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.text, { color: textColor }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: {
    backgroundColor: Colors.primary,
  },
  secondary: {
    backgroundColor: Colors.cardBg,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  danger: {
    backgroundColor: DANGER,
  },
  disabled: {
    opacity: 0.45,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  text: {
    fontFamily: Fonts.bodyBold,
    fontSize: FontSizes.md,
  },
});
