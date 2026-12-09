import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { Colors, Fonts, StatusColors } from "@/src/constants/Styles";

export type RingStatus = "ok" | "warning" | "now" | "expired" | "none";

/**
 * Regra do manual (canvas "Aviso da Home"), sempre com a palavra do status:
 * - EM DIA: 15 dias ou mais
 * - ATENÇÃO: 3 a 14 dias
 * - TROQUE JÁ: 0 a 2 dias
 * - VENCIDA: data passou
 * - SEM REGISTRO: nenhuma troca registrada
 */
export const getRingStatus = (days: number | null): RingStatus => {
  if (days === null) return "none";
  if (days < 0) return "expired";
  if (days < 3) return "now";
  if (days < 15) return "warning";
  return "ok";
};

const STATUS: Record<
  RingStatus,
  { color: string; text: string; label: string; icon: "ok" | "alert" }
> = {
  ok: { color: StatusColors.ok, text: Colors.badgeDark, label: "EM DIA", icon: "ok" },
  warning: { color: StatusColors.warning, text: Colors.badgeDark, label: "ATENÇÃO", icon: "alert" },
  now: { color: StatusColors.expired, text: "#FFFFFF", label: "TROQUE JÁ", icon: "alert" },
  expired: { color: StatusColors.expired, text: "#FFFFFF", label: "VENCIDA", icon: "alert" },
  none: { color: StatusColors.pending, text: Colors.badgeDark, label: "SEM REGISTRO", icon: "alert" },
};

export const ringStatusColor = (status: RingStatus) => STATUS[status].color;
export const ringStatusLabel = (status: RingStatus) => STATUS[status].label;

const ICON_PATH = {
  ok: "M5 12.5l4.5 4.5L19 7.5",
  alert: "M12 7v6M12 17h.01",
};

/** Pílula colorida com o ícone e a palavra do status. */
export function StatusPill({
  status,
  small = false,
  style,
}: {
  status: RingStatus;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const s = STATUS[status];
  return (
    <View style={[styles.pill, small && styles.pillSmall, { backgroundColor: s.color }, style]}>
      {!small && (
        <Svg width={16} height={16} viewBox="0 0 24 24">
          <Path
            d={ICON_PATH[s.icon]}
            fill="none"
            stroke={s.text}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      )}
      <Text style={[styles.pillText, small && styles.pillTextSmall, { color: s.text }]}>
        {s.label}
      </Text>
    </View>
  );
}

type Props = {
  /** Dias até a próxima troca (negativo = vencida). null = sem registro. */
  days: number | null;
  /** Intervalo total da troca em dias, para o preenchimento do anel. */
  intervalDays?: number;
  /** Data e KM da próxima troca, para a legenda. */
  date?: string;
  km?: string;
  compact?: boolean;
  /** Tarja de status acima do anel (P03, ajuste 2B.1) em vez de abaixo. */
  pillOnTop?: boolean;
};

/** Anel da próxima troca (componente "StatusTroca" do canvas). */
export function StatusRing({
  days,
  intervalDays = 180,
  date,
  km,
  compact = false,
  pillOnTop = false,
}: Props) {
  const status = getRingStatus(days);
  const s = STATUS[status];
  const size = compact ? 210 : 260;
  const k = size / 260;
  const R = 110;
  const C = 2 * Math.PI * R;

  let top: string;
  let number: string;
  let unit: string;
  let frac: number;
  if (days === null) {
    top = "NENHUMA";
    number = "—";
    unit = "TROCA AINDA";
    frac = 0;
  } else if (days < 0) {
    top = "VENCIDA HÁ";
    number = String(Math.abs(days));
    unit = Math.abs(days) === 1 ? "DIA" : "DIAS";
    frac = 1;
  } else if (days === 0) {
    top = "A TROCA É";
    number = "HOJE";
    unit = "";
    frac = 0.02;
  } else {
    top = "FALTAM";
    number = String(days);
    unit = days === 1 ? "DIA" : "DIAS";
    frac = Math.max(0.02, Math.min(1, days / intervalDays));
  }

  const legend =
    days === null || compact || !date
      ? null
      : days < 0
        ? `Era até ${date}${km ? ` ou ${km}` : ""}`
        : `Até ${date}${km ? ` ou ${km}` : ""}, o que chegar antes`;

  return (
    <View
      style={styles.container}
      accessibilityLabel={
        days === null ? "Sem troca registrada" : `${s.label}: ${top.toLowerCase()} ${number} ${unit.toLowerCase()}`
      }
    >
      {pillOnTop && <StatusPill status={status} />}
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size} viewBox="0 0 260 260">
          <Circle cx={130} cy={130} r={R} fill="#FFFFFF" stroke={Colors.badgeNeutral} strokeWidth={20} />
          <Circle
            cx={130}
            cy={130}
            r={R}
            fill="none"
            stroke={s.color}
            strokeWidth={20}
            strokeLinecap="round"
            strokeDasharray={`${(frac * C).toFixed(1)} ${C.toFixed(1)}`}
            transform="rotate(-90 130 130)"
          />
        </Svg>
        <View style={styles.center}>
          <Text style={[styles.top, { fontSize: Math.round(13 * k) }]}>{top}</Text>
          <Text
            style={[
              styles.number,
              { fontSize: Math.round((number === "HOJE" ? 60 : 76) * k), lineHeight: Math.round((number === "HOJE" ? 66 : 82) * k) },
            ]}
          >
            {number}
          </Text>
          {!!unit && <Text style={[styles.unit, { fontSize: Math.round(20 * k) }]}>{unit}</Text>}
        </View>
      </View>
      {!pillOnTop && <StatusPill status={status} />}
      {!!legend && <Text style={styles.legend}>{legend}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 12,
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  top: {
    fontFamily: Fonts.heading,
    letterSpacing: 2.8,
    color: Colors.textSecondary,
  },
  number: {
    fontFamily: Fonts.display,
    color: Colors.badgeDark,
  },
  unit: {
    fontFamily: Fonts.display,
    letterSpacing: 3.6,
    color: Colors.badgeDark,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  pillSmall: {
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  pillText: {
    fontFamily: Fonts.display,
    fontSize: 14,
    letterSpacing: 2,
  },
  pillTextSmall: {
    fontSize: 11,
    letterSpacing: 1.3,
  },
  legend: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
