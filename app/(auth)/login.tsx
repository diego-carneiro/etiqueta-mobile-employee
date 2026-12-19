import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, BorderRadius, Fonts } from "@/src/constants/Styles";
import { getApiErrorCode, getApiErrorMessage } from "@/src/api/errors";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/brand/Logo";
import { commitAutofill } from "@/modules/autofill-commit";
import { useEmployeeLogin } from "@/src/api/hooks/useLoginAuth";
import { isAxiosError } from "axios";
import { useRouter } from "expo-router";
import { useLightStatusBar } from "@/src/hooks/useLightStatusBar";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useLightStatusBar();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const { mutateAsync: login, isPending: isLoading } = useEmployeeLogin();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Campos obrigatórios", "Informe e-mail e senha.");
      return;
    }

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
      // Pede para salvar a senha agora, e não mais tarde (ex.: ao trocar a
      // foto do Perfil). Ver modules/autofill-commit.
      await commitAutofill();
      router.replace("/(tabs)/home");
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      // Senha errada ou e-mail inexistente: 401 INVALID_CREDENTIALS (os dois
      // iguais). 400 = campo faltando; 403 traz o motivo (ex.: loja desativada).
      Alert.alert(
        "Erro no login",
        status === 401 || getApiErrorCode(error) === "INVALID_CREDENTIALS"
          ? "E-mail ou senha incorretos."
          : getApiErrorMessage(error, "Não foi possível realizar login."),
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: 64, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Logo width={210} color={Colors.onDark} />
          <View style={styles.partnerTag}>
            <Text style={styles.partnerTagText}>PARCEIRO</Text>
          </View>
          <Text style={styles.h1}>Prove que sua loja é de confiança.</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label} nativeID="login-email">
              E-mail
            </Text>
            <TextInput
              style={styles.input}
              accessibilityLabelledBy="login-email"
              placeholder="voce@sualoja.com.br"
              placeholderTextColor={Colors.textLight}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              editable={!isLoading}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label} nativeID="login-password">
              Senha
            </Text>
            <TextInput
              style={styles.input}
              accessibilityLabelledBy="login-password"
              placeholder="Sua senha"
              placeholderTextColor={Colors.textLight}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              editable={!isLoading}
            />
          </View>

          <TouchableOpacity
            style={styles.forgot}
            disabled={isLoading}
            onPress={() => setShowForgotNotice(true)}
            hitSlop={8}
          >
            <Text style={styles.forgotText}>Esqueci a senha</Text>
          </TouchableOpacity>
          <Button title="Entrar" onPress={handleLogin} loading={isLoading} />
          {showForgotNotice && (
            <Text style={styles.forgotMessage} accessibilityRole="alert">
              Para trocar sua senha, fale com o administrador da sua loja.
            </Text>
          )}
        </View>

        <Text style={styles.footer}>Não tem acesso? Fale com o responsável da sua loja.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    gap: 28,
  },
  hero: {
    alignItems: "flex-start",
    gap: 16,
  },
  partnerTag: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: Colors.badgeDark,
  },
  partnerTagText: {
    fontFamily: Fonts.display,
    fontSize: 13,
    letterSpacing: 3.1,
    color: Colors.success,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: "#FFFFFF",
  },
  form: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.xxl,
    padding: 22,
    gap: 16,
  },
  field: {
    gap: 6,
  },
  label: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  input: {
    height: 54,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 16,
    fontFamily: Fonts.body,
    fontSize: 17,
    color: Colors.textPrimary,
    backgroundColor: Colors.cardBg,
  },
  forgot: {
    alignSelf: "flex-end",
    paddingVertical: 4,
  },
  forgotText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.primary,
    textDecorationLine: "underline",
  },
  forgotMessage: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  footer: {
    marginTop: "auto",
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.onDark,
    textAlign: "center",
  },
});
