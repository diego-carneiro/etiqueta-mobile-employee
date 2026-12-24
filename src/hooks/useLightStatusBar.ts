import { useCallback } from "react";
import { setStatusBarStyle } from "expo-status-bar";
import { useFocusEffect } from "expo-router";

/** Ícones claros na barra de status enquanto a tela de fundo azul está em foco. */
export const useLightStatusBar = () =>
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light");
      return () => setStatusBarStyle("dark");
    }, []),
  );
