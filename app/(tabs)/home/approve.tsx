import React, { useEffect, useState } from "react";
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
import {
  normalizePlate,
  useApproveRegistration,
  useVehicleByLicensePlate,
} from "@/src/api/hooks/useVehicles";
import type { UpdateVehicleParams } from "@/src/api/services/vehiclesService";
import { maskCpf } from "@/src/utils/format";
import { Button } from "@/components/ui/Button";
import { CheckMarkIcon, LockIcon } from "@/components/ui/Icons";
import { LoadingState } from "@/components/ui/LoadingState";
import { PlateHeader } from "@/components/ui/PlateHeader";

const PLATE_PATTERN = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;

/**
 * P07 Aprovar cliente: placa com cadastro pendente. O funcionário confere os
 * dados do cliente (só consulta), corrige o carro se preciso e aprova. Só os
 * campos alterados vão no PUT /vehicles (parcial).
 */
export default function ApproveCustomerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ licensePlate?: string }>();
  const licensePlate = params.licensePlate ?? "";

  const { data: vehicle, isLoading, error, refetch } = useVehicleByLicensePlate(licensePlate);
  const { data: customer } = useCustomerById(vehicle?.customerId ?? "");
  const { mutateAsync: approve, isPending } = useApproveRegistration();

  const [plate, setPlate] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");

  useEffect(() => {
    if (!vehicle) return;
    setPlate(normalizePlate(vehicle.licensePlate));
    setBrand(vehicle.brand ?? "");
    setModel(vehicle.model ?? "");
    setYear(vehicle.year ? String(vehicle.year) : "");
  }, [vehicle]);

  const handleApprove = async () => {
    if (!vehicle) return;
    const yearNumber = Number(year);
    const maxYear = new Date().getFullYear() + 1;
    const problems = [
      !PLATE_PATTERN.test(plate) && "Placa nos formatos ABC1234 ou ABC1D23",
      !brand.trim() && "Fabricante",
      !model.trim() && "Modelo",
      !(yearNumber >= 1950 && yearNumber <= maxYear) && `Ano entre 1950 e ${maxYear}`,
    ].filter((p): p is string => !!p);
    if (problems.length > 0) {
      Alert.alert("Confira o carro", problems.map((p) => `• ${p}`).join("\n"));
      return;
    }

    const changes: UpdateVehicleParams = {};
    if (plate !== normalizePlate(vehicle.licensePlate)) changes.licensePlate = plate;
    if (brand.trim() !== (vehicle.brand ?? "")) changes.brand = brand.trim();
    if (model.trim() !== (vehicle.model ?? "")) changes.model = model.trim();
    if (yearNumber !== vehicle.year) changes.year = yearNumber;

    try {
      await approve({ vehicle, changes });
      router.replace({
        pathname: "/home/customer-info",
        params: { licensePlate: plate },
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

          <View style={[styles.card, styles.carCard]}>
            <View style={[styles.cardTitleRow, styles.spaceBetween]}>
              <Text style={[styles.cardTitle, { color: Colors.primary }]}>CARRO</Text>
              <Text style={styles.cardNote}>pode corrigir</Text>
            </View>
            <Field
              label="Placa"
              value={plate}
              onChangeText={(text) => setPlate(normalizePlate(text))}
              autoCapitalize="characters"
              maxLength={7}
              inputStyle={styles.plateValue}
            />
            <View style={styles.twoColumns}>
              <Field label="Fabricante" value={brand} onChangeText={setBrand} />
              <Field label="Modelo" value={model} onChangeText={setModel} />
            </View>
            <View style={styles.halfWidth}>
              <Field
                label="Ano"
                value={year}
                onChangeText={(text) => setYear(text.replace(/\D/g, "").slice(0, 4))}
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>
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

function Field({
  label,
  inputStyle,
  ...inputProps
}: React.ComponentProps<typeof TextInput> & {
  label: string;
  inputStyle?: React.ComponentProps<typeof TextInput>["style"];
}) {
  const id = `approve-${label}`;
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel} nativeID={id}>
        {label}
      </Text>
      <TextInput
        style={[styles.input, inputStyle]}
        accessibilityLabelledBy={id}
        autoCorrect={false}
        placeholderTextColor={Colors.textLight}
        {...inputProps}
      />
    </View>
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
