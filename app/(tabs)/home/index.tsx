import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@/src/api/authStorage";
import { useEmployeeById } from "@/src/api/hooks/useEmployee";
import { useLabelsCount } from "@/src/api/hooks/useLabels";
import {
  isNotFoundError,
  normalizePlate,
  useVehiclesByPlates,
  vehicleByPlateQuery,
} from "@/src/api/hooks/useVehicles";
import type { Vehicle } from "@/src/api/services/vehiclesService";
import { Colors, Fonts } from "@/src/constants/Styles";
import { useLightStatusBar } from "@/src/hooks/useLightStatusBar";
import { MOCK_MODE, MOCK_SEARCH_PLATE } from "@/src/mock/config";
import { recentPlates } from "@/src/storage/recentPlates";
import { firstName, formatVehicleName } from "@/src/utils/format";
import { getNextChange } from "@/src/utils/nextChange";
import { todayStart } from "@/src/utils/periods";
import { Button } from "@/components/ui/Button";
import { Card, SectionLabel } from "@/components/ui/Brand";
import { SearchIcon } from "@/components/ui/Icons";
import { Plate, plateInputTextStyle } from "@/components/ui/Plate";
import { StatusPill } from "@/components/ui/StatusRing";

const isPlateValid = (value: string) => {
  const normalized = normalizePlate(value);
  return /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(normalized) || /^[A-Z]{3}[0-9]{4}$/.test(normalized);
};

/** P02 Buscar placa. */
export default function SearchPlateScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  useLightStatusBar();

  const [employeeId, setEmployeeId] = useState("");
  const [username, setUsername] = useState("");
  const [plateInput, setPlateInput] = useState(MOCK_MODE ? MOCK_SEARCH_PLATE : "");
  const [searchingPlate, setSearchingPlate] = useState<string | null>(null);
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    authStorage.getUserId().then((id) => setEmployeeId(id ?? ""));
    authStorage.getUsername().then((name) => setUsername(name ?? ""));
  }, []);

  // Recarrega ao voltar para a tela (nova busca, cliente aprovado...).
  useFocusEffect(
    useCallback(() => {
      recentPlates.get().then(setRecents);
    }, []),
  );

  const { data: employee } = useEmployeeById(employeeId);
  const companyId = employee?.companyId ?? "";
  const { data: todayCount } = useLabelsCount(
    { CompanyId: companyId, DateFrom: todayStart() },
    !!companyId,
  );
  const recentVehicles = useVehiclesByPlates(recents);

  const greetingName = firstName(employee?.name ?? username) || "Usuário";

  const openPlate = async (rawPlate: string) => {
    const plate = normalizePlate(rawPlate);
    if (!isPlateValid(plate)) {
      Alert.alert("Placa inválida", "Informe uma placa nos formatos ABC1234 ou ABC1D23.");
      return;
    }

    setSearchingPlate(plate);
    try {
      let vehicle: Vehicle;
      try {
        vehicle = await queryClient.fetchQuery({ ...vehicleByPlateQuery(plate), staleTime: 0 });
      } catch (error) {
        if (isNotFoundError(error)) {
          router.push({ pathname: "/home/not-found", params: { licensePlate: plate } });
        } else {
          Alert.alert("Erro na busca", "Não foi possível buscar a placa. Tente de novo.");
        }
        return;
      }

      setRecents(await recentPlates.add(plate));
      if (vehicle.approvalStatus === 0) {
        router.push({ pathname: "/home/approve", params: { licensePlate: plate } });
      } else {
        router.push({ pathname: "/home/customer-info", params: { licensePlate: plate } });
      }
    } finally {
      setSearchingPlate(null);
    }
  };

  const isSearching = searchingPlate !== null;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <Text style={styles.hello}>Olá, {greetingName}</Text>
        <Text style={styles.store} numberOfLines={1}>
          {employee?.companyName ?? " "}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.searchCard}>
          <Text style={styles.question} nativeID="plate-label">
            Qual a placa do carro?
          </Text>
          <Plate fullWidth>
            <TextInput
              value={plateInput}
              onChangeText={(value) => setPlateInput(normalizePlate(value))}
              placeholder="ABC1D23"
              placeholderTextColor={Colors.inputBorder}
              autoCapitalize="characters"
              autoCorrect={false}
              autoComplete="off"
              importantForAutofill="no"
              maxLength={7}
              style={styles.plateInput}
              editable={!isSearching}
              accessibilityLabelledBy="plate-label"
              onSubmitEditing={() => openPlate(plateInput)}
              returnKeyType="search"
            />
          </Plate>
          <Button
            title="Buscar placa"
            icon={<SearchIcon />}
            onPress={() => openPlate(plateInput)}
            loading={isSearching && searchingPlate === normalizePlate(plateInput)}
            disabled={!isPlateValid(plateInput) || isSearching}
          />
        </Card>

        <View style={styles.todayCard}>
          <Text style={styles.todayNumber}>{todayCount ?? "–"}</Text>
          <Text style={styles.todayText}>
            {todayCount === 1
              ? "etiqueta registrada hoje pela loja"
              : "etiquetas registradas hoje pela loja"}
          </Text>
        </View>

        {recents.length > 0 && (
          <View style={styles.recents}>
            <SectionLabel>ÚLTIMAS PLACAS</SectionLabel>
            {recents.map((plate, index) => (
              <RecentRow
                key={plate}
                plate={plate}
                vehicle={recentVehicles[index]?.data}
                notFound={isNotFoundError(recentVehicles[index]?.error)}
                disabled={isSearching}
                onPress={() => openPlate(plate)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function RecentRow({
  plate,
  vehicle,
  notFound,
  disabled,
  onPress,
}: {
  plate: string;
  vehicle?: Vehicle;
  notFound: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const carName = vehicle ? formatVehicleName(vehicle) : notFound ? "Sem cadastro" : "…";
  return (
    <TouchableOpacity
      style={styles.recentRow}
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`Placa ${plate}, ${carName}`}
    >
      <Text style={styles.recentPlate}>{plate}</Text>
      <Text style={styles.recentCar} numberOfLines={1}>
        {carName}
      </Text>
      {vehicle &&
        (vehicle.approvalStatus === 0 ? (
          <View style={styles.pendingPill}>
            <Text style={styles.pendingText}>PENDENTE</Text>
          </View>
        ) : (
          <StatusPill status={getNextChange(vehicle.labels).status} small style={styles.pill} />
        ))}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingBottom: 22,
    gap: 4,
  },
  hello: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.onDark,
  },
  store: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: 0.44,
    color: "#FFFFFF",
  },
  content: {
    padding: 20,
    gap: 18,
  },
  searchCard: {
    padding: 20,
    gap: 16,
  },
  question: {
    fontFamily: Fonts.display,
    fontSize: 18,
    letterSpacing: 0.72,
    textTransform: "uppercase",
    color: Colors.textPrimary,
  },
  plateInput: {
    ...plateInputTextStyle,
    width: "100%",
    paddingTop: 4,
    paddingBottom: 6,
  },
  todayCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.badgeDark,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  todayNumber: {
    fontFamily: Fonts.display,
    fontSize: 30,
    color: Colors.success,
  },
  todayText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: Colors.onDark,
  },
  recents: {
    gap: 10,
  },
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  recentPlate: {
    minWidth: 104,
    fontFamily: Fonts.display,
    fontSize: 18,
    letterSpacing: 1.8,
    color: Colors.textPrimary,
  },
  recentCar: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  pendingPill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: Colors.badgeDark,
  },
  pendingText: {
    fontFamily: Fonts.display,
    fontSize: 11,
    letterSpacing: 1.3,
    color: Colors.onDark,
  },
});
