import React, { useMemo } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts, Spacing } from "@/src/constants/Styles";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import { formatDate, formatKm, formatVehicleName, getOilSpecs } from "@/src/utils/format";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { Card, CheckIcon, SectionLabel, SpecChips } from "@/components/ui/Brand";
import { Plate } from "@/components/ui/Plate";
import {
  getRingStatus,
  ringStatusColor,
  StatusPill,
  StatusRing,
  type RingStatus,
} from "@/components/ui/StatusRing";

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

const MESSAGE: Record<RingStatus, string> = {
  ok: "Tudo certo com o óleo deste carro.",
  warning: "A troca está chegando. Vale combinar a próxima visita com o cliente.",
  now: "É hora de trocar o óleo deste carro.",
  expired: "A troca passou da data. Vale fazer a troca agora.",
  none: "Ainda não há troca registrada para este carro.",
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
  const licensePlate = getParamValue(params.licensePlate, "");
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

  // Intervalo da troca atual, para o preenchimento do anel.
  const intervalDays =
    nextItem && sortedLabels[0]
      ? Math.max(
          1,
          Math.round(
            (startOfDay(new Date(nextItem.nextChangeDate).getTime()) -
              startOfDay(new Date(sortedLabels[0].createdAt).getTime())) /
              DAY_MS,
          ),
        )
      : 180;

  const ringStatus = getRingStatus(daysToNextChange);
  const nextDate = nextItem ? formatDate(nextItem.nextChangeDate) : undefined;
  const nextKm = nextItem ? formatKm(nextItem.nextChangeInKm) : undefined;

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
    return <LoadingState message="Carregando painel do veículo..." />;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.vehicleCard}>
          <Plate plate={licensePlate} />
          <Text style={styles.vehicleName}>
            {formatVehicleName(vehicle) || "Modelo não informado"}
          </Text>
          <View style={styles.customerRow}>
            <SectionLabel style={styles.customerLabel}>CLIENTE</SectionLabel>
            <Text style={styles.customerName}>{customerName}</Text>
          </View>
          <SpecChips values={latestSpecs} />
        </Card>

        <View style={styles.ringBox}>
          <StatusRing
            days={daysToNextChange}
            intervalDays={intervalDays}
            date={nextDate}
            km={nextKm}
          />
        </View>
        <Text style={styles.message}>{MESSAGE[ringStatus]}</Text>

        <Card style={styles.timelineCard}>
          <SectionLabel>LINHA DO TEMPO</SectionLabel>
          <View>
            <View style={styles.timelineRow}>
              {sortedLabels.length > 0 && <View style={styles.timelineLine} />}
              <View style={styles.timelineMarker}>
                <View
                  style={[styles.diamond, { backgroundColor: ringStatusColor(ringStatus) }]}
                />
              </View>
              <View style={styles.timelineInfo}>
                <Text style={styles.timelineTitle}>Próxima troca</Text>
                <Text style={styles.timelineSub}>
                  {nextItem ? `${nextDate} ou ${nextKm}` : "Sem previsão"}
                </Text>
              </View>
              <StatusPill status={ringStatus} small />
            </View>

            {sortedLabels.slice(0, 3).map((label, index, list) => (
              <View key={label.id} style={styles.timelineRow}>
                {index < list.length - 1 && <View style={styles.timelineLine} />}
                <View style={[styles.timelineMarker, styles.doneMarker]}>
                  <CheckIcon size={16} color={Colors.success} />
                </View>
                <View style={styles.timelineInfo}>
                  <Text style={styles.timelineTitle}>Manutenção feita</Text>
                  <Text style={styles.timelineSub}>
                    {formatDate(label.createdAt)} · {label.companyName ?? "Loja não informada"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>

      <View style={styles.bottomActions}>
        <Button title="Nova etiqueta" onPress={handleNewLabel} />
        <Button title="Histórico completo" variant="secondary" onPress={handleOpenHistory} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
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
  customerRow: {
    alignItems: "center",
    gap: 2,
  },
  customerLabel: {
    fontSize: 10,
    letterSpacing: 2,
  },
  customerName: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  ringBox: {
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  message: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.sm,
  },
  timelineCard: {
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingBottom: 14,
  },
  timelineLine: {
    position: "absolute",
    left: 13,
    top: 28,
    bottom: 0,
    width: 2,
    backgroundColor: Colors.border,
  },
  timelineMarker: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  diamond: {
    width: 17,
    height: 17,
    borderWidth: 2,
    borderColor: Colors.badgeDark,
    transform: [{ rotate: "45deg" }],
  },
  doneMarker: {
    borderRadius: 14,
    backgroundColor: Colors.badgeDark,
  },
  timelineInfo: {
    flex: 1,
  },
  timelineTitle: {
    fontFamily: Fonts.bodyExtraBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  timelineSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  bottomActions: {
    gap: Spacing.sm,
    paddingHorizontal: 20,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
});
