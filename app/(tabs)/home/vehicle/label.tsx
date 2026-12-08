import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BorderRadius, Colors, Fonts, Spacing } from "@/src/constants/Styles";
import { MAINTENANCE_TYPE_OPTIONS } from "@/src/constants/maintenanceTypes";
import { authStorage } from "@/src/api/authStorage";
import { getApiErrorMessage } from "@/src/api/errors";
import { useEmployeeById } from "@/src/api/hooks/useEmployee";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import {
  useBrands,
  useCompositions,
  useNextChangePolicies,
  usePackageTypes,
  useViscosities,
} from "@/src/api/hooks/useCatalogs";
import { useCreateLabel } from "@/src/api/hooks/useLabels";
import { formatDate, formatKm, formatVehicleName } from "@/src/utils/format";
import { MOCK_LABEL_FORM, MOCK_MODE } from "@/src/mock/config";
import { Card, SectionLabel } from "@/components/ui/Brand";
import { Plate } from "@/components/ui/Plate";
import { LoadingState } from "@/components/ui/LoadingState";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";

const formSchema = z.object({
  mileage: z.coerce
    .number()
    .int()
    .positive("Informe o KM atual"),
  brand: z.string().min(1, "Selecione a marca"),
  composition: z.string().min(1, "Selecione o tipo"),
  viscosity: z.string().min(1, "Selecione a viscosidade"),
  packageType: z.string().min(1, "Selecione a embalagem"),
  selectedTypes: z.array(z.number()).min(1, "Selecione ao menos um item"),
});

type FormInput = z.input<typeof formSchema>;
type FormValues = z.infer<typeof formSchema>;

const FIELD_ORDER: (keyof FormValues)[] = [
  "mileage",
  "brand",
  "composition",
  "viscosity",
  "packageType",
  "selectedTypes",
];

const addMonths = (months: number) => {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString();
};

/** Evita uma consulta da política de troca a cada dígito do KM. */
const useDebouncedValue = <T,>(value: T, delayMs = 500) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
};

const formatMileageInput = (value: number) =>
  value ? formatKm(value).replace(" km", "") : "";

export default function LabelScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    vehicleId?: string;
    licensePlate?: string;
  }>();

  const vehicleId = params.vehicleId ?? "";
  const licensePlate = params.licensePlate ?? "";

  const [employeeId, setEmployeeId] = useState("");
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  useEffect(() => {
    authStorage
      .getUserId()
      .then((id) => setEmployeeId(id ?? ""))
      .finally(() => setIsLoadingUser(false));
  }, []);

  const { data: employee, isLoading: isLoadingEmployee } =
    useEmployeeById(employeeId);
  // Mesma fonte do Painel, para o modelo exibido ser igual nas duas telas.
  const { data: vehicle } = useVehicleByLicensePlate(licensePlate);

  const { control, handleSubmit, watch, setValue, formState } = useForm<
    FormInput,
    any,
    FormValues
  >({
    resolver: zodResolver(formSchema),
    // Modo mock: o formulário já vem preenchido para salvar direto.
    defaultValues: MOCK_MODE
      ? {
          mileage: 0,
          brand: MOCK_LABEL_FORM.brand,
          composition: MOCK_LABEL_FORM.composition,
          viscosity: MOCK_LABEL_FORM.viscosity,
          packageType: MOCK_LABEL_FORM.packageType,
          selectedTypes: MOCK_LABEL_FORM.selectedTypes,
        }
      : {
          mileage: 0,
          brand: "",
          composition: "",
          viscosity: "",
          packageType: "",
          selectedTypes: [],
        },
  });
  const { errors } = formState;

  // Modo mock: KM atual = último KM do veículo + uma troca.
  useEffect(() => {
    if (!MOCK_MODE || !vehicle) return;
    if (Number(watch("mileage")) > 0) return;
    setValue(
      "mileage",
      (vehicle.currentMileage ?? 0) + MOCK_LABEL_FORM.mileageIncrement,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle]);

  const selectedBrand = watch("brand");
  const selectedComposition = watch("composition");
  const selectedViscosity = watch("viscosity");
  const selectedPackageType = watch("packageType");
  const selectedTypes = watch("selectedTypes");

  const { data: brands, isLoading: isLoadingBrands } = useBrands();
  const { data: compositions, isLoading: isLoadingCompositions } =
    useCompositions(selectedBrand || undefined);
  const { data: viscosities, isLoading: isLoadingViscosities } =
    useViscosities(selectedComposition || undefined);
  const { data: packageTypes, isLoading: isLoadingPackageTypes } =
    usePackageTypes();

  const debouncedMileage = useDebouncedValue(Number(watch("mileage")) || 0);
  const nextChangeQueries = useNextChangePolicies(
    selectedTypes,
    debouncedMileage,
    selectedComposition || undefined,
  );

  const { mutateAsync: createLabelMutation, isPending: isSaving } =
    useCreateLabel();

  const toggleType = (value: number) => {
    const next = selectedTypes.includes(value)
      ? selectedTypes.filter((v) => v !== value)
      : [...selectedTypes, value];
    setValue("selectedTypes", next, { shouldValidate: formState.isSubmitted });
  };

  const onInvalid = (formErrors: FieldErrors<FormInput>) => {
    const messages = FIELD_ORDER.map((field) => formErrors[field]?.message)
      .filter((m): m is string => !!m)
      .map((m) => `• ${m}`);
    Alert.alert("Campos faltando", messages.join("\n"));
  };

  const onSubmit = async (values: FormValues) => {
    if (!employee?.companyId) {
      Alert.alert(
        "Erro ao salvar",
        "Não foi possível identificar a loja do funcionário. Saia e entre novamente.",
      );
      return;
    }
    if (!vehicleId) {
      Alert.alert(
        "Erro ao salvar",
        "Veículo não identificado. Volte e busque a placa novamente.",
      );
      return;
    }

    try {
      await createLabelMutation({
        vehicleId,
        licensePlate,
        params: {
          companyId: employee.companyId,
          employeeId,
          mileage: values.mileage,
          itemsApplied: values.selectedTypes.map((maintenanceType) => ({
            maintenanceType,
            brand: values.brand,
            composition: values.composition,
            viscosity: values.viscosity,
            type: values.packageType,
          })),
        },
      });

      Alert.alert("Etiqueta registrada", "A etiqueta foi registrada com sucesso.");
      router.back();
    } catch (error: any) {
      console.log("[Label] erro ao salvar:", {
        status: error?.response?.status,
        data: error?.response?.data,
        code: error?.code,
      });
      Alert.alert(
        "Erro ao salvar",
        getApiErrorMessage(error, "Não foi possível salvar a etiqueta."),
      );
    }
  };

  if (isLoadingUser || (!!employeeId && isLoadingEmployee)) {
    return (
      <LoadingState message="Carregando formulário..." />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.vehicleCard}>
          <Plate plate={licensePlate} small />
          <Text style={styles.vehicleName}>
            {formatVehicleName(vehicle) || "Modelo não informado"}
          </Text>
        </Card>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>KM atual</Text>
          <Controller
            control={control}
            name="mileage"
            render={({ field }) => (
              <View
                style={[styles.mileageField, !!errors.mileage && styles.fieldError]}
              >
                <TextInput
                  style={styles.mileageInput}
                  placeholder="0"
                  placeholderTextColor={Colors.textLight}
                  keyboardType="number-pad"
                  autoComplete="off"
                  importantForAutofill="no"
                  accessibilityLabel="KM atual"
                  value={formatMileageInput(Number(field.value) || 0)}
                  onChangeText={(text) =>
                    field.onChange(Number(text.replace(/\D/g, "")) || 0)
                  }
                  maxLength={9}
                />
                <Text style={styles.mileageSuffix}>km</Text>
              </View>
            )}
          />
          {!!errors.mileage && (
            <Text style={styles.errorText}>{errors.mileage.message}</Text>
          )}
        </View>

        <SectionLabel style={styles.sectionLabel}>ÓLEO</SectionLabel>
        <View style={styles.selectGrid}>
          <SelectField
            label="Marca"
            value={selectedBrand}
            options={(brands ?? []).map((b) => b.name)}
            loading={isLoadingBrands}
            error={errors.brand?.message}
            onSelect={(value) => {
              if (value === selectedBrand) return;
              setValue("brand", value, { shouldValidate: formState.isSubmitted });
              setValue("composition", "");
              setValue("viscosity", "");
            }}
          />
          <SelectField
            label="Tipo"
            value={selectedComposition}
            options={(compositions ?? []).map((c) => c.name)}
            loading={isLoadingCompositions}
            disabled={!selectedBrand}
            error={errors.composition?.message}
            onSelect={(value) => {
              if (value === selectedComposition) return;
              setValue("composition", value, {
                shouldValidate: formState.isSubmitted,
              });
              setValue("viscosity", "");
            }}
          />
          <SelectField
            label="Viscosidade"
            value={selectedViscosity}
            options={(viscosities ?? []).map((v) => v.name)}
            loading={isLoadingViscosities}
            disabled={!selectedComposition}
            error={errors.viscosity?.message}
            onSelect={(value) =>
              setValue("viscosity", value, {
                shouldValidate: formState.isSubmitted,
              })
            }
          />
          <SelectField
            label="Embalagem"
            value={selectedPackageType}
            options={(packageTypes ?? []).map((p) => p.name)}
            loading={isLoadingPackageTypes}
            error={errors.packageType?.message}
            onSelect={(value) =>
              setValue("packageType", value, {
                shouldValidate: formState.isSubmitted,
              })
            }
          />
        </View>

        <SectionLabel style={styles.sectionLabel}>ITENS TROCADOS</SectionLabel>
        <Card style={styles.itemsList}>
          {MAINTENANCE_TYPE_OPTIONS.map((option, index) => {
            const isOn = selectedTypes.includes(option.value);
            return (
              <View
                key={option.value}
                style={[styles.itemRow, index > 0 && styles.itemRowBorder]}
              >
                <Text style={styles.itemLabel}>{option.label}</Text>
                <Switch
                  value={isOn}
                  onValueChange={() => toggleType(option.value)}
                  trackColor={{ false: Colors.border, true: Colors.primary }}
                  thumbColor={Colors.cardBg}
                  ios_backgroundColor={Colors.border}
                  accessibilityLabel={option.label}
                />
              </View>
            );
          })}
        </Card>
        {!!errors.selectedTypes && (
          <Text style={styles.errorText}>{errors.selectedTypes.message}</Text>
        )}

        {selectedTypes.length > 0 && (
          <>
            <SectionLabel style={styles.sectionLabel}>PRÓXIMA TROCA</SectionLabel>
            <Card style={styles.nextChangeCard}>
              {debouncedMileage <= 0 ? (
                <Text style={styles.nextChangeHint}>
                  Informe o KM atual para calcular a próxima troca.
                </Text>
              ) : (
                MAINTENANCE_TYPE_OPTIONS.filter((option) =>
                  selectedTypes.includes(option.value),
                ).map((option) => {
                  const query =
                    nextChangeQueries[selectedTypes.indexOf(option.value)];
                  const policy = query?.data;
                  return (
                    <View key={option.value} style={styles.nextChangeRow}>
                      <Text style={styles.nextChangeLabel}>{option.label}</Text>
                      <Text style={styles.nextChangeValue}>
                        {policy
                          ? `${formatDate(addMonths(policy.intervalMonths))} ou ${formatKm(policy.suggestedAbsoluteNextChangeInKm)}`
                          : query?.isError
                            ? "Indisponível"
                            : "Calculando..."}
                      </Text>
                    </View>
                  );
                })
              )}
              <Text style={styles.nextChangeHint}>
                O que chegar antes (data ou KM).
              </Text>
            </Card>
          </>
        )}

        <Card style={styles.factsCard}>
          <View style={styles.fact}>
            <SectionLabel style={styles.factLabel}>LOJA</SectionLabel>
            <Text style={styles.factValue}>{employee?.companyName ?? "—"}</Text>
          </View>
          <View style={styles.factDivider} />
          <View style={styles.fact}>
            <SectionLabel style={styles.factLabel}>FUNCIONÁRIO</SectionLabel>
            <Text style={styles.factValue}>{employee?.name ?? "—"}</Text>
          </View>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Salvar etiqueta"
          onPress={handleSubmit(onSubmit, onInvalid)}
          loading={isSaving}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: 12,
  },
  vehicleCard: {
    padding: 16,
    alignItems: "center",
    gap: 10,
  },
  vehicleName: {
    fontFamily: Fonts.bodyExtraBold,
    fontSize: 17,
    color: Colors.textPrimary,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  mileageField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 16,
    height: 54,
  },
  fieldError: {
    borderColor: Colors.error,
  },
  mileageInput: {
    flex: 1,
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: 0.5,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  mileageSuffix: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  sectionLabel: {
    marginTop: Spacing.sm,
  },
  selectGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  itemsList: {
    borderRadius: 20,
    overflow: "hidden",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 52,
    paddingHorizontal: 16,
  },
  itemRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  itemLabel: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  nextChangeCard: {
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  nextChangeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  nextChangeLabel: {
    flex: 1,
    fontFamily: Fonts.bodySemibold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  nextChangeValue: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  nextChangeHint: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  factsCard: {
    flexDirection: "row",
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: Spacing.sm,
  },
  fact: {
    flex: 1,
    gap: 4,
  },
  factDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 14,
  },
  factLabel: {
    fontSize: 10,
    letterSpacing: 2,
  },
  factValue: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  errorText: {
    fontFamily: Fonts.bodySemibold,
    color: Colors.error,
    fontSize: 13,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
});
