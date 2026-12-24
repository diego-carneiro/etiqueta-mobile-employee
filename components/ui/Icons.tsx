import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Colors } from "@/src/constants/Styles";

/** Ícones de traço do canvas "App Parceiro" (viewBox 24). */
type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

const stroke = (color: string, width: number) => ({
  fill: "none",
  stroke: color,
  strokeWidth: width,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

const icon =
  (paths: string[], defaultWidth: number) =>
  ({ size = 24, color = Colors.badgeDark, strokeWidth = defaultWidth }: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {paths.map((d) => (
        <Path key={d} d={d} {...stroke(color, strokeWidth)} />
      ))}
    </Svg>
  );

export const BackIcon = icon(["M15 5l-7 7 7 7"], 2.4);
export const ChevronRightIcon = icon(["M9 6l6 6-6 6"], 2.4);
export const PlusIcon = icon(["M12 5v14M5 12h14"], 2.6);
export const CheckMarkIcon = icon(["M5 12.5l4.5 4.5L19 7.5"], 3);
export const WhatsAppIcon = icon(["M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"], 2.2);
export const StoreIcon = icon(["M4 10l1.5-5h13L20 10M4 10v10h16V10M4 10h16M9 20v-5h6v5"], 2);
export const BellIcon = icon(["M6 9a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9zM10 19a2 2 0 0 0 4 0"], 2);
export const LogoutIcon = icon(["M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"], 2.2);

export function SearchIcon({ size = 20, color = "#FFFFFF", strokeWidth = 2.4 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={11} cy={11} r={7} {...stroke(color, strokeWidth)} />
      <Path d="M20 20l-4-4" {...stroke(color, strokeWidth)} />
    </Svg>
  );
}

export function LockIcon({ size = 22, color = Colors.primary, strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={5} y={10} width={14} height={10} rx={2} {...stroke(color, strokeWidth)} />
      <Path d="M8 10V7a4 4 0 0 1 8 0v3" {...stroke(color, strokeWidth)} />
    </Svg>
  );
}

export function HelpIcon({ size = 22, color = Colors.primary, strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9} {...stroke(color, strokeWidth)} />
      <Path
        d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"
        {...stroke(color, strokeWidth)}
      />
    </Svg>
  );
}
