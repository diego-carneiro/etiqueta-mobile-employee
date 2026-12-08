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
import { Colors, Spacing, BorderRadius, Fonts } from "@/src/constants/Styles";
import { getApiErrorMessage } from "@/src/api/errors";
import { Button } from "@/components/ui/Button";
import { InlineNotice } from "@/components/ui/Brand";
import { Logo } from "@/components/brand/Logo";
import { commitAutofill } from "@/modules/autofill-commit";
import { useEmployeeLogin } from "@/src/api/hooks/useLoginAuth";
import { MOCK_LOGIN, MOCK_MODE } from "@/src/mock/config";
import { useRouter } from "expo-router";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState(MOCK_MODE ? MOCK_LOGIN.email : "");
  const [password, setPassword] = useState(MOCK_MODE ? MOCK_LOGIN.password : "");
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const { mutateAsync: login, isPending: isLoading } = useEmployeeLogin();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Campos obrigatórios", "Informe e-mail e senha.");
      return;
    }

    try {
      await login({
        email: email.trim(),
        password,
      });
      // Pede para salvar a senha agora, e não mais tarde (ex.: ao trocar a
      // foto do Perfil). Ver modules/autofill-commit.
      await commitAutofill();
      router.replace("/(tabs)/home");
    } catch (error: any) {
      Alert.alert(
        "Erro no login",
        error?.response?.status === 401
          ? "E-mail ou senha incorretos."
          : getApiErrorMessage(error, "Não foi possível realizar login."),
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 56, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Logo width={220} />
          <Text style={styles.h1}>Você sabe o que o seu carro precisa.</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label} nativeID="login-email">
              E-mail
            </Text>
            <TextInput
              style={styles.input}
              accessibilityLabelledBy="login-email"
              placeholder="voce@email.com"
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
          {showForgotNotice && <InlineNotice text="Disponível em breve" />}

          <Button title="Entrar" onPress={handleLogin} loading={isLoading} />
        </View>

        {MOCK_MODE && (
          <Text style={styles.mockHint}>
            Modo mock: qualquer e-mail e senha entram como o funcionário de teste.
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    gap: 28,
  },
  hero: {
    alignItems: "center",
    gap: 18,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 26,
    lineHeight: 29,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    textAlign: "center",
    color: Colors.textPrimary,
  },
  form: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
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
  mockHint: {
    fontFamily: Fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
