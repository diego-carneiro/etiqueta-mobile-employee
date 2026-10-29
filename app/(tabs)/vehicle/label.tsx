import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Shadows,
  Spacing,
} from "@/src/constants/Styles";
import { MAINTENANCE_TYPE_OPTIONS } from "@/src/constants/maintenanceTypes";
import { authStorage } from "@/src/api/authStorage";
import { useEmployeeById } from "@/src/api/hooks/useEmployee";
import {
  useBrands,
  useCompositions,
  usePackageTypes,
  useViscosities,
} from "@/src/api/hooks/useCatalogs";
import {
  useCreateLabel,
  useLabelCanEdit,
  useLabelsByVehicleId,
} from "@/src/api/hooks/useLabels";
import type { Label } from "@/src/api/services/labelsService";

const formSchema = z.object({
  mileage: z.coerce.number().int().nonnegative("Informe o KM atual"),
  brand: z.string().min(1, "Selecione a marca"),
  composition: z.string().min(1, "Selecione a composição"),
  viscosity: z.string().min(1, "Selecione a viscosidade"),
  packageType: z.string().min(1, "Selecione a embalagem"),
  selectedTypes: z.array(z.number()).min(1, "Selecione ao menos um item"),
});

type FormValues = z.infer<typeof formSchema>;

const findExistingLabel = (labels: Label[] | undefined, labelId: string) =>
  labels?.find((label) => label.id === labelId);

export default function LabelScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    vehicleId?: string;
    licensePlate?: string;
    model?: string;
    labelId?: string;
  }>();

  const vehicleId = params.vehicleId ?? "";
  const licensePlate = params.licensePlate ?? "";
  const model = params.model ?? "Modelo não informado";
  const labelId = params.labelId ?? "";
  const isEditingExisting = !!labelId;

  const [employeeId, setEmployeeId] = useState("");
  useEffect(() => {
    authStorage.getUserId().then((id) => setEmployeeId(id ?? ""));
  }, []);

  const { data: employee } = useEmployeeById(employeeId);
  const { data: vehicleLabels, isFetching: isFetchingLabels } =
    useLabelsByVehicleId(vehicleId);
  const { data: canEdit, isFetching: isFetchingCanEdit } = useLabelCanEdit(
    isEditingExisting ? labelId : "",
  );

  const existingLabel = isEditingExisting
    ? findExistingLabel(vehicleLabels, labelId)
    : undefined;

  const readOnly = isEditingExisting && canEdit === false;

  const { control, handleSubmit, watch, setValue, formState } = useForm<
    z.input<typeof formSchema>,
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

  useEffect(() => {
    if (!existingLabel) return;

    const firstItem = existingLabel.itemsApplied?.[0];
    const matchedTypes = MAINTENANCE_TYPE_OPTIONS.filter((option) =>
      existingLabel.itemsApplied?.some(
        (item) =>
          item.maintenanceTypeName?.toLowerCase() ===
          option.label.toLowerCase(),
      ),
    ).map((option) => option.value);

    setValue("mileage", existingLabel.mileage);
    setValue("brand", firstItem?.brand ?? "");
    setValue("composition", firstItem?.composition ?? "");
    setValue("viscosity", firstItem?.viscosity ?? "");
    setValue("packageType", firstItem?.packageType ?? "");
    setValue("selectedTypes", matchedTypes);
  }, [existingLabel, setValue]);

  const selectedBrand = watch("brand");
  const selectedComposition = watch("composition");
  const selectedTypes = watch("selectedTypes");

  const { data: brands, isLoading: isLoadingBrands } = useBrands();
  const { data: compositions, isLoading: isLoadingCompositions } =
    useCompositions(selectedBrand || undefined);
  const { data: viscosities, isLoading: isLoadingViscosities } =
    useViscosities(selectedComposition || undefined);
  const { data: packageTypes, isLoading: isLoadingPackageTypes } =
    usePackageTypes();

  const { mutateAsync: createLabelMutation, isPending: isSaving } =
    useCreateLabel();

  const toggleType = (value: number) => {
    const next = selectedTypes.includes(value)
      ? selectedTypes.filter((v) => v !== value)
      : [...selectedTypes, value];
    setValue("selectedTypes", next);
  };

  const onSubmit = async (values: FormValues) => {
    if (!employee) {
      Alert.alert("Erro", "Não foi possível identificar a loja do funcionário.");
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

      Alert.alert("Etiqueta salva", "A etiqueta foi registrada com sucesso.");
      router.back();
    } catch (error: any) {
      const message =
        error?.response?.data?.message ?? "Não foi possível salvar a etiqueta.";
      Alert.alert("Erro ao salvar", message);
    }
  };

  const isLoadingContext =
    (isEditingExisting && (isFetchingLabels || isFetchingCanEdit)) ||
    !employeeId;

  if (isLoadingContext) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View style={styles.plateBadge}>
            <Text style={styles.plateBadgeText}>{licensePlate}</Text>
          </View>
          {!isEditingExisting && (
            <Controller
              control={control}
              name="mileage"
              render={({ field }) => (
                <TextInput
                  style={styles.mileageInput}
                  placeholder="KM atual"
                  keyboardType="numeric"
                  value={field.value ? String(field.value) : ""}
                  onChangeText={(text) => field.onChange(Number(text) || 0)}
                  editable={!readOnly}
                />
              )}
            />
          )}
        </View>

        <Text style={styles.modelText}>{model}</Text>

        {readOnly ? (
          <View style={styles.badgeRow}>
            {[selectedBrand, selectedComposition, watch("viscosity"), watch("packageType")]
              .filter(Boolean)
              .map((value) => (
                <View key={value} style={styles.pillDark}>
                  <Text style={styles.pillDarkText}>{value}</Text>
                </View>
              ))}
          </View>
        ) : (
          <View style={styles.dropdownRow}>
            <CatalogDropdown
              label="Marca"
              value={selectedBrand}
              options={(brands ?? []).map((b) => b.name)}
              loading={isLoadingBrands}
              disabled={readOnly}
              onSelect={(value) => {
                setValue("brand", value);
              }}
            />
            <CatalogDropdown
              label="Composição"
              value={selectedComposition}
              options={(compositions ?? []).map((c) => c.name)}
              loading={isLoadingCompositions}
              disabled={readOnly}
              onSelect={(value) => setValue("composition", value)}
            />
            <CatalogDropdown
              label="Viscosidade"
              value={watch("viscosity")}
              options={(viscosities ?? []).map((v) => v.name)}
              loading={isLoadingViscosities}
              disabled={readOnly || !selectedComposition}
              onSelect={(value) => setValue("viscosity", value)}
            />
            <CatalogDropdown
              label="Embalagem"
              value={watch("packageType")}
              options={(packageTypes ?? []).map((p) => p.name)}
              loading={isLoadingPackageTypes}
              disabled={readOnly}
              onSelect={(value) => setValue("packageType", value)}
            />
          </View>
        )}

        <View style={styles.metaRow}>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>loja:</Text>
            <Text style={styles.metaValue}>{employee?.companyName ?? "—"}</Text>
          </View>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>Funcionário:</Text>
            <Text style={styles.metaValue}>{employee?.name ?? "—"}</Text>
          </View>
        </View>

        <View style={styles.itemsList}>
          {MAINTENANCE_TYPE_OPTIONS.map((option) => {
            const isOn = selectedTypes.includes(option.value);
            if (readOnly && !isOn) return null;

            return (
              <View key={option.value} style={styles.itemRow}>
                <Text style={styles.itemLabel}>{option.label}</Text>
                {readOnly ? (
                  <View style={styles.readOnlyDot} />
                ) : (
                  <Switch
                    value={isOn}
                    onValueChange={() => toggleType(option.value)}
                    trackColor={{ true: Colors.success }}
                  />
                )}
              </View>
            );
          })}
        </View>

        {formState.errors.selectedTypes && (
          <Text style={styles.errorText}>
            {formState.errors.selectedTypes.message}
          </Text>
        )}
      </ScrollView>

      {!readOnly && (
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color={Colors.cardBg} />
          ) : (
            <Text style={styles.saveButtonText}>SALVAR ETIQUETA</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

function CatalogDropdown({
  label,
  value,
  options,
  loading,
  disabled,
  onSelect,
}: {
  label: string;
  value: string;
  options: string[];
  loading: boolean;
  disabled?: boolean;
  onSelect: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.dropdownWrapper}>
      <TouchableOpacity
        style={styles.dropdownTrigger}
        onPress={() => setOpen((prev) => !prev)}
        disabled={disabled || loading}
        activeOpacity={0.7}
      >
        <Text style={styles.dropdownTriggerText}>
          {loading ? "..." : value || label}
        </Text>
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              style={styles.dropdownOption}
              onPress={() => {
                onSelect(option);
                setOpen(false);
              }}
            >
              <Text style={styles.dropdownOptionText}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 56,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  plateBadge: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  plateBadgeText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    letterSpacing: 2,
    color: Colors.textPrimary,
  },
  mileageInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minWidth: 120,
    textAlign: "center",
    backgroundColor: Colors.cardBg,
  },
  modelText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  dropdownRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  dropdownWrapper: {
    position: "relative",
  },
  dropdownTrigger: {
    backgroundColor: Colors.badgeDark,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minWidth: 90,
  },
  dropdownTriggerText: {
    color: Colors.cardBg,
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    textAlign: "center",
  },
  dropdownMenu: {
    position: "absolute",
    top: 40,
    left: 0,
    zIndex: 10,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 140,
    maxHeight: 200,
    ...Shadows.card,
  },
  dropdownOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  dropdownOptionText: {
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  pillDark: {
    backgroundColor: Colors.badgeDark,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  pillDarkText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.cardBg,
  },
  metaRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  metaBox: {
    flex: 1,
  },
  metaLabel: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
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
    paddingVertical: Spacing.sm + 2,
    backgroundColor: Colors.cardBg,
  },
  itemLabel: {
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  readOnlyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.success,
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSizes.sm,
    marginTop: Spacing.sm,
  },
  saveButton: {
    backgroundColor: Colors.success,
    margin: Spacing.lg,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    ...Shadows.button,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: Colors.cardBg,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },
});
