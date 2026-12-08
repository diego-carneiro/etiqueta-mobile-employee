import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MOCK_MODE } from "./config";
import { Fonts } from "../constants/Styles";

/** Selo fixo para deixar claro, no APK, que os dados são simulados. */
export function MockBadge() {
  const insets = useSafeAreaInsets();
  if (!MOCK_MODE) return null;
  return (
    <View pointerEvents="none" style={[styles.badge, { top: insets.top + 2 }]}>
      <Text style={styles.text}>MODO MOCK</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    right: 8,
    zIndex: 9999,
    elevation: 9999,
    backgroundColor: "rgba(124, 58, 237, 0.92)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  text: {
    color: "#FFFFFF",
    fontSize: 10,
    fontFamily: Fonts.bodyExtraBold,
    letterSpacing: 0.5,
  },
});
