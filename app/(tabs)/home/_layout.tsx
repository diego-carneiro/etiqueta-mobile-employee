import { Stack } from "expo-router";
import { stackScreenOptions } from "@/src/navigation/stackScreenOptions";

export default function HomeStackLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="customer-info" options={{ title: "PAINEL DO VEÍCULO" }} />
      <Stack.Screen name="vehicle/history" options={{ title: "HISTÓRICO" }} />
      <Stack.Screen name="vehicle/label" options={{ title: "NOVA ETIQUETA" }} />
      <Stack.Screen name="vehicle/label-detail" options={{ title: "ETIQUETA" }} />
    </Stack>
  );
}
