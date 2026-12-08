import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Colors, Fonts, Spacing } from "@/src/constants/Styles";
import { getMaintenanceTypeLabel } from "@/src/constants/maintenanceTypes";
import { useLabelsByVehicleId } from "@/src/api/hooks/useLabels";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import {
  formatDate,
  formatKm,
  formatVehicleName,
  getOilSpecs,
} from "@/src/utils/format";
import { LoadingState } from "@/components/ui/LoadingState";
import { Card, CheckIcon, SectionLabel, SpecChips } from "@/components/ui/Brand";
import { Plate } from "@/components/ui/Plate";

/** Detalhe de uma etiqueta já registrada — somente leitura. */
export default function LabelDetailScreen() {
  const params = useLocalSearchParams<{
    labelId?: string;
    vehicleId?: string;
    licensePlate?: string;
  }>();

  const labelId = params.labelId ?? "";
  const licensePlate = params.licensePlate ?? "";

  // Pelo Histórico (lookup) só temos a placa: o veículo vem dela.
  const { data: vehicle, isLoading: isLoadingVehicle } =
    useVehicleByLicensePlate(licensePlate);
  const vehicleId = params.vehicleId || vehicle?.id || "";
  const {
    data: labels,
    isLoading: isLoadingLabels,
    isError,
  } = useLabelsByVehicleId(vehicleId);
  const isLoading = isLoadingLabels || (!params.vehicleId && isLoadingVehicle);

  const label = useMemo(
    () => labels?.find((item) => item.id === labelId),
    [labels, labelId],
  );

  const items = label?.itemsApplied ?? [];
  const oilSpecs = getOilSpecs(items[0]);
  const appliedItems = items
    .map((item) => ({ item, name: getMaintenanceTypeLabel(item) }))
    .filter((entry): entry is { item: typeof entry.item; name: string } => !!entry.name);

  if (isLoading) {
    return <LoadingState message="Carregando etiqueta..." />;
  }

  if (isError || !label) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>
          Não foi possível carregar esta etiqueta.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Card style={styles.vehicleCard}>
        <Plate plate={label.vehicleLicensePlate ?? licensePlate} />
        {!!vehicle && <Text style={styles.vehicleName}>{formatVehicleName(vehicle)}</Text>}
        <SpecChips values={oilSpecs} />
      </Card>

      <Card style={styles.factsCard}>
        <Fact label="DATA" value={formatDate(label.createdAt)} />
        <View style={styles.factDivider} />
        <Fact label="KM" value={formatKm(label.mileage)} />
      </Card>

      <View style={styles.section}>
        <SectionLabel>ITENS DE MANUTENÇÃO</SectionLabel>
        {appliedItems.length > 0 ? (
          <Card style={styles.list}>
            {appliedItems.map(({ item, name }, index) => (
              <View
                key={item.id ?? name}
                style={[styles.listItem, index > 0 && styles.listItemBorder]}
              >
                <CheckIcon size={16} color={Colors.primary} strokeWidth={3} />
                <View style={styles.listItemInfo}>
                  <Text style={styles.listItemName}>{name}</Text>
                  <Text style={styles.listItemNext}>
                    Próxima troca: {formatDate(item.nextChangeDate)} ou{" "}
                    {formatKm(item.nextChangeInKm)}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        ) : (
          <Text style={styles.emptyText}>Nenhum item registrado.</Text>
        )}
      </View>

      <Card style={styles.factsCard}>
        <Fact label="LOJA" value={label.companyName ?? "—"} />
        <View style={styles.factDivider} />
        <Fact label="FUNCIONÁRIO" value={label.employeeName ?? "—"} />
      </Card>
    </ScrollView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <SectionLabel style={styles.factLabel}>{label}</SectionLabel>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: 14,
  },
  vehicleCard: {
    padding: 18,
    alignItems: "center",
    gap: 12,
  },
  vehicleName: {
    fontFamily: Fonts.bodyExtraBold,
    fontSize: 17,
    color: Colors.textPrimary,
  },
  factsCard: {
    flexDirection: "row",
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  fact: {
    flex: 1,
    gap: 4,
  },
  factDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 14,
  },
  factLabel: {
    fontSize: 10,
    letterSpacing: 2,
  },
  factValue: {
    fontFamily: Fonts.display,
    fontSize: 17,
    color: Colors.textPrimary,
  },
  section: {
    gap: 8,
  },
  list: {
    borderRadius: 20,
    overflow: "hidden",
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 46,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  listItemBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  listItemInfo: {
    flex: 1,
    gap: 2,
  },
  listItemName: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  listItemNext: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
