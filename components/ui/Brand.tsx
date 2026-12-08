import React from "react";
import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { BorderRadius, Colors, Fonts } from "@/src/constants/Styles";

/** Rótulo de seção em Oxanium espaçado e caixa alta ("ÓLEO DO CARRO"). */
export function SectionLabel({
  children,
  color = Colors.textSecondary,
  style,
}: {
  children: React.ReactNode;
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  return <Text style={[styles.sectionLabel, { color }, style]}>{children}</Text>;
}

/** Título de página: rótulo azul opcional acima e título em caixa alta. */
export function PageTitle({
  kicker,
  title,
  size = 28,
}: {
  kicker?: string;
  title: string;
  size?: number;
}) {
  return (
    <View style={styles.pageTitle}>
      {!!kicker && <SectionLabel color={Colors.primary}>{kicker}</SectionLabel>}
      <Text style={[styles.h1, { fontSize: size, lineHeight: Math.round(size * 1.08) }]}>
        {title}
      </Text>
    </View>
  );
}

/** Cartão branco com contorno, sem sombra. */
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** Chip escuro das especificações do óleo (Mobil, 5W-30...). */
export function SpecChip({ label, small = false }: { label: string; small?: boolean }) {
  return (
    <View style={[styles.specChip, small && styles.specChipSmall]}>
      <Text style={[styles.specChipText, small && styles.specChipTextSmall]}>{label}</Text>
    </View>
  );
}

export function SpecChips({ values }: { values: string[] }) {
  if (values.length === 0) return null;
  return (
    <View style={styles.chipRow}>
      {values.map((value) => (
        <SpecChip key={value} label={value} />
      ))}
    </View>
  );
}

/** Chip azul-claro com visto, para itens trocados. */
export function ItemChip({ label }: { label: string }) {
  return (
    <View style={styles.itemChip}>
      <CheckIcon size={12} color={Colors.primary} strokeWidth={3.4} />
      <Text style={styles.itemChipText}>{label}</Text>
    </View>
  );
}

export function CheckIcon({
  size = 16,
  color = Colors.success,
  strokeWidth = 3,
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M5 12.5l4.5 4.5L19 7.5"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Aviso curto escuro (ex.: "Disponível em breve"). */
export function InlineNotice({ text }: { text: string }) {
  return (
    <View style={styles.notice} accessibilityRole="alert">
      <Text style={styles.noticeText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    letterSpacing: 3.6,
  },
  pageTitle: {
    gap: 6,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 28,
    lineHeight: 30,
    color: Colors.textPrimary,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xxl,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  specChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: Colors.badgeDark,
  },
  specChipSmall: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  specChipTextSmall: {
    fontSize: 12,
    letterSpacing: 0,
  },
  specChipText: {
    fontFamily: Fonts.heading,
    fontSize: 13,
    letterSpacing: 0.5,
    color: Colors.onDark,
  },
  itemChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: Colors.badgeNeutral,
  },
  itemChipText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  notice: {
    backgroundColor: Colors.badgeDark,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  noticeText: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 14,
    color: Colors.onDark,
  },
});
