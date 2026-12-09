import React from "react";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import { Button } from "@/components/ui/Button";
import { CheckMarkIcon } from "@/components/ui/Icons";
import { Plate } from "@/components/ui/Plate";

/** P05 Etiqueta salva. */
export default function LabelSavedScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    licensePlate?: string;
    customerName?: string;
    registered?: string;
    oil?: string;
    items?: string;
    km?: string;
    next?: string;
  }>();

  const registered = params.registered === "1";
  const message = registered
    ? `${params.customerName ? `O ${params.customerName}` : "O cliente"} já vê esta troca no app dele, com o nome da sua loja.`
    : "A troca fica guardada na placa e aparece quando o motorista se cadastrar.";

  const rows = [
    { label: "Óleo", value: params.oil },
    { label: "Trocado", value: params.items },
    { label: "Km", value: params.km },
    { label: "Próxima troca", value: params.next },
  ];

  return (
    <SafeScreen>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingTop: 56 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.check} accessibilityRole="image" accessibilityLabel="Salva">
          <CheckMarkIcon size={44} color={Colors.success} />
        </View>
        <Text style={styles.h1} accessibilityRole="header">
          Etiqueta salva
        </Text>
        <Text style={styles.message}>{message}</Text>
        <Plate plate={params.licensePlate ?? ""} small />

        <View style={styles.summary}>
          {rows.map((row, index) => (
            <View key={row.label} style={[styles.row, index < rows.length - 1 && styles.rowBorder]}>
              <Text style={styles.rowLabel}>{row.label}</Text>
              <Text style={styles.rowValue}>{row.value || "—"}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Button title="Buscar outra placa" onPress={() => router.dismissAll()} />
          {registered && (
            <Button title="Ver este carro" variant="secondary" onPress={() => router.back()} />
          )}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 20,
    alignItems: "center",
    gap: 18,
  },
  check: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.badgeDark,
    alignItems: "center",
    justifyContent: "center",
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 30,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  message: {
    maxWidth: 300,
    fontFamily: Fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  summary: {
    alignSelf: "stretch",
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 18,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowLabel: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  rowValue: {
    flexShrink: 1,
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
    textAlign: "right",
  },
  actions: {
    alignSelf: "stretch",
    marginTop: "auto",
    gap: 10,
  },
});
