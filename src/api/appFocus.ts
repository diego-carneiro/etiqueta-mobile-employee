import { useEffect } from "react";
import { AppState, Platform, type AppStateStatus } from "react-native";
import { focusManager } from "@tanstack/react-query";

/**
 * No React Native não existe "foco da janela": avisa o TanStack Query quando
 * o app volta ao primeiro plano, para recarregar as consultas vencidas.
 */
export const useAppFocusRefetch = () => {
  useEffect(() => {
    if (Platform.OS === "web") return;
    const onChange = (status: AppStateStatus) => focusManager.setFocused(status === "active");
    const subscription = AppState.addEventListener("change", onChange);
    return () => subscription.remove();
  }, []);
};
