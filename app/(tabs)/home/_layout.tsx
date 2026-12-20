import { Stack } from "expo-router";
import { Colors } from "@/src/constants/Styles";

/** Fluxo da placa: cada tela desenha o próprio topo, como no canvas. */
export default function HomeStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="customer-info" />
      <Stack.Screen name="approve" />
      <Stack.Screen name="not-found" />
      <Stack.Screen name="pre-register" />
      <Stack.Screen name="vehicle/history" />
      <Stack.Screen name="vehicle/label" />
      <Stack.Screen name="saved" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
