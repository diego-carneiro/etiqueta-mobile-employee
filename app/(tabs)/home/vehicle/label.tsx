import React, { useEffect, useMemo, useState } from "react";
import { SafeScreen } from "@/components/ui/SafeScreen";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Colors, Fonts } from "@/src/constants/Styles";
import {
  getMaintenanceTypeLabel,
  MAINTENANCE_TYPE_OPTIONS,
} from "@/src/constants/maintenanceTypes";
import { authStorage } from "@/src/api/authStorage";
import { getApiErrorMessage } from "@/src/api/errors";
import { useCustomerById } from "@/src/api/hooks/useCustomer";
import { useEmployeeById } from "@/src/api/hooks/useEmployee";
import { isNotFoundError, useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import {
  useBrands,
  useCompanyServiceIds,
  useCompositions,
  useNextChangePolicies,
  usePackageTypes,
  useViscosities,
} from "@/src/api/hooks/useCatalogs";
import { useCreateLabel } from "@/src/api/hooks/useLabels";
import {
  firstName,
  formatDate,
  formatKm,
  formatVehicleName,
  itemsSentence,
  oilSentence,
} from "@/src/utils/format";
import { sortLabelsNewestFirst } from "@/src/utils/nextChange";
import { Button } from "@/components/ui/Button";
import { Checkbox, ChoiceGroup } from "@/components/ui/Choice";
import { LoadingState } from "@/components/ui/LoadingState";
import { Plate } from "@/components/ui/Plate";
import { BackButton } from "@/components/ui/PlateHeader";
import { SelectField } from "@/components/ui/SelectField";

const OTHER_VISCOSITY = "Outra";

const formSchema = z
  .object({
    mileage: z.coerce.number().int().positive("Informe o km atual no painel"),
    brand: z.string().min(1, "Escolha a marca do óleo"),
    composition: z.string().min(1, "Escolha o tipo do óleo"),
    viscosity: z.string().min(1, "Escolha a viscosidade"),
    customViscosity: z.string(),
    packageType: z.string().min(1, "Escolha a embalagem"),
    selectedTypes: z.array(z.number()).min(1, "Marque o que foi trocado"),
  })
  .superRefine((values, ctx) => {
    if (values.viscosity === OTHER_VISCOSITY && !values.customViscosity.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["customViscosity"],
        message: "Escreva a viscosidade",
      });
    }
  });

type FormInput = z.input<typeof formSchema>;
type FormValues = z.infer<typeof formSchema>;

const FIELD_ORDER: (keyof FormValues)[] = [
  "mileage",
  "brand",
  "composition",
  "viscosity",
  "customViscosity",
  "packageType",
  "selectedTypes",
];

const addMonths = (months: number) => {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString();
};

/** Evita uma consulta da política de troca a cada dígito do km. */
const useDebouncedValue = <T,>(value: T, delayMs = 500) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
};

const digitsToNumber = (text: string) => Number(text.replace(/\D/g, "")) || 0;
const kmInput = (value: number) => (value ? formatKm(value).replace(" km", "") : "");

/** P04 Nova troca (também para placa sem cadastro, vinda do P06). */
export default function NewLabelScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ licensePlate?: string }>();
  const licensePlate = params.licensePlate ?? "";

  const [employeeId, setEmployeeId] = useState("");
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  useEffect(() => {
    authStorage
      .getUserId()
      .then((id) => setEmployeeId(id ?? ""))
      .finally(() => setIsLoadingUser(false));
  }, []);

  const { data: employee, isLoading: isLoadingEmployee } = useEmployeeById(employeeId);
  const {
    data: vehicle,
    error: vehicleError,
    isLoading: isLoadingVehicle,
    refetch: refetchVehicle,
  } = useVehicleByLicensePlate(licensePlate);
  const { data: customer } = useCustomerById(vehicle?.customerId ?? "");

  const lastLabel = useMemo(() => sortLabelsNewestFirst(vehicle?.labels)[0], [vehicle]);

  const { handleSubmit, watch, setValue, formState } = useForm<FormInput, any, FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mileage: 0,
      brand: "",
      composition: "",
      viscosity: "",
      customViscosity: "",
      packageType: "",
      selectedTypes: [],
    },
  });
  const { errors, isSubmitted } = formState;
  const validate = { shouldValidate: isSubmitted };

  const mileage = Number(watch("mileage")) || 0;
  const brand = watch("brand");
  const composition = watch("composition");
  const viscosity = watch("viscosity");
  const customViscosity = watch("customViscosity");
  const packageType = watch("packageType");
  const selectedTypes = watch("selectedTypes");

  const { data: brands, isLoading: isLoadingBrands } = useBrands();
  // Só os itens que a loja presta: a API recusa (400) item fora dessa lista.
  // Sem a lista (carregando ou erro), mostra todos.
  const { data: companyServiceIds } = useCompanyServiceIds(employee?.companyId);
  const typeOptions = useMemo(
    () =>
      companyServiceIds
        ? MAINTENANCE_TYPE_OPTIONS.filter((option) => companyServiceIds.includes(option.value))
        : MAINTENANCE_TYPE_OPTIONS,
    [companyServiceIds],
  );
  const { data: compositions } = useCompositions(brand || undefined);
  const { data: viscosities } = useViscosities(composition || undefined);
  const { data: packageTypes } = usePackageTypes();

  const viscosityOptions = useMemo(
    () => [...(viscosities ?? []).map((v) => v.name), OTHER_VISCOSITY],
    [viscosities],
  );

  // Ao trocar o tipo, a viscosidade escolhida pode não existir mais.
  useEffect(() => {
    if (!viscosities || !viscosity || viscosity === OTHER_VISCOSITY) return;
    if (!viscosities.some((v) => v.name === viscosity)) setValue("viscosity", "");
  }, [viscosities, viscosity, setValue]);

  // Próxima troca: a do óleo do motor, ou do primeiro item marcado.
  const debouncedMileage = useDebouncedValue(mileage);
  const nextChangeQueries = useNextChangePolicies(
    selectedTypes,
    debouncedMileage,
    composition || undefined,
  );
  const headlineType = selectedTypes.includes(1)
    ? 1
    : [...selectedTypes].sort((a, b) => a - b)[0];
  const headlineQuery =
    headlineType !== undefined ? nextChangeQueries[selectedTypes.indexOf(headlineType)] : undefined;
  const policy = headlineQuery?.data;

  const [isEditingDeadline, setIsEditingDeadline] = useState(false);
  const [customNextKm, setCustomNextKm] = useState(0);
  const nextKm = isEditingDeadline && customNextKm > 0
    ? customNextKm
    : policy?.suggestedAbsoluteNextChangeInKm;
  const nextDate = policy ? formatDate(addMonths(policy.intervalMonths)) : undefined;

  const [isKmFocused, setIsKmFocused] = useState(false);

  // Regras de km, mostradas embaixo de cada campo e que bloqueiam o salvar.
  // O backend recusa km menor que o atual do carro ou o da última avaliação.
  const minMileage = Math.max(
    lastLabel?.mileage ?? 0,
    vehicle?.currentMileage ?? 0,
    vehicle?.lastEvaluationMileage ?? 0,
  );
  const mileageError =
    minMileage > 0 && mileage > 0 && mileage < minMileage
      ? `O km atual não pode ser menor que o último registrado (${formatKm(minMileage)}).`
      : undefined;
  // Só vale com algum item marcado: sem itens o campo não aparece, e o salvar
  // mostra "Falta preencher" em vez de ficar bloqueado sem explicação.
  const nextKmError =
    isEditingDeadline && selectedTypes.length > 0 && customNextKm > 0 && customNextKm <= mileage
      ? `A próxima troca precisa ser maior que o km atual (${formatKm(mileage)}).`
      : undefined;

  const { mutateAsync: createLabel, isPending: isSaving } = useCreateLabel();

  const toggleType = (value: number) => {
    const next = selectedTypes.includes(value)
      ? selectedTypes.filter((v) => v !== value)
      : [...selectedTypes, value];
    setValue("selectedTypes", next, validate);
  };

  const onInvalid = (formErrors: FieldErrors<FormInput>) => {
    const messages = FIELD_ORDER.map((field) => formErrors[field]?.message)
      .filter((m): m is string => !!m)
      .map((m) => `• ${m}`);
    Alert.alert("Falta preencher", messages.join("\n"));
  };

  const onSubmit = async (values: FormValues) => {
    if (!employee?.companyId) {
      Alert.alert("Erro ao salvar", "Não foi possível identificar a sua loja. Saia e entre de novo.");
      return;
    }
    if (!vehicle) {
      Alert.alert("Placa sem cadastro", "A etiqueta só pode ser registrada em carros cadastrados.");
      return;
    }
    // As mensagens já aparecem embaixo dos campos; aqui só não deixa salvar.
    if (values.mileage < minMileage) return;
    const overrideKm = isEditingDeadline && customNextKm > 0 ? customNextKm : undefined;
    if (overrideKm !== undefined && overrideKm <= values.mileage) return;

    // Cada item leva o km da próxima troca da sua política (o backend exige
    // nextChangeInKm > 0). Espera as políticas que ainda estão carregando.
    if (nextChangeQueries.some((query) => query.isPending && query.fetchStatus !== "idle")) {
      Alert.alert("Calculando a próxima troca", "Aguarde um instante e salve de novo.");
      return;
    }
    const policyKmByType = new Map(
      selectedTypes.map((type, index) => {
        const itemPolicy = nextChangeQueries[index]?.data;
        return [
          type,
          itemPolicy ? values.mileage + itemPolicy.suggestedNextChangeInKm : undefined,
        ] as const;
      }),
    );

    const finalViscosity =
      values.viscosity === OTHER_VISCOSITY ? values.customViscosity.trim() : values.viscosity;
    const types = values.selectedTypes
      .filter((type) => typeOptions.some((option) => option.value === type))
      .sort((a, b) => a - b);
    if (types.length === 0) {
      Alert.alert("Falta preencher", "• Marque o que foi trocado");
      return;
    }

    const savedNextKm =
      overrideKm ?? (headlineType !== undefined ? policyKmByType.get(headlineType) : undefined);

    try {
      await createLabel({
        vehicleId: vehicle.id,
        licensePlate,
        params: {
          companyId: employee.companyId,
          employeeId,
          mileage: values.mileage,
          itemsApplied: types.map((maintenanceType) => ({
            maintenanceType,
            brand: values.brand,
            composition: values.composition,
            viscosity: finalViscosity,
            type: values.packageType,
            nextChangeInKm:
              maintenanceType === headlineType && overrideKm !== undefined
                ? overrideKm
                : policyKmByType.get(maintenanceType),
          })),
        },
      });

      const names = types
        .map((providedServiceId) =>
          getMaintenanceTypeLabel({ providedServiceId, maintenanceTypeName: null }),
        )
        .filter((name): name is string => !!name);

      router.replace({
        pathname: "/home/saved",
        params: {
          licensePlate,
          customerName: firstName(customer?.name),
          registered: "1",
          oil: oilSentence({
            brand: values.brand,
            viscosity: finalViscosity,
            composition: values.composition,
          }),
          items: itemsSentence(names),
          km: formatKm(values.mileage),
          next: [savedNextKm ? formatKm(savedNextKm) : null, nextDate].filter(Boolean).join(" ou "),
        },
      });
    } catch (error) {
      Alert.alert("Erro ao salvar", getApiErrorMessage(error, "Não foi possível salvar a etiqueta."));
    }
  };

  if (isLoadingUser || (!!employeeId && isLoadingEmployee) || isLoadingVehicle) {
    return <LoadingState message="Carregando..." />;
  }

  if (!vehicle) {
    return (
      <LoadingState
        message={
          isNotFoundError(vehicleError)
            ? "Placa sem cadastro: a etiqueta só pode ser registrada em carros cadastrados."
            : getApiErrorMessage(vehicleError, "Não foi possível carregar a placa.")
        }
        onRetry={() => (isNotFoundError(vehicleError) ? router.back() : refetchVehicle())}
      />
    );
  }

  // Campo do prazo alterado. Também aparece enquanto o prazo é recalculado
  // (o km atual mudou): o campo e o erro embaixo dele continuam na tela, senão
  // o salvar ficava bloqueado sem mostrar o motivo.
  const deadlineEditor = isEditingDeadline && (
    <View style={styles.deadlineEditor}>
      <Text style={styles.darkLabel} nativeID="next-km-label">
        Km da próxima troca
      </Text>
      <TextInput
        style={[styles.darkInput, !!nextKmError && styles.fieldError]}
        value={kmInput(customNextKm)}
        onChangeText={(text) => setCustomNextKm(digitsToNumber(text))}
        placeholder={policy ? kmInput(policy.suggestedAbsoluteNextChangeInKm) : "0"}
        placeholderTextColor={Colors.textLight}
        keyboardType="number-pad"
        accessibilityLabelledBy="next-km-label"
        maxLength={9}
      />
      {!!nextKmError && <Text style={styles.darkErrorText}>{nextKmError}</Text>}
    </View>
  );

  const subtitle = [formatVehicleName(vehicle), customer?.name].filter(Boolean).join(" · ");

  return (
    <SafeScreen>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingTop: 12 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <BackButton onPress={() => router.back()} />
          <View style={styles.headerText}>
            <Text style={styles.h1}>Nova troca</Text>
            <Text style={styles.headerSub} numberOfLines={2}>
              {subtitle}
            </Text>
          </View>
          <Plate plate={licensePlate} small />
        </View>

        <Block title="KM DO CARRO">
          <Text style={styles.fieldLabel} nativeID="km-label">
            Km atual no painel
          </Text>
          <View
            style={[
              styles.kmField,
              isKmFocused && styles.kmFieldFocused,
              !!(errors.mileage || mileageError) && styles.fieldError,
            ]}
          >
            <TextInput
              style={styles.kmInput}
              value={kmInput(mileage)}
              onChangeText={(text) => setValue("mileage", digitsToNumber(text), validate)}
              onFocus={() => setIsKmFocused(true)}
              onBlur={() => setIsKmFocused(false)}
              placeholder="0"
              placeholderTextColor={Colors.inputBorder}
              keyboardType="number-pad"
              autoComplete="off"
              importantForAutofill="no"
              accessibilityLabelledBy="km-label"
              maxLength={9}
            />
            <Text style={styles.kmSuffix}>km</Text>
          </View>
          {!!(errors.mileage || mileageError) && (
            <Text style={styles.errorText}>{errors.mileage?.message ?? mileageError}</Text>
          )}
          <Text style={styles.hint}>
            {lastLabel
              ? `Última troca: ${formatKm(lastLabel.mileage)} em ${formatDate(lastLabel.createdAt)}.`
              : "Primeira troca registrada nesta placa."}
          </Text>
        </Block>

        <Block title="ÓLEO USADO">
          <View style={styles.selectRow}>
            <SelectField
              label="Marca"
              value={brand}
              options={(brands ?? []).map((b) => b.name)}
              loading={isLoadingBrands}
              error={errors.brand?.message}
              onSelect={(value) => setValue("brand", value, validate)}
            />
          </View>

          <Text style={styles.fieldLabel}>Tipo</Text>
          <ChoiceGroup
            options={(compositions ?? []).map((c) => c.name)}
            value={composition}
            onChange={(value) => setValue("composition", value, validate)}
          />
          {!!errors.composition && <Text style={styles.errorText}>{errors.composition.message}</Text>}

          <Text style={styles.fieldLabel}>Viscosidade</Text>
          {composition ? (
            <ChoiceGroup
              options={viscosityOptions}
              value={viscosity}
              onChange={(value) => setValue("viscosity", value, validate)}
            />
          ) : (
            <Text style={styles.hint}>Escolha o tipo para ver as viscosidades.</Text>
          )}
          {viscosity === OTHER_VISCOSITY && (
            <TextInput
              style={[styles.textInput, !!errors.customViscosity && styles.fieldError]}
              value={customViscosity}
              onChangeText={(text) => setValue("customViscosity", text.toUpperCase(), validate)}
              placeholder="Ex.: 0W-16"
              placeholderTextColor={Colors.textLight}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={12}
              accessibilityLabel="Outra viscosidade"
            />
          )}
          {!!(errors.viscosity || errors.customViscosity) && (
            <Text style={styles.errorText}>
              {errors.viscosity?.message ?? errors.customViscosity?.message}
            </Text>
          )}

          <Text style={styles.fieldLabel}>Embalagem</Text>
          <ChoiceGroup
            options={(packageTypes ?? []).map((p) => p.name)}
            value={packageType}
            onChange={(value) => setValue("packageType", value, validate)}
          />
          {!!errors.packageType && <Text style={styles.errorText}>{errors.packageType.message}</Text>}
        </Block>

        <Block title="O QUE FOI TROCADO">
          <View>
            {typeOptions.length === 0 && (
              <Text style={styles.errorText}>
                Sua loja não tem itens de troca cadastrados. Fale com o suporte da UnionX.
              </Text>
            )}
            {typeOptions.map((option, index) => {
              const checked = selectedTypes.includes(option.value);
              return (
                <Pressable
                  key={option.value}
                  style={[styles.itemRow, index > 0 && styles.itemRowBorder]}
                  onPress={() => toggleType(option.value)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  accessibilityLabel={option.label}
                >
                  <Text style={styles.itemLabel}>{option.label}</Text>
                  <Checkbox checked={checked} />
                </Pressable>
              );
            })}
          </View>
          {!!errors.selectedTypes && (
            <Text style={styles.errorText}>{errors.selectedTypes.message}</Text>
          )}
        </Block>

        <Block title="PRÓXIMA TROCA" dark>
          {selectedTypes.length === 0 ? (
            <Text style={styles.darkHint}>Marque o que foi trocado para calcular a próxima troca.</Text>
          ) : debouncedMileage <= 0 ? (
            <Text style={styles.darkHint}>Informe o km atual para calcular a próxima troca.</Text>
          ) : !policy ? (
            <>
              <Text style={styles.darkHint}>
                {headlineQuery?.isError ? "Não foi possível calcular o prazo." : "Calculando..."}
              </Text>
              {deadlineEditor}
            </>
          ) : (
            <>
              <View style={styles.nextGrid}>
                <View style={styles.nextCell}>
                  <Text style={styles.darkHint}>Com</Text>
                  <Text style={styles.nextValue}>{formatKm(nextKm)}</Text>
                </View>
                <View style={styles.nextCell}>
                  <Text style={styles.darkHint}>ou até</Text>
                  <Text style={styles.nextValue}>{nextDate}</Text>
                </View>
              </View>

              {deadlineEditor}

              <Text style={styles.darkHint}>
                Prazo sugerido: km atual + {formatKm(policy.suggestedNextChangeInKm)} ou{" "}
                {policy.intervalMonths} meses. Confira o manual do carro.
              </Text>
              <TouchableOpacity
                style={styles.deadlineLink}
                onPress={() => {
                  setCustomNextKm(isEditingDeadline ? 0 : policy.suggestedAbsoluteNextChangeInKm);
                  setIsEditingDeadline((open) => !open);
                }}
                hitSlop={8}
              >
                <Text style={styles.deadlineLinkText}>
                  {isEditingDeadline ? "Usar prazo sugerido" : "Alterar prazo"}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </Block>

        <Text style={styles.signature}>
          Registrado por <Text style={styles.signatureStrong}>{firstName(employee?.name) || "—"}</Text>
          {" · "}
          <Text style={styles.signatureStrong}>{employee?.companyName ?? "—"}</Text>
        </Text>

        <Button
          title="Salvar etiqueta"
          onPress={handleSubmit(onSubmit, onInvalid)}
          loading={isSaving}
          disabled={!!mileageError || !!nextKmError}
          style={styles.saveButton}
          textStyle={styles.saveButtonText}
        />
      </ScrollView>
    </SafeScreen>
  );
}

function Block({
  title,
  dark = false,
  children,
}: {
  title: string;
  dark?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.block, dark && styles.blockDark]}>
      <Text style={[styles.blockTitle, dark && styles.blockTitleDark]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerText: {
    flex: 1,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: 0.88,
    textTransform: "uppercase",
    color: Colors.textPrimary,
  },
  headerSub: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  block: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  blockDark: {
    backgroundColor: Colors.badgeDark,
    borderColor: Colors.badgeDark,
  },
  blockTitle: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    letterSpacing: 3.6,
    color: Colors.primary,
  },
  blockTitleDark: {
    color: Colors.success,
  },
  fieldLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  kmField: {
    flexDirection: "row",
    alignItems: "center",
    height: 54,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: 14,
    backgroundColor: Colors.cardBg,
  },
  kmFieldFocused: {
    borderWidth: 2.5,
    borderColor: Colors.primary,
  },
  fieldError: {
    borderColor: Colors.error,
  },
  kmInput: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    paddingHorizontal: 16,
    paddingVertical: 0,
    fontFamily: Fonts.display,
    fontSize: 24,
    color: Colors.textPrimary,
  },
  kmSuffix: {
    paddingHorizontal: 16,
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  hint: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  selectRow: {
    flexDirection: "row",
  },
  textInput: {
    height: 52,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: Fonts.bodyBold,
    fontSize: 17,
    color: Colors.textPrimary,
    backgroundColor: Colors.cardBg,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 48,
  },
  itemRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  itemLabel: {
    flex: 1,
    fontFamily: Fonts.bodySemibold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  nextGrid: {
    flexDirection: "row",
    gap: 12,
  },
  nextCell: {
    flex: 1,
  },
  nextValue: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: "#FFFFFF",
  },
  darkHint: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: "#B9C6E0",
  },
  deadlineEditor: {
    gap: 6,
  },
  darkLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.onDark,
  },
  darkInput: {
    height: 50,
    borderWidth: 1.5,
    borderColor: Colors.success,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: Fonts.display,
    fontSize: 20,
    color: "#FFFFFF",
  },
  deadlineLink: {
    alignSelf: "flex-start",
    paddingVertical: 4,
  },
  deadlineLinkText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.success,
    textDecorationLine: "underline",
  },
  signature: {
    paddingHorizontal: 4,
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  signatureStrong: {
    fontFamily: Fonts.bodyBold,
    color: Colors.textPrimary,
  },
  errorText: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 13,
    color: Colors.error,
  },
  /** Mesmo erro, num tom mais claro para ler no bloco escuro. */
  darkErrorText: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 13,
    color: "#FF8A80",
  },
  saveButton: {
    minHeight: 58,
  },
  saveButtonText: {
    fontSize: 18,
    letterSpacing: 1.1,
  },
});
