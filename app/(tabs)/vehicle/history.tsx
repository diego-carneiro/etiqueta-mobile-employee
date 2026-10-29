import React, { useMemo } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, FontSizes, FontWeights, Shadows, Spacing, BorderRadius } from "@/src/constants/Styles";
import { useLabelsByVehicleId } from "@/src/api/hooks/useLabels";

const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--/--/----";
  return date.toLocaleDateString("pt-BR");
};

export default function VehicleHistoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    vehicleId?: string;
    licensePlate?: string;
  }>();

  const vehicleId = params.vehicleId ?? "";
  const licensePlate = params.licensePlate ?? "";

  const { data: labels, isFetching } = useLabelsByVehicleId(vehicleId);

  const sorted = useMemo(
    () =>
      [...(labels ?? [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [labels],
  );

  if (isFetching && !labels) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.plateBadge}>
        <Text style={styles.plateBadgeText}>{licensePlate}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {sorted.length === 0 ? (
          <Text style={styles.emptyText}>Nenhuma etiqueta lançada para este veículo.</Text>
        ) : (
          sorted.map((label) => (
            <TouchableOpacity
              key={label.id}
              style={styles.row}
              activeOpacity={0.7}
              onPress={() =>
                router.push({
                  pathname: "/vehicle/label",
                  params: { vehicleId, licensePlate, labelId: label.id },
                })
              }
            >
              <Text style={styles.rowText}>
                {formatDate(label.createdAt)} loja {label.companyName ?? "—"}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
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
    paddingHorizontal: Spacing.lg,
    paddingTop: 56,
  },
  plateBadge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  plateBadgeText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    letterSpacing: 2,
    color: Colors.textPrimary,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    textAlign: "center",
    marginTop: Spacing.xl,
  },
  row: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  rowText: {
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
  },
});
