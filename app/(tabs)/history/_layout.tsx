import { Stack } from "expo-router";
import { Colors } from "@/src/constants/Styles";

export default function HistoryStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" />
    </Stack>
  );
}
