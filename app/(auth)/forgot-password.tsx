import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { BorderRadius, Colors, Fonts } from "@/src/constants/Styles";
import { getApiErrorMessage } from "@/src/api/errors";
import {
  useConfirmPasswordRecovery,
  useRequestPasswordRecovery,
} from "@/src/api/hooks/usePasswordRecovery";
import { useLightStatusBar } from "@/src/hooks/useLightStatusBar";
import { PASSWORD_HINT, validatePassword } from "@/src/utils/password";
import { Button } from "@/components/ui/Button";
import { BackIcon } from "@/components/ui/Icons";

const CODE_LENGTH = 6;

/**
 * Esqueci a senha do funcionário (POST /auth/password-recovery e /confirm).
 * 1. Informa o e-mail de acesso e recebe um código de 6 caracteres.
 * 2. Digita o código e a nova senha.
 */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useLightStatusBar();
  const params = useLocalSearchParams<{ email?: string }>();

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState(params.email ?? "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const requestCode = useRequestPasswordRecovery();
  const confirm = useConfirmPasswordRecovery();
  const isPending = requestCode.isPending || confirm.isPending;

  const goToLogin = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(auth)/login");
  };

  const handleBack = () => (step === 2 ? setStep(1) : goToLogin());

  const sendCode = async () => {
    // Como foi cadastrado: a API diferencia maiúsculas no e-mail.
    const trimmed = email.trim();
    if (!trimmed.includes("@")) {
      Alert.alert("E-mail inválido", "Informe o e-mail que você usa para entrar no app.");
      return false;
    }
    try {
      await requestCode.mutateAsync(trimmed);
      return true;
    } catch (error) {
      Alert.alert(
        "Não foi possível enviar",
        getApiErrorMessage(error, "Não foi possível enviar o código agora."),
      );
      return false;
    }
  };

  const handleSendCode = async () => {
    if (await sendCode()) setStep(2);
  };

  const handleResend = async () => {
    if (await sendCode()) {
      Alert.alert("Código reenviado", "Confira a caixa de entrada e o spam.");
    }
  };

  const handleConfirm = async () => {
    const cleanCode = code.replace(/\s/g, "").toUpperCase();
    if (cleanCode.length !== CODE_LENGTH) {
      Alert.alert("Código inválido", `O código tem ${CODE_LENGTH} caracteres.`);
      return;
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      Alert.alert("Senha inválida", passwordError);
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Senha inválida", "As senhas informadas não coincidem.");
      return;
    }

    try {
      await confirm.mutateAsync({
        email: email.trim(),
        code: cleanCode,
        newPassword: password,
      });
      Alert.alert("Senha alterada", "Agora é só entrar com a nova senha.", [
        { text: "Entrar", onPress: goToLogin },
      ]);
    } catch (error) {
      Alert.alert(
        "Não foi possível alterar",
        getApiErrorMessage(error, "Não foi possível alterar a senha."),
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
          { paddingTop: 16, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.back}
          onPress={handleBack}
          disabled={isPending}
          accessibilityRole="button"
          accessibilityLabel={step === 2 ? "Voltar para o e-mail" : "Voltar para o login"}
          hitSlop={6}
        >
          <BackIcon color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>RECUPERAR SENHA</Text>
          <Text style={styles.h1}>{step === 1 ? "Esqueceu a senha?" : "Crie a nova senha"}</Text>
          <Text style={styles.lead}>
            {step === 1 ? (
              "Informe o e-mail de acesso. Vamos enviar um código para você criar uma nova senha."
            ) : (
              <>
                Se houver um acesso com <Text style={styles.strong}>{email.trim()}</Text>, você
                vai receber um código de {CODE_LENGTH} caracteres. Ele vale por 30 minutos.
              </>
            )}
          </Text>
        </View>

        <View style={styles.form}>
          {step === 1 ? (
            <>
              <Field
                id="recover-email"
                label="E-mail"
                placeholder="voce@sualoja.com.br"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                editable={!isPending}
                onSubmitEditing={handleSendCode}
                returnKeyType="send"
              />
              <Button
                title="Enviar código"
                onPress={handleSendCode}
                loading={requestCode.isPending}
              />
            </>
          ) : (
            <>
              <Field
                id="recover-code"
                label="Código"
                value={code}
                onChangeText={(text) => setCode(text.toUpperCase())}
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="one-time-code"
                maxLength={CODE_LENGTH + 2}
                style={[styles.input, styles.codeInput]}
                editable={!isPending}
              />
              <Field
                id="recover-password"
                label="Nova senha"
                hint={PASSWORD_HINT}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="new-password"
                editable={!isPending}
              />
              <Field
                id="recover-confirm"
                label="Repita a nova senha"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoComplete="new-password"
                editable={!isPending}
                onSubmitEditing={handleConfirm}
              />
              <TouchableOpacity
                style={styles.resend}
                onPress={handleResend}
                disabled={isPending}
                hitSlop={8}
              >
                <Text style={styles.resendText}>Reenviar código</Text>
              </TouchableOpacity>
              <Button
                title="Alterar senha"
                onPress={handleConfirm}
                loading={confirm.isPending}
                disabled={requestCode.isPending}
              />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  id,
  label,
  hint,
  style,
  ...inputProps
}: React.ComponentProps<typeof TextInput> & { id: string; label: string; hint?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label} nativeID={id}>
        {label}
      </Text>
      <TextInput
        style={style ?? styles.input}
        accessibilityLabelledBy={id}
        placeholderTextColor={Colors.textLight}
        {...inputProps}
      />
      {!!hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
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
    gap: 24,
  },
  back: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: {
    gap: 10,
  },
  eyebrow: {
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
  lead: {
    fontFamily: Fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: Colors.onDark,
  },
  strong: {
    fontFamily: Fonts.bodyBold,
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
  hint: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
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
  codeInput: {
    fontFamily: Fonts.heading,
    letterSpacing: 4,
  },
  resend: {
    alignSelf: "flex-start",
    paddingVertical: 4,
  },
  resendText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.primary,
    textDecorationLine: "underline",
  },
});
