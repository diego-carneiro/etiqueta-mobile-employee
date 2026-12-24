import React, { useEffect, useMemo } from "react";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import { useCustomerById } from "@/src/api/hooks/useCustomer";
import { isNotFoundError, useVehicleByLicensePlate } from "@/src/api/hooks/useVehicles";
import { getApiErrorMessage } from "@/src/api/errors";
import { ApprovalStatus } from "@/src/api/services/vehiclesService";
import {
  formatDate,
  formatKm,
  formatPhone,
  formatVehicleName,
  oilChips,
  serviceSummary,
} from "@/src/utils/format";
import { getNextChange, sortLabelsNewestFirst } from "@/src/utils/nextChange";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionLabel, SpecChip } from "@/components/ui/Brand";
import { CheckMarkIcon, PlusIcon } from "@/components/ui/Icons";
import { PlateHeader } from "@/components/ui/PlateHeader";
import { StatusRing } from "@/components/ui/StatusRing";

const LABELS_PREVIEW = 3;

/** P03 Placa encontrada. */
export default function PlateFoundScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ licensePlate?: string }>();
  const licensePlate = params.licensePlate ?? "";

  const { data: vehicle, error, isLoading, refetch } = useVehicleByLicensePlate(licensePlate);
  const { data: customer } = useCustomerById(vehicle?.customerId ?? "");

  // Placa sem cadastro ou ainda pendente: abre a tela certa no lugar desta.
  useEffect(() => {
    if (isNotFoundError(error)) {
      router.replace({ pathname: "/home/not-found", params: { licensePlate } });
    } else if (vehicle?.approvalStatus === ApprovalStatus.WaitingApproval) {
      router.replace({ pathname: "/home/approve", params: { licensePlate } });
    }
  }, [error, vehicle?.approvalStatus, licensePlate, router]);

  const labels = useMemo(() => sortLabelsNewestFirst(vehicle?.labels), [vehicle]);
  const next = useMemo(() => getNextChange(labels), [labels]);
  // Ajuste 2B.2: óleo da última troca, para quem só vem completar o óleo.
  const lastOil = useMemo(() => {
    const items = labels[0]?.itemsApplied ?? [];
    return oilChips(items.find((item) => item.providedServiceId === 1) ?? items[0]);
  }, [labels]);

  if (error && !vehicle && !isNotFoundError(error)) {
    return (
      <LoadingState
        message={getApiErrorMessage(error, "Não foi possível carregar a placa.")}
        onRetry={() => refetch()}
      />
    );
  }
  if (isLoading || !vehicle || vehicle.approvalStatus === ApprovalStatus.WaitingApproval) {
    return <LoadingState message="Carregando placa..." />;
  }

  return (
    <SafeScreen>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingTop: 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <PlateHeader plate={vehicle.licensePlate} backLabel="Voltar para a busca" />

        <View style={styles.identity}>
          <Text style={styles.carName}>{formatVehicleName(vehicle) || "Modelo não informado"}</Text>
          <Text style={styles.customer}>Cliente: {customer?.name ?? "…"}</Text>
          {customer?.isPreRegistered && (
            <Text style={styles.preRegistered}>
              Pré-cadastro da loja{customer.phoneNumber ? ` · ${formatPhone(customer.phoneNumber)}` : ""}.
              O cliente ainda não usa o app.
            </Text>
          )}
        </View>

        <View style={styles.ring}>
          <StatusRing
            days={next.days}
            intervalDays={next.intervalDays}
            date={next.date}
            km={next.km}
            compact
            pillOnTop
          />
          {lastOil.length > 0 && (
            <View style={styles.oilChips} accessibilityLabel={`Óleo da última troca: ${lastOil.join(", ")}`}>
              {lastOil.map((value) => (
                <SpecChip key={value} label={value} small />
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <SectionLabel>ETIQUETAS DESTA PLACA</SectionLabel>
          <View style={styles.list}>
            {labels.length === 0 ? (
              <Text style={styles.empty}>Nenhuma troca registrada nesta placa.</Text>
            ) : (
              labels.slice(0, LABELS_PREVIEW).map((label, index) => (
                <View key={label.id} style={[styles.row, index > 0 && styles.rowBorder]}>
                  <View style={styles.rowIcon}>
                    <CheckMarkIcon size={16} color={Colors.success} />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>
                      {formatDate(label.createdAt)} · {formatKm(label.mileage)}
                    </Text>
                    <Text style={styles.rowSub} numberOfLines={1}>
                      {serviceSummary(label.itemsApplied)}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            title="Registrar nova troca"
            icon={<PlusIcon size={20} color="#FFFFFF" />}
            style={styles.button}
            onPress={() =>
              router.push({
                pathname: "/home/vehicle/label",
                params: { licensePlate: vehicle.licensePlate },
              })
            }
          />
          <Button
            title="Ver histórico completo"
            variant="secondary"
            style={styles.button}
            onPress={() =>
              router.push({
                pathname: "/home/vehicle/history",
                params: { licensePlate: vehicle.licensePlate },
              })
            }
          />
        </View>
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
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 12,
  },
  identity: {
    alignItems: "center",
    gap: 2,
  },
  carName: {
    fontFamily: Fonts.bodyBold,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  customer: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  preRegistered: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  ring: {
    alignItems: "center",
    gap: 12,
  },
  oilChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
  },
  section: {
    gap: 8,
  },
  list: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  rowIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: Colors.badgeDark,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  rowSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  empty: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
    padding: 14,
  },
  actions: {
    marginTop: "auto",
    gap: 10,
  },
  button: {
    minHeight: 54,
  },
});
