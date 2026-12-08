import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { BackIcon } from "./Icons";
import { Plate } from "./Plate";

/**
 * Topo das telas da placa (P03, P06, P07, P10): voltar à esquerda e a placa
 * pequena ao centro. `onBack` substitui o voltar padrão.
 */
export function PlateHeader({
  plate,
  onBack,
  backLabel = "Voltar",
}: {
  plate: string;
  onBack?: () => void;
  backLabel?: string;
}) {
  const router = useRouter();
  return (
    <View style={styles.row}>
      <BackButton label={backLabel} onPress={onBack ?? (() => router.back())} />
      <Plate plate={plate} small />
      <View style={styles.side} />
    </View>
  );
}

export function BackButton({
  onPress,
  label = "Voltar",
}: {
  onPress: () => void;
  label?: string;
}) {
  return (
    <TouchableOpacity
      style={styles.side}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
    >
      <BackIcon />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  side: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
