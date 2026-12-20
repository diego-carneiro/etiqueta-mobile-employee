import React, { useState } from "react";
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
import { getApiErrorCode, getApiErrorMessage, getApiFieldMessages } from "@/src/api/errors";
import { usePreRegisterCustomer } from "@/src/api/hooks/useCustomer";
import { normalizePlate } from "@/src/api/hooks/useVehicles";
import type { PreRegisterCustomerParams } from "@/src/api/services/customerService";
import { formatPhone, onlyDigits } from "@/src/utils/format";
import { Button } from "@/components/ui/Button";
import { PlusIcon } from "@/components/ui/Icons";
import { PlateHeader } from "@/components/ui/PlateHeader";

type FormField = "phoneNumber" | "name" | "brand" | "model" | "year" | "color";

/** Campo do envelope de erro (`fields[].field`) → campo do formulário. */
const API_FIELDS: Record<string, FormField> = {
  phoneNumber: "phoneNumber",
  name: "name",
  "vehicle.brand": "brand",
  "vehicle.model": "model",
  "vehicle.year": "year",
  "vehicle.color": "color",
};

/**
 * P06 Pré-cadastro pela loja (opção c): placa sem cadastro. O funcionário
 * informa o celular do cliente (obrigatório) e, se quiser, nome e dados do
 * carro. Cliente e carro já nascem aprovados e a tela segue para a Nova troca.
 * Quando o cliente baixar o app e se cadastrar com a mesma placa e o mesmo
 * celular, o cadastro é completado e mantém as etiquetas.
 */
export default function PreRegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ licensePlate?: string }>();
  const licensePlate = normalizePlate(params.licensePlate ?? "");
  const { mutateAsync: preRegister, isPending } = usePreRegisterCustomer();

  const [values, setValues] = useState<Record<FormField, string>>({
    phoneNumber: "",
    name: "",
    brand: "",
    model: "",
    year: "",
    color: "",
  });
  const [errors, setErrors] = useState<Partial<Record<FormField, string>>>({});

  const set = (field: FormField) => (text: string) => {
    setValues((prev) => ({ ...prev, [field]: text }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const found: Partial<Record<FormField, string>> = {};
    const phone = onlyDigits(values.phoneNumber);
    if (phone.length < 10 || phone.length > 11) {
      found.phoneNumber = "Informe o celular com DDD (10 ou 11 dígitos).";
    }
    if (values.year) {
      const year = Number(values.year);
      const maxYear = new Date().getFullYear() + 1;
      if (!(year >= 1900 && year <= maxYear)) found.year = `Ano entre 1900 e ${maxYear}.`;
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const trimmed = (field: FormField) => values[field].trim() || undefined;
    const payload: PreRegisterCustomerParams = {
      phoneNumber: onlyDigits(values.phoneNumber),
      name: trimmed("name"),
      vehicle: {
        licensePlate,
        brand: trimmed("brand"),
        model: trimmed("model"),
        year: values.year ? Number(values.year) : 0,
        color: trimmed("color"),
      },
    };

    try {
      await preRegister(payload);
      router.replace({ pathname: "/home/vehicle/label", params: { licensePlate } });
    } catch (error) {
      if (getApiErrorCode(error) === "LICENSE_PLATE_ALREADY_REGISTERED") {
        Alert.alert(
          "Placa já cadastrada",
          "Esta placa acabou de ser cadastrada. Busque a placa de novo para ver o cadastro.",
          [{ text: "Buscar de novo", onPress: () => router.back() }],
        );
        return;
      }
      const fieldMessages = getApiFieldMessages(error);
      const mapped: Partial<Record<FormField, string>> = {};
      for (const [apiField, message] of Object.entries(fieldMessages)) {
        const field = API_FIELDS[apiField];
        if (field) mapped[field] = message;
      }
      setErrors(mapped);
      Alert.alert(
        "Não foi possível cadastrar",
        getApiErrorMessage(error, "Tente de novo em instantes."),
      );
    }
  };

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
          <PlateHeader plate={licensePlate} backLabel="Voltar" />

          <View style={styles.titleBlock}>
            <Text style={styles.h1}>Pré-cadastrar cliente</Text>
            <Text style={styles.body}>
              Registre a troca agora. Quando o cliente baixar o app e se cadastrar com esta placa
              e o mesmo celular, ele recebe o histórico.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>CLIENTE</Text>
            <Field
              label="Celular (WhatsApp)"
              value={values.phoneNumber}
              onChangeText={(text) => set("phoneNumber")(formatPhone(text))}
              keyboardType="phone-pad"
              autoComplete="tel"
              maxLength={15}
              placeholder="(11) 91234-5678"
              error={errors.phoneNumber}
              editable={!isPending}
            />
            <Field
              label="Nome"
              optional
              value={values.name}
              onChangeText={set("name")}
              autoCapitalize="words"
              error={errors.name}
              editable={!isPending}
            />
          </View>

          <View style={styles.card}>
            <Text style={[styles.cardTitle, { color: Colors.primary }]}>CARRO</Text>
            <View style={styles.twoColumns}>
              <Field
                label="Fabricante"
                optional
                value={values.brand}
                onChangeText={set("brand")}
                error={errors.brand}
                editable={!isPending}
              />
              <Field
                label="Modelo"
                optional
                value={values.model}
                onChangeText={set("model")}
                error={errors.model}
                editable={!isPending}
              />
            </View>
            <View style={styles.twoColumns}>
              <Field
                label="Ano"
                optional
                value={values.year}
                onChangeText={(text) => set("year")(text.replace(/\D/g, "").slice(0, 4))}
                keyboardType="number-pad"
                maxLength={4}
                error={errors.year}
                editable={!isPending}
              />
              <Field
                label="Cor"
                optional
                value={values.color}
                onChangeText={set("color")}
                maxLength={30}
                error={errors.color}
                editable={!isPending}
              />
            </View>
          </View>

          <Button
            title="Cadastrar e registrar troca"
            icon={<PlusIcon size={20} color="#FFFFFF" />}
            onPress={handleSubmit}
            loading={isPending}
            style={styles.submit}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

function Field({
  label,
  optional,
  error,
  ...inputProps
}: React.ComponentProps<typeof TextInput> & {
  label: string;
  optional?: boolean;
  error?: string;
}) {
  const id = `pre-register-${label}`;
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel} nativeID={id}>
        {label}
        {optional && <Text style={styles.optional}> (opcional)</Text>}
      </Text>
      <TextInput
        style={[styles.input, !!error && styles.inputError]}
        accessibilityLabelledBy={id}
        autoCorrect={false}
        placeholderTextColor={Colors.textLight}
        {...inputProps}
      />
      {!!error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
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
    gap: 6,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 26,
    lineHeight: 28,
    textTransform: "uppercase",
    color: Colors.textPrimary,
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  cardTitle: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    letterSpacing: 3.6,
    color: Colors.textSecondary,
  },
  twoColumns: {
    flexDirection: "row",
    gap: 10,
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
  optional: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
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
  inputError: {
    borderColor: Colors.error,
  },
  error: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.error,
  },
  submit: {
    marginTop: "auto",
  },
});
