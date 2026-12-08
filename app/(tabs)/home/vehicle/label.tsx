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
import {
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  Spacing,
} from "@/src/constants/Styles";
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
import { formatDate, formatKm } from "@/src/utils/format";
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
    defaultValues: {
      mileage: 0,
      brand: "",
      composition: "",
      viscosity: "",
      packageType: "",
      selectedTypes: [],
    },
  });
  const { errors } = formState;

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

  const modelText = vehicle
    ? `${vehicle.model} ${vehicle.year}`.trim()
    : "Modelo não informado";

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.plateBadge}>
          <Text style={styles.plateBadgeText}>{licensePlate}</Text>
        </View>
        <Text style={styles.modelText}>{modelText}</Text>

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

        <Text style={styles.sectionTitle}>Óleo</Text>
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

        <View style={styles.metaRow}>
          <View style={styles.metaBox}>
            <Text style={styles.fieldLabel}>Loja</Text>
            <Text style={styles.metaValue}>{employee?.companyName ?? "—"}</Text>
          </View>
          <View style={styles.metaBox}>
            <Text style={styles.fieldLabel}>Funcionário</Text>
            <Text style={styles.metaValue}>{employee?.name ?? "—"}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Itens trocados</Text>
        <View style={styles.itemsList}>
          {MAINTENANCE_TYPE_OPTIONS.map((option) => {
            const isOn = selectedTypes.includes(option.value);
            return (
              <View key={option.value} style={styles.itemRow}>
                <Text style={styles.itemLabel}>{option.label}</Text>
                <Switch
                  value={isOn}
                  onValueChange={() => toggleType(option.value)}
                  trackColor={{ false: Colors.border, true: Colors.primary }}
                  thumbColor={Colors.cardBg}
                  ios_backgroundColor={Colors.border}
                />
              </View>
            );
          })}
        </View>

        {!!errors.selectedTypes && (
          <Text style={styles.errorText}>{errors.selectedTypes.message}</Text>
        )}

        {selectedTypes.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Próxima troca</Text>
            <View style={styles.nextChangeCard}>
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
                O que vencer primeiro (data ou KM).
              </Text>
            </View>
          </>
        )}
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
  nextChangeCard: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  nextChangeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  nextChangeLabel: {
    flex: 1,
    fontFamily: Fonts.bodyMedium,
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
  },
  nextChangeValue: {
    fontFamily: Fonts.headingSemibold,
    fontSize: FontSizes.sm,
    color: Colors.badgeDark,
  },
  nextChangeHint: {
    fontFamily: Fonts.body,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  plateBadge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  plateBadgeText: {
    fontFamily: Fonts.heading,
    fontSize: FontSizes.lg,
    letterSpacing: 2,
    color: Colors.badgeDark,
  },
  modelText: {
    fontFamily: Fonts.headingSemibold,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: FontSizes.md,
    color: Colors.badgeDark,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  fieldLabel: {
    fontFamily: Fonts.bodySemibold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  mileageField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    minHeight: 52,
  },
  fieldError: {
    borderColor: Colors.error,
  },
  mileageInput: {
    flex: 1,
    fontFamily: Fonts.heading,
    fontSize: FontSizes.xl,
    color: Colors.badgeDark,
    paddingVertical: Spacing.sm,
  },
  mileageSuffix: {
    fontFamily: Fonts.bodySemibold,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  selectGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  metaRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  metaBox: {
    flex: 1,
  },
  metaValue: {
    fontFamily: Fonts.bodySemibold,
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  itemsList: {
    gap: Spacing.sm,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.cardBg,
  },
  itemLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  errorText: {
    fontFamily: Fonts.body,
    color: Colors.error,
    fontSize: FontSizes.sm,
    marginTop: Spacing.xs,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: Spacing.md,
  },
});
