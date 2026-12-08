import React, { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { CalendarClock, CheckCircle2 } from "lucide-react-native";
import {
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  Shadows,
  Spacing,
} from "@/src/constants/Styles";
import { getMaintenanceTypeLabel } from "@/src/constants/maintenanceTypes";
import { useLabelsByVehicleId } from "@/src/api/hooks/useLabels";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import { formatDate, formatKm, getOilSpecs } from "@/src/utils/format";
import { LoadingState } from "@/components/ui/LoadingState";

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
    return (
      <LoadingState message="Carregando etiqueta..." />
    );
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
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.plateBadge}>
        <Text style={styles.plateBadgeText}>
          {label.vehicleLicensePlate ?? licensePlate}
        </Text>
      </View>
      {vehicle && (
        <Text style={styles.modelText}>
          {`${vehicle.model} ${vehicle.year}`.trim()}
        </Text>
      )}

      <View style={styles.card}>
        <View style={styles.row}>
          <Field label="Data" value={formatDate(label.createdAt)} />
          <Field label="KM" value={formatKm(label.mileage)} />
        </View>

        <View style={styles.divider} />

        <Text style={styles.fieldLabel}>Óleo</Text>
        {oilSpecs.length > 0 ? (
          <View style={styles.specRow}>
            {oilSpecs.map((value) => (
              <View key={value} style={styles.specPill}>
                <Text style={styles.specPillText}>{value}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.fieldValue}>—</Text>
        )}

        <View style={styles.divider} />

        <Text style={styles.fieldLabel}>Itens trocados</Text>
        {appliedItems.length > 0 ? (
          <View style={styles.itemsList}>
            {appliedItems.map(({ item, name }) => (
              <View key={item.id ?? name} style={styles.itemRow}>
                <CheckCircle2 size={18} color={Colors.primary} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemText}>{name}</Text>
                  <View style={styles.nextChangeRow}>
                    <CalendarClock size={14} color={Colors.textSecondary} />
                    <Text style={styles.nextChangeText}>
                      Próxima troca: {formatDate(item.nextChangeDate)} ou{" "}
                      {formatKm(item.nextChangeInKm)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.fieldValue}>—</Text>
        )}

        <View style={styles.divider} />

        <View style={styles.row}>
          <Field label="Loja" value={label.companyName ?? "—"} />
          <Field label="Funcionário" value={label.employeeName ?? "—"} />
        </View>
      </View>
    </ScrollView>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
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
    gap: Spacing.md,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  plateBadge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  plateBadgeText: {
    fontFamily: Fonts.heading,
    fontSize: FontSizes.lg,
    letterSpacing: 2,
    color: Colors.badgeDark,
  },
  modelText: {
    fontFamily: Fonts.headingSemibold,
    fontSize: FontSizes.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  field: {
    flex: 1,
  },
  fieldLabel: {
    fontFamily: Fonts.bodySemibold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  fieldValue: {
    fontFamily: Fonts.heading,
    fontSize: FontSizes.md,
    color: Colors.badgeDark,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  specRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  specPill: {
    backgroundColor: Colors.badgeNeutral,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  specPillText: {
    fontFamily: Fonts.headingSemibold,
    fontSize: FontSizes.sm,
    color: Colors.primary,
  },
  itemsList: {
    gap: Spacing.sm,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  nextChangeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  nextChangeText: {
    fontFamily: Fonts.body,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  itemText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
});
