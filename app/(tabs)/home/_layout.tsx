import { Stack } from "expo-router";
import { stackScreenOptions } from "@/src/navigation/stackScreenOptions";

export default function HomeStackLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="customer-info" options={{ title: "Painel do veículo" }} />
      <Stack.Screen name="vehicle/history" options={{ title: "Histórico do veículo" }} />
      <Stack.Screen name="vehicle/label" options={{ title: "Nova etiqueta" }} />
      <Stack.Screen name="vehicle/label-detail" options={{ title: "Etiqueta" }} />
    </Stack>
  );
}
