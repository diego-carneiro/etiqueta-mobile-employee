import { Platform } from "react-native";
import { requireOptionalNativeModule } from "expo";

type AutofillCommitModule = { commit(): Promise<boolean> };

// Opcional: no Expo Go / iOS / web o módulo não existe e vira no-op.
const native =
  Platform.OS === "android"
    ? requireOptionalNativeModule<AutofillCommitModule>("AutofillCommit")
    : null;

/** Confirma a sessão de autofill (dispara o "Salvar senha?" agora). */
export const commitAutofill = async (): Promise<void> => {
  try {
    await native?.commit();
  } catch {
    // Nunca deve impedir o login.
  }
};
