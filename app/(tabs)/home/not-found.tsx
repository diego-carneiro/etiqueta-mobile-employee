import React from "react";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import { useEmployeeById } from "@/src/api/hooks/useEmployee";
import { authStorage } from "@/src/api/authStorage";
import { Button } from "@/components/ui/Button";
import { PlusIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { PlateHeader } from "@/components/ui/PlateHeader";
import { StatusRing } from "@/components/ui/StatusRing";

/**
 * P06 Placa ainda sem cadastro. Opção (c) combinada com o backend: a loja
 * pré-cadastra o cliente e já registra a troca; o convite pelo WhatsApp segue
 * como alternativa.
 */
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
      `Olá! Queremos registrar a troca de óleo do seu carro (placa ${licensePlate})${store}. ` +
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
            Nenhum motorista cadastrou este carro no app. Pré-cadastre o cliente com o celular
            dele para registrar a troca agora.
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            title="Pré-cadastrar e registrar troca"
            icon={<PlusIcon size={20} color="#FFFFFF" />}
            onPress={() =>
              router.push({ pathname: "/home/pre-register", params: { licensePlate } })
            }
          />
          <Button
            title="Convidar pelo WhatsApp"
            variant="secondary"
            icon={<WhatsAppIcon size={20} color={Colors.primary} />}
            onPress={inviteOnWhatsApp}
          />
          <Button
            title="Buscar outra placa"
            variant="secondary"
            onPress={() => router.back()}
          />
          <Text style={styles.caption}>
            O cliente recebe o histórico ao se cadastrar no app com esta placa e o mesmo celular.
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
