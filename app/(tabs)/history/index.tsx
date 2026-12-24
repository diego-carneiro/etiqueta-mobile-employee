import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authStorage } from "@/src/api/authStorage";
import { useEmployeeById } from "@/src/api/hooks/useEmployee";
import { useLabelsCount, useLabelsInfinite } from "@/src/api/hooks/useLabels";
import type { Label, LabelsQueryParams } from "@/src/api/services/labelsService";
import { Colors, Fonts } from "@/src/constants/Styles";
import { formatDayTime, serviceSummary } from "@/src/utils/format";
import { lastDaysStart, monthLabelsFilter, todayStart } from "@/src/utils/periods";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageTitle } from "@/components/ui/Brand";
import { FilterPill } from "@/components/ui/Choice";

type Period = "today" | "week" | "month";

const PERIODS: {
  id: Period;
  label: string;
  filter: (employeeId: string) => LabelsQueryParams;
}[] = [
  { id: "today", label: "Hoje", filter: (id) => ({ EmployeeId: id, DateFrom: todayStart() }) },
  { id: "week", label: "7 dias", filter: (id) => ({ EmployeeId: id, DateFrom: lastDaysStart(7) }) },
  // Correção 3: mês atual, o mesmo filtro do "etiquetas este mês" do Perfil.
  { id: "month", label: "Mês", filter: monthLabelsFilter },
];

/** P08 Etiquetas registradas pelo funcionário logado no período. */
export default function StoreLabelsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [employeeId, setEmployeeId] = useState("");
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [period, setPeriod] = useState<Period>("today");

  useEffect(() => {
    authStorage
      .getUserId()
      .then((id) => setEmployeeId(id ?? ""))
      .finally(() => setIsLoadingUser(false));
  }, []);

  const employeeQuery = useEmployeeById(employeeId);
  const employee = employeeQuery.data;
  // Ajustes 5.1 e 5.2: lista e contadores só do funcionário logado.
  const enabled = !!employeeId;

  const filters = useMemo(
    () =>
      Object.fromEntries(
        PERIODS.map((p) => [p.id, p.filter(employeeId)]),
      ) as Record<Period, LabelsQueryParams>,
    [employeeId],
  );

  const countQueries = {
    today: useLabelsCount(filters.today, enabled),
    week: useLabelsCount(filters.week, enabled),
    month: useLabelsCount(filters.month, enabled),
  };
  const counts = {
    today: countQueries.today.data,
    week: countQueries.week.data,
    month: countQueries.month.data,
  };

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useLabelsInfinite(filters[period], enabled);

  const labels = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);

  // Correção 4: só abre com a loja e os números dos filtros prontos (se uma
  // consulta falhar, mostra a tela com o que tiver em vez de travar aqui).
  const isLoadingScreen =
    isLoadingUser ||
    (enabled &&
      [employeeQuery, ...Object.values(countQueries)].some((q) => q.isPending && !q.isError));

  const openPlate = (label: Label) => {
    if (!label.vehicleLicensePlate) return;
    router.push({
      pathname: "/home/customer-info",
      params: { licensePlate: label.vehicleLicensePlate },
    });
  };

  if (isLoadingScreen) {
    return <LoadingState message="Carregando etiquetas..." />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.top}>
        <PageTitle
          kicker={(employee?.companyName ?? " ").toUpperCase()}
          title="Etiquetas registradas"
          size={26}
        />
        <View style={styles.filters} accessibilityRole="radiogroup">
          {PERIODS.map((p) => (
            <FilterPill
              key={p.id}
              label={counts[p.id] === undefined ? p.label : `${p.label} · ${counts[p.id]}`}
              selected={period === p.id}
              onPress={() => setPeriod(p.id)}
            />
          ))}
        </View>
      </View>

      <FlatList
        data={labels}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={refetch}
        refreshing={isRefetching && !isFetchingNextPage}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            activeOpacity={0.7}
            onPress={() => openPlate(item)}
            accessibilityRole="button"
          >
            <View style={styles.rowLine}>
              <Text style={styles.plate}>{item.vehicleLicensePlate ?? "—"}</Text>
              <Text style={styles.time}>{formatDayTime(item.createdAt)}</Text>
            </View>
            <View style={styles.rowLine}>
              <Text style={styles.service} numberOfLines={1}>
                {serviceSummary(item.itemsApplied)}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          isLoading || !enabled ? (
            <ActivityIndicator color={Colors.primary} style={styles.loading} />
          ) : (
            <Text style={styles.empty}>
              {isError
                ? "Não foi possível carregar as etiquetas."
                : "Nenhuma etiqueta registrada neste período."}
            </Text>
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator color={Colors.primary} style={styles.loading} />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  top: {
    paddingHorizontal: 20,
    gap: 14,
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  list: {
    padding: 20,
    paddingTop: 14,
    gap: 10,
  },
  row: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 4,
  },
  rowLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  plate: {
    fontFamily: Fonts.display,
    fontSize: 18,
    letterSpacing: 1.8,
    color: Colors.textPrimary,
  },
  time: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  service: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  loading: {
    marginTop: 24,
  },
  empty: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 24,
  },
});
