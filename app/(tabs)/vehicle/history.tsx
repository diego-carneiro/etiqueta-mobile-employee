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
import { ChevronRight } from "lucide-react-native";
import { Colors, Fonts, FontSizes, Shadows, Spacing, BorderRadius } from "@/src/constants/Styles";
import { useLabelsByVehicleId } from "@/src/api/hooks/useLabels";
import { formatDate, formatKm } from "@/src/utils/format";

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
          <Text style={styles.emptyText}>Nenhuma etiqueta registrada para este veículo.</Text>
        ) : (
          sorted.map((label) => (
            <TouchableOpacity
              key={label.id}
              style={styles.row}
              activeOpacity={0.7}
              onPress={() =>
                router.push({
                  pathname: "/vehicle/label-detail",
                  params: { vehicleId, licensePlate, labelId: label.id },
                })
              }
            >
              <View style={styles.rowInfo}>
                <Text style={styles.rowDate}>
                  {formatDate(label.createdAt)} · {formatKm(label.mileage)}
                </Text>
                <Text style={styles.rowStore}>
                  Loja {label.companyName ?? "—"}
                </Text>
              </View>
              <ChevronRight size={20} color={Colors.textLight} />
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
    backgroundColor: Colors.cardBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  plateBadgeText: {
    fontFamily: Fonts.heading,
    fontSize: FontSizes.lg,
    letterSpacing: 2,
    color: Colors.badgeDark,
  },
  emptyText: {
    fontFamily: Fonts.body,
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
    textAlign: "center",
    marginTop: Spacing.xl,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowDate: {
    fontFamily: Fonts.headingSemibold,
    fontSize: FontSizes.md,
    color: Colors.badgeDark,
  },
  rowStore: {
    fontFamily: Fonts.body,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
});
