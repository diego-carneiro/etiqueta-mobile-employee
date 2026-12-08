import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@/src/api/authStorage";
import { queryKeys } from "@/src/api/queryKeys";
import { getCustomerById } from "@/src/api/services/customerService";
import { getVehicleByLicensePlate } from "@/src/api/services/vehiclesService";
import { BorderRadius, Colors, Fonts, Spacing } from "@/src/constants/Styles";
import { MOCK_MODE, MOCK_PLATES } from "@/src/mock/config";
import { Button } from "@/components/ui/Button";
import { Card, SectionLabel } from "@/components/ui/Brand";
import { Plate, plateInputTextStyle } from "@/components/ui/Plate";
import { Logo } from "@/components/brand/Logo";

const normalizePlate = (value: string) =>
  value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 7);

const isPlateValid = (value: string) => {
  const normalized = normalizePlate(value);

  const mercosulPattern = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;
  const oldPattern = /^[A-Z]{3}[0-9]{4}$/;

  return mercosulPattern.test(normalized) || oldPattern.test(normalized);
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [username, setUsername] = useState("");
  const [licensePlateInput, setLicensePlateInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    authStorage.getUsername().then((stored) => setUsername(stored ?? ""));
  }, []);

  const firstName = username.trim().split(/\s+/)[0] || "Usuário";

  const handleSearchPlate = async (plateOverride?: string) => {
    const plate = normalizePlate(plateOverride ?? licensePlateInput);
    if (!isPlateValid(plate)) {
      Alert.alert(
        "Placa inválida",
        "Informe uma placa válida nos formatos ABC1234 ou ABC1D23.",
      );
      return;
    }

    setIsSearching(true);
    try {
      let data;
      try {
        data = await queryClient.fetchQuery({
          queryKey: queryKeys.vehicles.byPlate(plate),
          queryFn: () => getVehicleByLicensePlate(plate),
        });
      } catch {
        Alert.alert(
          "Não encontrado",
          "Não foi possível localizar veículo para a placa informada.",
        );
        return;
      }

      if (!data) {
        Alert.alert("Sem dados", "Nenhum veículo retornado para esta placa.");
        return;
      }

      if (!data.customerId) {
        Alert.alert(
          "Cliente não identificado",
          "O veículo retornado não possui customerId para consulta.",
        );
        return;
      }

      let customerName = "Cliente";
      try {
        const customer = await getCustomerById(data.customerId);
        customerName = customer.name;
      } catch {
        Alert.alert(
          "Erro ao carregar cliente",
          "Veículo encontrado, mas não foi possível buscar os dados do cliente.",
        );
        return;
      }

      router.push({
        pathname: "/home/customer-info",
        params: {
          customerId: data.customerId,
          customerName,
          vehicleId: data.id,
          licensePlate: data.licensePlate,
          vehicleModel: data.model,
        },
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.md }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Logo width={150} />

      <View>
        <Text style={styles.hello}>Olá,</Text>
        <Text style={styles.name}>{firstName}</Text>
      </View>

      <Card style={styles.card}>
        <SectionLabel>BUSCAR VEÍCULO</SectionLabel>
        <Text style={styles.cardText}>
          Digite a placa para abrir o painel do veículo.
        </Text>

        <Plate>
          <TextInput
            value={licensePlateInput}
            onChangeText={(value) => setLicensePlateInput(normalizePlate(value))}
            placeholder="ABC1D23"
            placeholderTextColor={Colors.inputBorder}
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="off"
            importantForAutofill="no"
            keyboardType="default"
            maxLength={7}
            style={styles.plateInput}
            editable={!isSearching}
            accessibilityLabel="Placa do veículo"
            onSubmitEditing={() => handleSearchPlate()}
            returnKeyType="search"
          />
        </Plate>

        <Button
          title="Buscar placa"
          onPress={() => handleSearchPlate()}
          loading={isSearching}
          disabled={!isPlateValid(licensePlateInput)}
        />
      </Card>

      {MOCK_MODE && (
        <View style={styles.mockBox}>
          <SectionLabel>PLACAS DE TESTE</SectionLabel>
          <View style={styles.mockList}>
            {MOCK_PLATES.map(({ plate, hint }) => (
              <TouchableOpacity
                key={plate}
                style={styles.mockPlate}
                activeOpacity={0.7}
                disabled={isSearching}
                onPress={() => {
                  setLicensePlateInput(plate);
                  handleSearchPlate(plate);
                }}
              >
                <Text style={styles.mockPlateText}>{plate}</Text>
                <Text style={styles.mockPlateHint}>{hint}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: Spacing.xl,
    gap: 16,
  },
  hello: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  name: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: 0.4,
    color: Colors.textPrimary,
  },
  card: {
    padding: 18,
    gap: 14,
  },
  cardText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
    marginTop: -6,
  },
  plateInput: {
    ...plateInputTextStyle,
    width: "100%",
    paddingVertical: 0,
  },
  mockBox: {
    gap: 8,
  },
  mockList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  mockPlate: {
    flexBasis: "31%",
    flexGrow: 1,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingVertical: 10,
    alignItems: "center",
    gap: 2,
  },
  mockPlateText: {
    fontFamily: Fonts.display,
    fontSize: 15,
    letterSpacing: 1.5,
    color: Colors.textPrimary,
  },
  mockPlateHint: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
