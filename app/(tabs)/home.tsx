import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { authStorage } from "@/src/api/authStorage";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import { getCustomerById } from "@/src/api/services/customerService";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Shadows,
  Spacing,
} from "@/src/constants/Styles";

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
  const [username, setUsername] = useState("Usuário");
  const [licensePlateInput, setLicensePlateInput] = useState("");

  useEffect(() => {
    const loadUsername = async () => {
      const storedUsername = await authStorage.getUsername();

      if (storedUsername) {
        setUsername(storedUsername);
      }
    };

    loadUsername();
  }, []);

  const normalizedPlate = useMemo(
    () => normalizePlate(licensePlateInput),
    [licensePlateInput],
  );

  const { refetch: searchVehicle, isFetching } = useVehicleByLicensePlate(
    normalizedPlate,
    { enabled: false },
  );

  const handlePlateChange = (value: string) => {
    setLicensePlateInput(normalizePlate(value));
  };

  const handleSearchPlate = async () => {
    if (!isPlateValid(licensePlateInput)) {
      Alert.alert(
        "Placa inválida",
        "Informe uma placa válida nos formatos ABC1234 ou ABC1D23.",
      );
      return;
    }

    const { data, error } = await searchVehicle();

    if (error) {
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
      pathname: "/customer-info",
      params: {
        customerId: data.customerId,
        customerName,
        vehicleId: data.id,
        licensePlate: data.licensePlate,
        vehicleModel: data.model,
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>Bem-vindo de volta,</Text>
        <Text style={styles.headerTitle}>{username}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.plateWrapper}>
            <View style={styles.plateTopBar}>
              <Text style={styles.plateCountry}>BRASIL</Text>
              <View style={styles.flag}>
                <View style={styles.flagDiamond} />
              </View>
            </View>

            <View style={styles.plateBody}>
              <TextInput
                value={licensePlateInput}
                onChangeText={handlePlateChange}
                placeholder="ABC1D23"
                placeholderTextColor="#6B7280"
                autoCapitalize="characters"
                autoCorrect={false}
                keyboardType="default"
                maxLength={7}
                style={styles.plateInput}
                editable={!isFetching}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSearchPlate}
            style={[styles.searchButton, isFetching && styles.searchButtonDisabled]}
            disabled={isFetching}
            activeOpacity={0.85}
          >
            {isFetching ? (
              <ActivityIndicator color={Colors.cardBg} />
            ) : (
              <Text style={styles.searchButtonText}>Buscar placa</Text>
            )}
          </TouchableOpacity>

        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  header: {
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.md,
  },
  headerSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    marginBottom: 2,
  },
  headerTitle: {
    color: "#00020E",
    fontSize: FontSizes.xxxl,
    fontWeight: FontWeights.bold,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#E5E7EB",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
    alignItems: "center",
    ...Shadows.card,
  },
  plateWrapper: {
    width: "100%",
    maxWidth: 340,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#0F172A",
    backgroundColor: "#F3F4F6",
  },
  plateTopBar: {
    backgroundColor: "#1E3A8A",
    height: 22,
    paddingHorizontal: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  plateCountry: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: FontWeights.bold,
    letterSpacing: 0.8,
  },
  flag: {
    position: "absolute",
    right: Spacing.sm,
    width: 12,
    height: 9,
    backgroundColor: "#009C3B",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 1,
  },
  flagDiamond: {
    width: 6,
    height: 6,
    backgroundColor: "#FFDF00",
    transform: [{ rotate: "45deg" }],
  },
  plateBody: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.md,
    backgroundColor: "#E5E7EB",
  },
  plateInput: {
    width: "100%",
    textAlign: "center",
    fontSize: 28,
    letterSpacing: Platform.OS === "ios" ? 6 : 5,
    color: "#334155",
    fontWeight: FontWeights.semibold,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    paddingVertical: Spacing.xs,
  },
  searchButton: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.sm,
    minWidth: 140,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    ...Shadows.button,
  },
  searchButtonDisabled: {
    opacity: 0.7,
  },
  searchButtonText: {
    color: Colors.cardBg,
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.medium,
  },
});
