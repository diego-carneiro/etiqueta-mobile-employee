import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronRight, Search, X } from "lucide-react-native";
import { BorderRadius, Colors, Fonts, Spacing } from "@/src/constants/Styles";
import { authStorage } from "@/src/api/authStorage";
import { useEmployeeLabelsLookupInfinite } from "@/src/api/hooks/useLabels";
import type { LabelLookup } from "@/src/api/services/labelsService";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageTitle } from "@/components/ui/Brand";
import { useEmployeeById } from "@/src/api/hooks/useEmployee";

const PLATE_LENGTH = 7;

const normalizePlate = (value: string) =>
  value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, PLATE_LENGTH);

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [employeeId, setEmployeeId] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    authStorage.getUserId().then((id) => setEmployeeId(id ?? ""));
  }, []);

  // Placa completa: filtra no servidor. Parcial: filtra o que já foi carregado.
  const serverPlate = search.length === PLATE_LENGTH ? search : "";

  const {
    data,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useEmployeeLabelsLookupInfinite(employeeId, serverPlate);
  const { data: employee } = useEmployeeById(employeeId);

  const items = useMemo(() => {
    const all = data?.pages.flatMap((page) => page.data ?? []) ?? [];
    if (!search || serverPlate) return all;
    return all.filter((item) =>
      normalizePlate(item.licensePlate ?? "").includes(search),
    );
  }, [data, search, serverPlate]);

  const renderItem = ({ item }: { item: LabelLookup }) => (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.7}
      onPress={() =>
        router.push({
          pathname: "/history/label-detail",
          params: {
            labelId: item.labelId,
            licensePlate: item.licensePlate ?? "",
          },
        })
      }
    >
      <View style={styles.rowInfo}>
        <View style={styles.rowTop}>
          <Text style={styles.rowPlate}>{item.licensePlate ?? "—"}</Text>
          <Text style={styles.rowDate}>
            {[item.generatedDate, item.generatedTime].filter(Boolean).join(" · ")}
          </Text>
        </View>
        <Text style={styles.rowCustomer} numberOfLines={1}>
          {item.customerName ?? "Cliente não informado"}
        </Text>
        {!!item.vehicleName && (
          <Text style={styles.rowVehicle} numberOfLines={1}>
            {item.vehicleName}
          </Text>
        )}
      </View>
      <ChevronRight size={20} color={Colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.lg }]}>
      <View style={styles.header}>
        <PageTitle
          kicker={employee?.companyName?.toUpperCase() ?? undefined}
          title="Histórico"
        />
        <Text style={styles.subtitle}>Etiquetas emitidas por você.</Text>
      </View>

      <View style={styles.searchBox}>
        <Search size={20} color={Colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={(text) => setSearch(normalizePlate(text))}
          placeholder="Buscar por placa"
          placeholderTextColor={Colors.textLight}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          importantForAutofill="no"
          maxLength={PLATE_LENGTH}
        />
        {!!search && (
          <TouchableOpacity onPress={() => setSearch("")} hitSlop={8}>
            <X size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {isLoading || !employeeId ? (
        <LoadingState message="Carregando histórico..." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.labelId}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {isError
                ? "Não foi possível carregar o histórico."
                : search
                  ? "Nenhuma etiqueta encontrada para esta placa."
                  : "Nenhuma etiqueta registrada ainda."}
            </Text>
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator
                color={Colors.primary}
                style={styles.footerLoading}
              />
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 20,
  },
  header: {
    gap: 6,
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.cardBg,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 54,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.display,
    fontSize: 17,
    letterSpacing: 2,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  listContent: {
    paddingBottom: Spacing.xl,
    gap: 12,
  },
  emptyText: {
    fontFamily: Fonts.body,
    color: Colors.textSecondary,
    fontSize: 15,
    textAlign: "center",
    marginTop: Spacing.xl,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowInfo: {
    flex: 1,
    gap: 4,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  rowPlate: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.textPrimary,
    letterSpacing: 1.8,
  },
  rowDate: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  rowCustomer: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  rowVehicle: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footerLoading: {
    marginVertical: Spacing.md,
  },
});
