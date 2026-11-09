import { Tabs } from "expo-router";
import { Home, Calendar, User } from "lucide-react-native";
import { Colors, Fonts, IconSizes } from "@/src/constants/Styles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.cardBg,
          borderTopWidth: 1,
          borderTopColor: Colors.border,
          paddingTop: 8,
          paddingBottom: insets.bottom,
          height: 80 + insets.bottom,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: Fonts.bodySemibold,
          marginTop: 4,
        },
        tabBarIconStyle: {
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <Home
              color={color}
              size={IconSizes.md}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: "Histórico",
          tabBarIcon: ({ color, focused }) => (
            <Calendar
              color={color}
              size={IconSizes.md}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, focused }) => (
            <User
              color={color}
              size={IconSizes.md}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="termsOfUse"
        options={{
          href: null,
          tabBarStyle: { display: "none" },
        }}
      />

      <Tabs.Screen
        name="vehicle/label"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="vehicle/label-detail"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="vehicle/history"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="customer-info"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
