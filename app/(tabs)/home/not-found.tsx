import React from "react";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import { useEmployeeById } from "@/src/api/hooks/useEmployee";
import { authStorage } from "@/src/api/authStorage";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { PlateHeader } from "@/components/ui/PlateHeader";
import { StatusRing } from "@/components/ui/StatusRing";

/** P06 Placa ainda sem cadastro. */
export default function PlateNotFoundScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ licensePlate?: string }>();
  const licensePlate = params.licensePlate ?? "";

  const [employeeId, setEmployeeId] = React.useState("");
  React.useEffect(() => {
    authStorage.getUserId().then((id) => setEmployeeId(id ?? ""));
  }, []);
  const { data: employee } = useEmployeeById(employeeId);

  const inviteOnWhatsApp = async () => {
    const store = employee?.companyName ? ` na ${employee.companyName}` : "";
    const text =
      `Olá! Registramos a troca de óleo do seu carro (placa ${licensePlate})${store}. ` +
      "Baixe o app Etiqueta Digital e cadastre o seu carro para acompanhar a próxima troca.";
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("WhatsApp indisponível", "Não foi possível abrir o WhatsApp neste aparelho.");
    }
  };

  return (
    <SafeScreen>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingTop: 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <PlateHeader plate={licensePlate} backLabel="Voltar para a busca" />

        <View style={styles.ring}>
          <StatusRing days={null} compact />
        </View>

        <View style={styles.texts}>
          <Text style={styles.h1}>Placa ainda sem cadastro</Text>
          <Text style={styles.body}>
            Nenhum motorista cadastrou este carro no app. Você pode registrar a troca agora e
            convidar o dono.
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            title="Registrar a troca mesmo assim"
            onPress={() =>
              router.push({ pathname: "/home/vehicle/label", params: { licensePlate } })
            }
          />
          <Button
            title="Convidar pelo WhatsApp"
            variant="secondary"
            icon={<WhatsAppIcon size={20} color={Colors.primary} />}
            onPress={inviteOnWhatsApp}
          />
          <Text style={styles.caption}>
            A troca fica guardada na placa e aparece quando o motorista se cadastrar.
          </Text>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 16,
  },
  ring: {
    alignItems: "center",
  },
  texts: {
    gap: 8,
  },
  h1: {
    fontFamily: Fonts.display,
    fontSize: 24,
    letterSpacing: 0.96,
    textTransform: "uppercase",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  actions: {
    marginTop: "auto",
    gap: 10,
  },
  caption: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
