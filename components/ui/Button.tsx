import React from "react";
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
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

// Novo visual: pílula em Oxanium. Principal azul, secundário com contorno
// azul, escuro (preto da marca) para "Sair do perfil" e vermelho (danger)
// só para a confirmação de saída.
export type ButtonVariant = "primary" | "secondary" | "dark" | "danger";

type Props = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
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
          <Text style={[styles.text, { color: textColor }, textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    borderRadius: BorderRadius.full,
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
  dark: {
    backgroundColor: Colors.badgeDark,
  },
  danger: {
    backgroundColor: Colors.error,
  },
  disabled: {
    opacity: 0.45,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  text: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    letterSpacing: 0.7,
  },
});
