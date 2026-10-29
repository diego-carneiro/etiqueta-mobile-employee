import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Shadows,
  Spacing,
} from "@/src/constants/Styles";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import type { Label, LabelItem } from "@/src/api/services/labelsService";

const getParamValue = (value: string | string[] | undefined, fallback: string) => {
  if (Array.isArray(value)) {
    return value[0] ?? fallback;
  }

  return value ?? fallback;
};

const allItems = (labels: Label[]): LabelItem[] =>
  labels.flatMap((label) => label.itemsApplied ?? []);

const describeItems = (items: LabelItem[]) =>
  items
    .map((item) => item.maintenanceTypeName)
    .filter((name): name is string => !!name)
    .join(" / ");

const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--/--/----";
  return date.toLocaleDateString("pt-BR");
};

export default function CustomerInfoPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    customerName?: string;
    vehicleModel?: string;
    licensePlate?: string;
    vehicleId?: string;
  }>();

  const customerName = getParamValue(params.customerName, "Cliente não informado");
  const licensePlate = getParamValue(params.licensePlate, "Placa não informada");
  const vehicleId = getParamValue(params.vehicleId, "");

  const { data: vehicle, isFetching } = useVehicleByLicensePlate(licensePlate);

  const sortedLabels = useMemo(() => {
    if (!vehicle?.labels) return [];
    return [...vehicle.labels].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [vehicle]);

  const latestSpecs = useMemo(() => {
    const items = sortedLabels[0]?.itemsApplied ?? [];
    return items[0] ?? null;
  }, [sortedLabels]);

  const daysToNextChange = useMemo(() => {
    const items = allItems(sortedLabels).filter((item) => !item.isExpired);
    if (items.length === 0) return null;

    const nextDates = items
      .map((item) => new Date(item.nextChangeDate).getTime())
      .filter((time) => !Number.isNaN(time));

    if (nextDates.length === 0) return null;

    const soonest = Math.min(...nextDates);
    const diffMs = soonest - Date.now();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }, [sortedLabels]);

  const timelineEntries = useMemo(
    () =>
      sortedLabels.slice(0, 3).map((label) => ({
        id: label.id,
        date: formatDate(label.createdAt),
        description: describeItems(label.itemsApplied ?? []) || "Etiqueta lançada",
      })),
    [sortedLabels],
  );

  const handleOpenHistory = () => {
    router.push({
      pathname: "/vehicle/history",
      params: { vehicleId, licensePlate },
    });
  };

  const handleNewLabel = () => {
    if (!vehicleId) {
      Alert.alert("Veículo não informado", "Não foi possível abrir nova etiqueta.");
      return;
    }

    router.push({
      pathname: "/vehicle/label",
      params: {
        vehicleId,
        licensePlate,
        model: vehicle?.model ?? "",
      },
    });
  };

  if (isFetching && !vehicle) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.plateBadge}>
          <Text style={styles.plateBadgeText}>{licensePlate}</Text>
        </View>

        <View style={styles.badgeRow}>
          <View style={styles.pillLight}>
            <Text style={styles.pillLightText}>{customerName}</Text>
          </View>
          <View style={styles.pillLight}>
            <Text style={styles.pillLightText}>
              {vehicle ? `${vehicle.model} ${vehicle.year}` : "—"}
            </Text>
          </View>
        </View>

        {latestSpecs && (
          <View style={styles.badgeRow}>
            {[latestSpecs.brand, latestSpecs.viscosity, latestSpecs.composition, latestSpecs.packageType]
              .filter((value): value is string => !!value)
              .map((value) => (
                <View key={value} style={styles.pillDark}>
                  <Text style={styles.pillDarkText}>{value}</Text>
                </View>
              ))}
          </View>
        )}

        {daysToNextChange !== null && (
          <View style={styles.counterCircleOuter}>
            <View style={styles.counterCircleInner}>
              <Text style={styles.counterLabel}>AVISO</Text>
              <Text style={styles.counterValue}>
                {Math.max(daysToNextChange, 0)} DIAS
              </Text>
              <Text style={styles.counterCaption}>
                PARA A PRÓXIMA MANUTENÇÃO
              </Text>
            </View>
          </View>
        )}

        {timelineEntries.length > 0 && (
          <View style={styles.timeline}>
            {timelineEntries.map((entry, index) => (
              <View key={entry.id} style={styles.timelineRow}>
                <View style={styles.timelineDot} />
                {index < timelineEntries.length - 1 && (
                  <View style={styles.timelineLine} />
                )}
                <Text style={styles.timelineText}>
                  {entry.date}: {entry.description}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomActions}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleOpenHistory}>
          <Text style={styles.primaryButtonText}>Histórico completo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={handleNewLabel}>
          <Text style={styles.secondaryButtonText}>Nova etiqueta</Text>
        </TouchableOpacity>
      </View>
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
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.md,
  },
  scrollContent: {
    paddingBottom: Spacing.lg,
  },
  plateBadge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  plateBadgeText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    letterSpacing: 2,
    color: Colors.textPrimary,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  pillLight: {
    backgroundColor: Colors.badgeNeutral,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  pillLightText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.textPrimary,
  },
  pillDark: {
    backgroundColor: Colors.badgeDark,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  pillDarkText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.cardBg,
  },
  counterCircleOuter: {
    alignSelf: "center",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: Spacing.xl,
    ...Shadows.counter,
  },
  counterCircleInner: {
    width: 172,
    height: 172,
    borderRadius: 86,
    borderWidth: 3,
    borderColor: Colors.cardBg,
    alignItems: "center",
    justifyContent: "center",
  },
  counterLabel: {
    color: Colors.cardBg,
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    letterSpacing: 1,
  },
  counterValue: {
    color: Colors.cardBg,
    fontSize: FontSizes.xxxl,
    fontWeight: FontWeights.bold,
    marginVertical: 4,
  },
  counterCaption: {
    color: Colors.cardBg,
    fontSize: 10,
    fontWeight: FontWeights.semibold,
    textAlign: "center",
    paddingHorizontal: Spacing.md,
  },
  timeline: {
    marginTop: Spacing.md,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingBottom: Spacing.lg,
    position: "relative",
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    marginRight: Spacing.sm,
    marginTop: 4,
  },
  timelineLine: {
    position: "absolute",
    left: 5,
    top: 16,
    bottom: 0,
    width: 2,
    backgroundColor: Colors.border,
  },
  timelineText: {
    flex: 1,
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
  },
  bottomActions: {
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    ...Shadows.button,
  },
  primaryButtonText: {
    color: Colors.cardBg,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },
  secondaryButton: {
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    ...Shadows.button,
  },
  secondaryButtonText: {
    color: Colors.cardBg,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },
});
