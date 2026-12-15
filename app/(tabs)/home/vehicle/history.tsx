import React, { useMemo } from "react";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import { getMaintenanceTypeLabel } from "@/src/constants/maintenanceTypes";
import { useCustomerById } from "@/src/api/hooks/useCustomer";
import { useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import { getApiErrorMessage } from "@/src/api/errors";
import {
  firstName,
  formatDate,
  formatKm,
  formatVehicleName,
  itemsList,
  oilChips,
} from "@/src/utils/format";
import { getNextChange, sortLabelsNewestFirst } from "@/src/utils/nextChange";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionLabel, SpecChip } from "@/components/ui/Brand";
import { PlateHeader } from "@/components/ui/PlateHeader";
import { ringStatusColor, StatusPill } from "@/components/ui/StatusRing";

/** P10 Histórico completo da placa: todas as trocas, de todas as lojas. */
export default function PlateHistoryScreen() {
  const params = useLocalSearchParams<{ licensePlate?: string }>();
  const licensePlate = params.licensePlate ?? "";

  const { data: vehicle, isLoading, error, refetch } = useVehicleByLicensePlate(licensePlate);
  const { data: customer } = useCustomerById(vehicle?.customerId ?? "");

  const labels = useMemo(() => sortLabelsNewestFirst(vehicle?.labels), [vehicle]);
  const next = useMemo(() => getNextChange(labels), [labels]);

  if (error && !vehicle) {
    return (
      <LoadingState
        message={getApiErrorMessage(error, "Não foi possível carregar o histórico.")}
        onRetry={() => refetch()}
      />
    );
  }
  if (isLoading || !vehicle) {
    return <LoadingState message="Carregando histórico..." />;
  }

  return (
    <SafeScreen>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingTop: 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <PlateHeader plate={vehicle.licensePlate} backLabel="Voltar para a placa" />

        <View style={styles.titleBlock}>
          <SectionLabel color={Colors.primary}>
            {formatVehicleName(vehicle).toUpperCase()}
          </SectionLabel>
          <Text style={styles.h1}>Histórico completo</Text>
          <Text style={styles.subtitle}>
            Cliente: {customer?.name ?? "…"} · todas as lojas
          </Text>
        </View>

        <View style={styles.nextCard}>
          <View style={styles.diamondBox}>
            <View style={[styles.diamond, { backgroundColor: ringStatusColor(next.status) }]} />
          </View>
          <View style={styles.nextText}>
            <Text style={styles.nextTitle}>Próxima troca</Text>
            <Text style={styles.nextSub}>
              {next.date ? `${next.date} ou ${next.km}` : "Sem previsão"}
            </Text>
          </View>
          <StatusPill status={next.status} small />
        </View>

        {labels.length === 0 ? (
          <Text style={styles.empty}>Nenhuma troca registrada nesta placa.</Text>
        ) : (
          labels.map((label) => {
            const items = label.itemsApplied ?? [];
            const names = items
              .map(getMaintenanceTypeLabel)
              .filter((name): name is string => !!name);
            const oil = items.find((item) => item.providedServiceId === 1) ?? items[0];
            const specs = oilChips(oil);
            return (
              <View key={label.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardDate}>{formatDate(label.createdAt)}</Text>
                  <Text style={styles.cardKm}>{formatKm(label.mileage)}</Text>
                </View>
                <Text style={styles.cardStore}>
                  {label.companyName ?? "Loja não informada"}
                  {label.employeeName ? ` · por ${firstName(label.employeeName)}` : ""}
                </Text>
                {specs.length > 0 && (
                  <View style={styles.chips}>
                    {specs.map((spec) => (
                      <SpecChip key={spec} label={spec} small />
                    ))}
                  </View>
                )}
                <Text style={styles.cardItems}>{itemsList(names)}</Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 14,
  },
  titleBlock: {
    gap: 6,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 26,
    lineHeight: 28,
    textTransform: "uppercase",
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  nextCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  diamondBox: {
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
  nextText: {
    flex: 1,
  },
  nextTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  nextSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 12,
  },
  cardDate: {
    fontFamily: Fonts.display,
    fontSize: 17,
    color: Colors.textPrimary,
  },
  cardKm: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  cardStore: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  cardItems: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  empty: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 12,
  },
});
