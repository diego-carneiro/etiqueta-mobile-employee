import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { authStorage } from "@/src/api/authStorage";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import { getCustomerById } from "@/src/api/services/customerService";
import {
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  Shadows,
  Spacing,
} from "@/src/constants/Styles";
import { Button } from "@/components/ui/Button";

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
      pathname: "/home/customer-info",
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
        <Image
          source={require("@/assets/images/ed-isotipo-azul.png")}
          style={styles.isotipo}
          resizeMode="contain"
          accessibilityLabel="Etiqueta Digital"
        />
        <Text style={styles.headerSubtitle}>Bem-vindo de volta,</Text>
        <Text style={styles.headerTitle}>{username}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Buscar veículo</Text>
          <Text style={styles.cardSubtitle}>
            Digite a placa para ver o painel do veículo
          </Text>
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
                autoComplete="off"
                importantForAutofill="no"
                keyboardType="default"
                maxLength={7}
                style={styles.plateInput}
                editable={!isFetching}
              />
            </View>
          </View>

          <Button
            title="Buscar placa"
            onPress={handleSearchPlate}
            loading={isFetching}
            disabled={!isPlateValid(licensePlateInput)}
            style={styles.searchButton}
          />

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
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  isotipo: {
    height: 48,
    width: 77,
    marginBottom: Spacing.lg,
  },
  headerSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bodyMedium,
    marginBottom: 2,
  },
  headerTitle: {
    color: Colors.badgeDark,
    fontSize: FontSizes.xxxl,
    fontFamily: Fonts.heading,
  },
  content: {
    flex: 1,
    paddingTop: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: "center",
    ...Shadows.card,
  },
  cardTitle: {
    alignSelf: "flex-start",
    fontFamily: Fonts.heading,
    fontSize: FontSizes.lg,
    color: Colors.badgeDark,
  },
  cardSubtitle: {
    alignSelf: "flex-start",
    fontFamily: Fonts.body,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.lg,
  },
  plateWrapper: {
    width: "100%",
    maxWidth: 340,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#0F172A",
    backgroundColor: Colors.cardBg,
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
    fontFamily: Fonts.bodyBold,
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
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.cardBg,
  },
  plateInput: {
    width: "100%",
    textAlign: "center",
    fontSize: 32,
    letterSpacing: Platform.OS === "ios" ? 6 : 5,
    color: Colors.badgeDark,
    fontFamily: Fonts.heading,
    paddingVertical: Spacing.xs,
  },
  searchButton: {
    marginTop: Spacing.lg,
    alignSelf: "stretch",
  },
});
