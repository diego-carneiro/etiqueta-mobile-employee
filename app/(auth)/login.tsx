import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
  Keyboard,
} from "react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  Fonts,
  FontSizes,
  Shadows,
} from "@/src/constants/Styles";
import { getApiErrorMessage } from "@/src/api/errors";
import { Button } from "@/components/ui/Button";
import { commitAutofill } from "@/modules/autofill-commit";
import { useEmployeeLogin } from "@/src/api/hooks/useLoginAuth";
import { useRouter } from "expo-router";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const { mutateAsync: login, isPending: isLoading } = useEmployeeLogin();

  React.useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () => {
      setIsKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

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
      <View
        style={[
          styles.content,
          isKeyboardVisible && styles.contentKeyboardVisible,
        ]}
      >
        {!isKeyboardVisible && (
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/images/big-icon.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        )}

        <View
          style={[
            styles.formContainer,
            isKeyboardVisible && styles.formContainerKeyboardVisible,
          ]}
        >
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={Colors.textLight}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor={Colors.textLight}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              editable={!isLoading}
            />
          </View>

          <TouchableOpacity style={styles.forgotPassword} disabled={isLoading}>
            <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          <Button title="Entrar" onPress={handleLogin} loading={isLoading} />
        </View>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E5F4FF",
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    justifyContent: "center",
  },
  contentKeyboardVisible: {
    justifyContent: "flex-start",
    paddingTop: Spacing.xxl,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  logo: {
    width: "70%",
    maxWidth: 260,
    height: undefined,
    aspectRatio: 1,
  },

  formContainer: {
    flex: 0,
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  formContainerKeyboardVisible: {
    marginTop: Spacing.lg,
  },

  inputContainer: {
    marginBottom: Spacing.md,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontFamily: Fonts.body,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  forgotPassword: {
    alignSelf: "center",
    marginBottom: Spacing.lg,
  },
  forgotPasswordText: {
    fontSize: FontSizes.sm,
    color: Colors.primary,
    fontFamily: Fonts.bodySemibold,
  },

});
