import React, { useMemo } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { CheckCircle2 } from "lucide-react-native";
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

/** Detalhe de uma etiqueta já registrada — somente leitura. */
export default function LabelDetailScreen() {
  const params = useLocalSearchParams<{
    labelId?: string;
    vehicleId?: string;
    licensePlate?: string;
  }>();

  const labelId = params.labelId ?? "";
  const vehicleId = params.vehicleId ?? "";
  const licensePlate = params.licensePlate ?? "";

  const { data: labels, isLoading, isError } = useLabelsByVehicleId(vehicleId);
  const { data: vehicle } = useVehicleByLicensePlate(licensePlate);

  const label = useMemo(
    () => labels?.find((item) => item.id === labelId),
    [labels, labelId],
  );

  const items = label?.itemsApplied ?? [];
  const oilSpecs = getOilSpecs(items[0]);
  const itemNames = items
    .map(getMaintenanceTypeLabel)
    .filter((name): name is string => !!name);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={Colors.primary} size="large" />
        <Text style={styles.loadingText}>Carregando etiqueta...</Text>
      </View>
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
        {itemNames.length > 0 ? (
          <View style={styles.itemsList}>
            {itemNames.map((name) => (
              <View key={name} style={styles.itemRow}>
                <CheckCircle2 size={18} color={Colors.primary} />
                <Text style={styles.itemText}>{name}</Text>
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
  loadingText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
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
    paddingTop: 56,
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
    alignItems: "center",
    gap: Spacing.sm,
  },
  itemText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
});
