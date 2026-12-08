import React, { useMemo } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  Spacing,
  StatusColors,
} from "@/src/constants/Styles";
import { getMaintenanceTypeLabel } from "@/src/constants/maintenanceTypes";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import type { Label } from "@/src/api/services/labelsService";
import { formatDate, formatKm, getOilSpecs } from "@/src/utils/format";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";

const DAY_MS = 1000 * 60 * 60 * 24;

const getParamValue = (value: string | string[] | undefined, fallback: string) => {
  if (Array.isArray(value)) {
    return value[0] ?? fallback;
  }

  return value ?? fallback;
};

const startOfDay = (time: number) => {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

const describeItems = (label: Label) =>
  (label.itemsApplied ?? [])
    .map(getMaintenanceTypeLabel)
    .filter((name): name is string => !!name)
    .join(" / ");

type RingStatus = "ok" | "warning" | "expired" | "pending";

/**
 * Regra do anel:
 * - azul: pendente (veículo sem etiqueta registrada / sem data de próxima troca)
 * - vermelho: vencido
 * - laranja: até 9 dias
 * - verde: 10 dias ou mais
 */
const getRingStatus = (days: number | null): RingStatus => {
  if (days === null) return "pending";
  if (days < 0) return "expired";
  if (days <= 9) return "warning";
  return "ok";
};

const RING_LABEL: Record<RingStatus, string> = {
  ok: "EM DIA",
  warning: "AVISO",
  expired: "VENCIDO",
  pending: "PENDENTE",
};

const pluralDays = (n: number) => (n === 1 ? "1 DIA" : `${n} DIAS`);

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

  const latestSpecs = useMemo(
    () => getOilSpecs(sortedLabels[0]?.itemsApplied?.[0]),
    [sortedLabels],
  );

  // Item com a próxima troca mais próxima, considerando só a etiqueta mais
  // recente (as anteriores já foram substituídas por ela).
  const nextItem = useMemo(() => {
    const items = (sortedLabels[0]?.itemsApplied ?? []).filter(
      (item) => !Number.isNaN(new Date(item.nextChangeDate).getTime()),
    );
    if (items.length === 0) return null;
    return items.reduce((soonest, item) =>
      new Date(item.nextChangeDate) < new Date(soonest.nextChangeDate)
        ? item
        : soonest,
    );
  }, [sortedLabels]);

  // Dias até a próxima troca (data definida pelo backend: data da etiqueta +
  // intervalo do item, hoje 6 meses). Negativo = vencido.
  const daysToNextChange = nextItem
    ? Math.round(
        (startOfDay(new Date(nextItem.nextChangeDate).getTime()) -
          startOfDay(Date.now())) /
          DAY_MS,
      )
    : null;

  const ringStatus = getRingStatus(daysToNextChange);
  const ringColor = StatusColors[ringStatus];

  const ringValue =
    daysToNextChange === null
      ? "—"
      : daysToNextChange === 0
        ? "HOJE"
        : pluralDays(Math.abs(daysToNextChange));

  const ringCaption =
    ringStatus === "pending"
      ? "NENHUMA ETIQUETA REGISTRADA"
      : ringStatus === "expired"
        ? "DE ATRASO NA MANUTENÇÃO"
        : daysToNextChange === 0
          ? "É O DIA DA PRÓXIMA MANUTENÇÃO"
          : "PARA A PRÓXIMA MANUTENÇÃO";

  const timelineEntries = useMemo(
    () =>
      sortedLabels.slice(0, 3).map((label) => ({
        id: label.id,
        date: formatDate(label.createdAt),
        description: describeItems(label) || "Etiqueta registrada",
      })),
    [sortedLabels],
  );

  const handleOpenHistory = () => {
    router.push({
      pathname: "/home/vehicle/history",
      params: { vehicleId, licensePlate },
    });
  };

  const handleNewLabel = () => {
    if (!vehicleId) {
      Alert.alert("Veículo não informado", "Não foi possível abrir nova etiqueta.");
      return;
    }

    router.push({
      pathname: "/home/vehicle/label",
      params: { vehicleId, licensePlate },
    });
  };

  if (isFetching && !vehicle) {
    return (
      <LoadingState message="Carregando painel do veículo..." />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <View style={styles.plateBadge}>
            <Text style={styles.plateBadgeText}>{licensePlate}</Text>
          </View>
          <Image
            source={require("@/assets/images/ed-isotipo-azul.png")}
            style={styles.isotipo}
            resizeMode="contain"
            accessibilityLabel="Etiqueta Digital"
          />
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Cliente</Text>
            <Text style={styles.infoValue}>{customerName}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Veículo</Text>
            <Text style={styles.infoValue}>
              {vehicle ? `${vehicle.model} ${vehicle.year}`.trim() : "—"}
            </Text>
          </View>
        </View>

        {latestSpecs.length > 0 && (
          <View style={styles.badgeRow}>
            {latestSpecs.map((value) => (
              <View key={value} style={styles.specPill}>
                <Text style={styles.specPillText}>{value}</Text>
              </View>
            ))}
          </View>
        )}

        <View
          style={[
            styles.counterCircleOuter,
            { backgroundColor: ringColor, shadowColor: ringColor },
          ]}
        >
          <View style={styles.counterCircleInner}>
            <Text style={styles.counterLabel}>{RING_LABEL[ringStatus]}</Text>
            <Text style={styles.counterValue}>{ringValue}</Text>
            <Text style={styles.counterCaption}>{ringCaption}</Text>
          </View>
        </View>

        {nextItem && (
          <View style={styles.nextChangeBox}>
            <Text style={styles.nextChangeLabel}>Próxima troca</Text>
            <Text style={styles.nextChangeValue}>
              {formatDate(nextItem.nextChangeDate)} ou{" "}
              {formatKm(nextItem.nextChangeInKm)}
            </Text>
            <Text style={styles.nextChangeHint}>O que vencer primeiro</Text>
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
                  <Text style={styles.timelineDate}>{entry.date}: </Text>
                  {entry.description}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomActions}>
        <Button title="Nova etiqueta" onPress={handleNewLabel} />
        <Button
          title="Histórico completo"
          variant="secondary"
          onPress={handleOpenHistory}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  scrollContent: {
    paddingBottom: Spacing.lg,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  isotipo: {
    height: 48,
    width: 77,
  },
  nextChangeBox: {
    alignItems: "center",
    marginTop: -Spacing.md,
    marginBottom: Spacing.md,
  },
  nextChangeLabel: {
    fontFamily: Fonts.bodySemibold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  nextChangeValue: {
    fontFamily: Fonts.heading,
    fontSize: FontSizes.lg,
    color: Colors.badgeDark,
  },
  nextChangeHint: {
    fontFamily: Fonts.body,
    fontSize: FontSizes.xs,
    color: Colors.textLight,
  },
  plateBadge: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  plateBadgeText: {
    fontFamily: Fonts.heading,
    fontSize: FontSizes.lg,
    letterSpacing: 2,
    color: Colors.badgeDark,
  },
  infoRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  infoBox: {
    flex: 1,
  },
  infoLabel: {
    fontFamily: Fonts.bodySemibold,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontFamily: Fonts.headingSemibold,
    fontSize: FontSizes.md,
    color: Colors.badgeDark,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  specPill: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  specPillText: {
    fontFamily: Fonts.headingSemibold,
    fontSize: FontSizes.sm,
    color: Colors.primary,
  },
  counterCircleOuter: {
    alignSelf: "center",
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: Spacing.xl,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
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
    fontFamily: Fonts.bodyBold,
    color: Colors.cardBg,
    fontSize: FontSizes.xs,
    letterSpacing: 1,
  },
  counterValue: {
    fontFamily: Fonts.heading,
    color: Colors.cardBg,
    fontSize: FontSizes.xxxl,
    marginVertical: 4,
  },
  counterCaption: {
    fontFamily: Fonts.bodySemibold,
    color: Colors.cardBg,
    fontSize: 10,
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
    fontFamily: Fonts.body,
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
  },
  timelineDate: {
    fontFamily: Fonts.headingSemibold,
    color: Colors.badgeDark,
  },
  bottomActions: {
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
});
