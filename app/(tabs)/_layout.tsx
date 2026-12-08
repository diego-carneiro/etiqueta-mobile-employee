import { Tabs } from "expo-router";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, Fonts } from "@/src/constants/Styles";

/** Abas visíveis, na ordem do canvas, com os ícones de traço do novo visual. */
const TABS: Record<string, { title: string; icon: string }> = {
  home: {
    title: "Início",
    icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  },
  history: {
    title: "Histórico",
    icon: "M4 6h16M4 12h16M4 18h10",
  },
  profile: {
    title: "Perfil",
    icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  },
};

function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;
  // Termos de uso abre em tela cheia, sem a barra.
  if (!TABS[current]) return null;

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: insets.bottom, height: 84 + insets.bottom }]}
    >
      {state.routes
        .filter((route) => TABS[route.name])
        .map((route) => {
          const tab = TABS[route.name];
          const focused = route.name === current;
          const color = focused ? Colors.primary : Colors.textSecondary;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.title}
              style={styles.item}
              onPress={() => {
                const event = navigation.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
            >
              <Svg width={24} height={24} viewBox="0 0 24 24">
                <Path
                  d={tab.icon}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <Text
                style={[
                  styles.label,
                  { color, fontFamily: focused ? Fonts.bodyExtraBold : Fonts.bodySemibold },
                ]}
              >
                {tab.title}
              </Text>
              <View
                style={[
                  styles.mark,
                  { backgroundColor: focused ? Colors.primary : "transparent" },
                ]}
              />
            </Pressable>
          );
        })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="home" options={{ title: TABS.home.title }} />
      <Tabs.Screen name="history" options={{ title: TABS.history.title }} />
      <Tabs.Screen name="profile" options={{ title: TABS.profile.title }} />
      <Tabs.Screen name="termsOfUse" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: Colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  label: {
    fontSize: 12,
  },
  mark: {
    width: 20,
    height: 3,
    borderRadius: 3,
  },
});
