import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors, Fonts } from "@/src/constants/Styles";

type Props = {
  plate?: string;
  /** Pequena (150 px) para listas e cartões; grande (300 px) para destaque. */
  small?: boolean;
  /** Placa vazia (placeholder): letras em cinza. */
  empty?: boolean;
  /** Ocupa toda a largura disponível (campo de busca do P02). */
  fullWidth?: boolean;
  /** Substitui o texto da placa (ex.: um TextInput para digitar). */
  children?: React.ReactNode;
};

/** Placa Mercosul do novo visual: faixa azul "BRASIL" e contorno preto. */
export function Plate({
  plate = "",
  small = false,
  empty = false,
  fullWidth = false,
  children,
}: Props) {
  const size = small ? SMALL : LARGE;
  return (
    <View
      style={[styles.plate, fullWidth ? styles.fullWidth : { width: size.width }]}
      accessibilityRole="image"
      accessibilityLabel={`Placa ${plate}`}
    >
      <View style={styles.band}>
        <Text style={[styles.bandText, { fontSize: size.band }]}>BRASIL</Text>
      </View>
      <View style={[styles.body, { paddingVertical: size.padV }]}>
        {children ?? (
          <Text
            style={[
              styles.plateText,
              { fontSize: size.font, color: empty ? Colors.inputBorder : Colors.badgeDark },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {plate}
          </Text>
        )}
      </View>
    </View>
  );
}

const SMALL = { width: 150, band: 8, font: 22, padV: 2 };
const LARGE = { width: 300, band: 11, font: 42, padV: 6 };

/** Estilo do texto da placa de busca (P02), para um TextInput dentro da placa. */
export const plateInputTextStyle = {
  fontFamily: Fonts.display,
  fontSize: 40,
  letterSpacing: 5.6,
  color: Colors.badgeDark,
  textAlign: "center" as const,
};

const styles = StyleSheet.create({
  plate: {
    alignSelf: "center",
    borderWidth: 3,
    borderColor: Colors.badgeDark,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: Colors.cardBg,
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  band: {
    backgroundColor: Colors.primary,
    borderBottomWidth: 3,
    borderBottomColor: Colors.badgeDark,
    alignItems: "center",
    paddingTop: 3,
    paddingBottom: 2,
  },
  bandText: {
    color: "#FFFFFF",
    fontFamily: Fonts.heading,
    letterSpacing: 4,
  },
  body: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  plateText: {
    fontFamily: Fonts.display,
    letterSpacing: 3,
  },
});
