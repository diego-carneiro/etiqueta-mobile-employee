import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Check, ChevronDown } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  Spacing,
} from "@/src/constants/Styles";

type Props = {
  label: string;
  value: string;
  options: string[];
  loading?: boolean;
  disabled?: boolean;
  error?: string;
  onSelect: (value: string) => void;
};

/**
 * Campo de seleção que abre a lista em uma folha (modal) com fundo próprio,
 * em vez de um menu flutuante sobre os outros campos.
 */
export function SelectField({
  label,
  value,
  options,
  loading,
  disabled,
  error,
  onSelect,
}: Props) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const isDisabled = disabled || loading;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[
          styles.trigger,
          isDisabled && styles.triggerDisabled,
          !!error && styles.triggerError,
        ]}
        onPress={() => setOpen(true)}
        disabled={isDisabled}
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator size="small" color={Colors.primary} />
        ) : (
          <Text
            style={[styles.triggerText, !value && styles.placeholder]}
            numberOfLines={1}
          >
            {value || "Selecionar"}
          </Text>
        )}
        <ChevronDown size={18} color={Colors.textSecondary} />
      </TouchableOpacity>
      {!!error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>{label}</Text>
          <FlatList
            data={options}
            keyExtractor={(item) => item}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Nenhuma opção disponível.</Text>
            }
            renderItem={({ item }) => {
              const selected = item === value;
              return (
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => {
                    onSelect(item);
                    setOpen(false);
                  }}
                >
                  <Text
                    style={[styles.optionText, selected && styles.optionTextSelected]}
                  >
                    {item}
                  </Text>
                  {selected && <Check size={18} color={Colors.primary} />}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexBasis: "47%",
    flexGrow: 1,
  },
  label: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.xs,
    minHeight: 54,
    backgroundColor: Colors.cardBg,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
  },
  triggerDisabled: {
    opacity: 0.5,
  },
  triggerError: {
    borderColor: Colors.error,
  },
  triggerText: {
    flex: 1,
    fontFamily: Fonts.bodySemibold,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  placeholder: {
    fontFamily: Fonts.body,
    color: Colors.textLight,
  },
  errorText: {
    fontFamily: Fonts.body,
    fontSize: FontSizes.xs,
    color: Colors.error,
    marginTop: 2,
  },
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
  },
  sheet: {
    backgroundColor: Colors.cardBg,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    maxHeight: "60%",
  },
  sheetHandle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.md,
  },
  sheetTitle: {
    fontFamily: Fonts.display,
    fontSize: FontSizes.lg,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: Colors.badgeDark,
    marginBottom: Spacing.sm,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
  },
  optionText: {
    fontFamily: Fonts.body,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  optionTextSelected: {
    fontFamily: Fonts.bodyBold,
    color: Colors.primary,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingVertical: Spacing.lg,
  },
});
