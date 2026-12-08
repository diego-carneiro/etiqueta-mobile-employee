import { Stack } from "expo-router";
import { stackScreenOptions } from "@/src/navigation/stackScreenOptions";

export default function HistoryStackLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="label-detail" options={{ title: "ETIQUETA" }} />
    </Stack>
  );
}
