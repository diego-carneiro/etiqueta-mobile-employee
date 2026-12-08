import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts, Spacing } from "@/src/constants/Styles";
import { getMaintenanceTypeLabel } from "@/src/constants/maintenanceTypes";
import { useLabelsByVehicleId } from "@/src/api/hooks/useLabels";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import type { Label } from "@/src/api/services/labelsService";
import { formatDate, formatKm, formatVehicleName } from "@/src/utils/format";
import { LoadingState } from "@/components/ui/LoadingState";
import { Card, ItemChip, SectionLabel } from "@/components/ui/Brand";

const itemNames = (label: Label) =>
  (label.itemsApplied ?? [])
    .map(getMaintenanceTypeLabel)
    .filter((name): name is string => !!name);

/** Todas as trocas de um veículo (canvas C10, "Todas as trocas"). */
export default function VehicleHistoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    vehicleId?: string;
    licensePlate?: string;
  }>();

  const vehicleId = params.vehicleId ?? "";
  const licensePlate = params.licensePlate ?? "";

  const { data: labels, isFetching } = useLabelsByVehicleId(vehicleId);
  const { data: vehicle } = useVehicleByLicensePlate(licensePlate);

  const sorted = useMemo(
    () =>
      [...(labels ?? [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [labels],
  );

  if (isFetching && !labels) {
    return <LoadingState message="Carregando histórico..." />;
  }

  const kicker = [formatVehicleName(vehicle && { ...vehicle, year: null }), licensePlate]
    .filter(Boolean)
    .join(" · ")
    .toUpperCase();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {!!kicker && <SectionLabel color={Colors.primary}>{kicker}</SectionLabel>}
      <SectionLabel style={styles.listLabel}>TODAS AS TROCAS</SectionLabel>

      {sorted.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma etiqueta registrada para este veículo.</Text>
      ) : (
        sorted.map((label) => (
          <TouchableOpacity
            key={label.id}
            activeOpacity={0.7}
            onPress={() =>
              router.push({
                pathname: "/home/vehicle/label-detail",
                params: { vehicleId, licensePlate, labelId: label.id },
              })
            }
          >
            <Card style={styles.row}>
              <View style={styles.rowTop}>
                <Text style={styles.rowDate}>{formatDate(label.createdAt)}</Text>
                <Text style={styles.rowKm}>{formatKm(label.mileage)}</Text>
              </View>
              <Text style={styles.rowStore}>
                {label.companyName ?? "Loja não informada"}
              </Text>
              <View style={styles.chips}>
                {itemNames(label).map((name) => (
                  <ItemChip key={name} label={name} />
                ))}
              </View>
            </Card>
          </TouchableOpacity>
        ))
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
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: 12,
  },
  listLabel: {
    marginTop: 4,
  },
  emptyText: {
    fontFamily: Fonts.body,
    color: Colors.textSecondary,
    fontSize: 15,
    textAlign: "center",
    marginTop: Spacing.xl,
  },
  row: {
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 8,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 12,
  },
  rowDate: {
    fontFamily: Fonts.display,
    fontSize: 18,
    letterSpacing: 0.4,
    color: Colors.textPrimary,
  },
  rowKm: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  rowStore: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
});
