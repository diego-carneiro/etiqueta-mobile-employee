import React from "react";
import { SafeScreen } from "@/components/ui/SafeScreen";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import { getApiErrorMessage } from "@/src/api/errors";
import { useCustomerById } from "@/src/api/hooks/useCustomer";
import { useApproveRegistration, useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import { maskCpf } from "@/src/utils/format";
import { Button } from "@/components/ui/Button";
import { CheckMarkIcon, LockIcon } from "@/components/ui/Icons";
import { LoadingState } from "@/components/ui/LoadingState";
import { PlateHeader } from "@/components/ui/PlateHeader";

/**
 * P07 Aprovar cliente: placa com cadastro pendente. O funcionário confere os
 * dados e aprova; quem corrige o carro é o próprio cliente no app dele (o
 * backend só deixa Cliente/Admin editar o veículo).
 */
export default function ApproveCustomerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ licensePlate?: string }>();
  const licensePlate = params.licensePlate ?? "";

  const { data: vehicle, isLoading, error, refetch } = useVehicleByLicensePlate(licensePlate);
  const { data: customer } = useCustomerById(vehicle?.customerId ?? "");
  const { mutateAsync: approve, isPending } = useApproveRegistration();

  const handleApprove = async () => {
    if (!vehicle) return;
    try {
      await approve(vehicle);
      router.replace({
        pathname: "/home/customer-info",
        params: { licensePlate: vehicle.licensePlate },
      });
    } catch (approveError) {
      Alert.alert(
        "Não foi possível aprovar",
        getApiErrorMessage(approveError, "Tente de novo em instantes."),
      );
    }
  };

  if (error && !vehicle) {
    return (
      <LoadingState
        message={getApiErrorMessage(error, "Não foi possível carregar o cadastro.")}
        onRetry={() => refetch()}
      />
    );
  }

  if (isLoading || !vehicle) {
    return <LoadingState message="Carregando cadastro..." />;
  }

  const customerRows = [
    { label: "Nome", value: customer?.name ?? "…" },
    { label: "CPF", value: maskCpf(customer?.taxId) },
    { label: "Celular", value: customer?.phoneNumber || "—" },
    {
      label: "Cidade",
      value: customer?.address
        ? [customer.address.city, customer.address.state].filter(Boolean).join(" · ")
        : "—",
    },
  ];

  const carRows = [
    { label: "Placa", value: vehicle.licensePlate },
    { label: "Fabricante", value: vehicle.brand || "—" },
    { label: "Modelo", value: vehicle.model || "—" },
    { label: "Ano", value: vehicle.year ? String(vehicle.year) : "—" },
  ];

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: 12 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <PlateHeader plate={vehicle.licensePlate} backLabel="Voltar para a busca" />

          <View style={styles.titleBlock}>
            <View style={styles.pendingTag}>
              <Text style={styles.pendingText}>CADASTRO PENDENTE</Text>
            </View>
            <Text style={styles.h1}>Aprovar cliente</Text>
          </View>

          <View style={[styles.card, styles.customerCard]}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>CLIENTE</Text>
              <View style={styles.readOnly}>
                <LockIcon size={14} color={Colors.textSecondary} strokeWidth={2.4} />
                <Text style={styles.cardNote}>só consulta</Text>
              </View>
            </View>
            {customerRows.map((row) => (
              <View key={row.label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{row.label}</Text>
                <Text style={styles.infoValue}>{row.value}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.card, styles.customerCard]}>
            <View style={styles.cardTitleRow}>
              <Text style={[styles.cardTitle, { color: Colors.primary }]}>CARRO</Text>
              <View style={styles.readOnly}>
                <LockIcon size={14} color={Colors.textSecondary} strokeWidth={2.4} />
                <Text style={styles.cardNote}>o cliente corrige no app</Text>
              </View>
            </View>
            {carRows.map((row) => (
              <View key={row.label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{row.label}</Text>
                <Text style={[styles.infoValue, row.label === "Placa" && styles.plateValue]}>
                  {row.value}
                </Text>
              </View>
            ))}
          </View>

          <Button
            title="Aprovar cliente"
            icon={<CheckMarkIcon size={20} color="#FFFFFF" />}
            onPress={handleApprove}
            loading={isPending}
            style={styles.approveButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 12,
  },
  titleBlock: {
    gap: 8,
    alignItems: "flex-start",
  },
  pendingTag: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 999,
    backgroundColor: Colors.badgeDark,
  },
  pendingText: {
    fontFamily: Fonts.heading,
    fontSize: 11,
    letterSpacing: 1.76,
    color: Colors.onDark,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 26,
    lineHeight: 28,
    textTransform: "uppercase",
    color: Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
  },
  customerCard: {
    paddingVertical: 12,
  },
  carCard: {
    paddingVertical: 14,
    gap: 10,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  spaceBetween: {
    justifyContent: "space-between",
    marginBottom: 0,
  },
  cardTitle: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    letterSpacing: 3.6,
    color: Colors.textSecondary,
  },
  readOnly: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cardNote: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  infoLabel: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  infoValue: {
    flexShrink: 1,
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.textPrimary,
    textAlign: "right",
  },
  twoColumns: {
    flexDirection: "row",
    gap: 10,
  },
  halfWidth: {
    width: "50%",
    flexDirection: "row",
  },
  field: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  fieldLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.textPrimary,
    backgroundColor: Colors.cardBg,
  },
  plateValue: {
    fontFamily: Fonts.heading,
    letterSpacing: 1.9,
  },
  approveButton: {
    marginTop: "auto",
  },
});
