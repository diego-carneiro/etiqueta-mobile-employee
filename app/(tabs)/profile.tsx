import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Animated,
  Alert,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LogOut, AlertCircle } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Colors, Spacing, BorderRadius, Fonts } from "@/src/constants/Styles";
import { Button } from "@/components/ui/Button";
import { InlineNotice } from "@/components/ui/Brand";
import {
  BellIcon,
  ChevronRightIcon,
  LockIcon,
  LogoutIcon,
  StoreIcon,
} from "@/components/ui/Icons";
import { authStorage } from "@/src/api/authStorage";
import {
  useEmployeeById,
  useUploadEmployeeProfilePhoto,
} from "@/src/api/hooks/useEmployee";
import { useLabelsCount } from "@/src/api/hooks/useLabels";
import { monthLabelsFilter } from "@/src/utils/periods";
import { LoadingState } from "@/components/ui/LoadingState";

// Ajuda e suporte saiu do app (ajuste 7.4): o suporte fica na Web Loja.
const SETTINGS = [
  {
    id: "notifications",
    label: "Notificações",
    Icon: BellIcon,
    // Ajuste 7.2: formato da tela de avisos aguarda aprovação da proposta.
    message: "Notificações: disponível em breve",
  },
  {
    id: "password",
    label: "Trocar senha",
    Icon: LockIcon,
    // Ajuste 7.3: o funcionário não troca a própria senha.
    message: "Para trocar sua senha, fale com o administrador da sua loja.",
  },
] as const;

/** P09 Perfil. */
export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [username, setUsername] = useState("Usuário");
  const [employeeId, setEmployeeId] = useState("");
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { mutateAsync: uploadProfilePhoto, isPending: isUploadingPhoto } =
    useUploadEmployeeProfilePhoto();
  const employeeQuery = useEmployeeById(employeeId);
  const employee = employeeQuery.data;
  // Correção 3: mesmo filtro (e mesmo cache) do "Mês" do Histórico (P08).
  const monthQuery = useLabelsCount(monthLabelsFilter(employeeId), !!employeeId);
  const totalQuery = useLabelsCount({ EmployeeId: employeeId }, !!employeeId);
  const monthCount = monthQuery.data;
  const totalCount = totalQuery.data;

  useEffect(() => {
    Promise.all([
      authStorage.getUsername().then((stored) => stored && setUsername(stored)),
      authStorage.getUserId().then((stored) => stored && setEmployeeId(stored)),
    ]).finally(() => setIsLoadingUser(false));
  }, []);

  const handleLogoutPress = () => {
    setShowLogoutModal(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleCloseModal = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setShowLogoutModal(false);
    });
  };

  const handleConfirmLogout = async () => {
    try {
      await authStorage.clear();
      handleCloseModal();
      setTimeout(() => {
        router.replace("/(auth)/login");
      }, 200);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  const handlePickProfileImage = async () => {
    if (isUploadingPhoto) {
      return;
    }

    if (!employeeId) {
      Alert.alert("Erro", "Não foi possível identificar o usuário para enviar a foto.");
      return;
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    console.log("[ProfilePhoto] permissionResult:", permissionResult);
    if (!permissionResult.granted) {
      Alert.alert("Permissão necessária", "Permita o acesso à galeria para escolher uma foto.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) {
      console.log("[ProfilePhoto] seleção cancelada pelo usuário");
      return;
    }

    const asset = result.assets[0];
    console.log("[ProfilePhoto] asset selecionado:", {
      uri: asset.uri,
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      fileSize: asset.fileSize,
      width: asset.width,
      height: asset.height,
    });

    try {
      setProfileImageUri(asset.uri);

      const payload = {
        employeeId,
        imageUri: asset.uri,
        fileName: asset.fileName ?? `profile-${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? "image/jpeg",
      };
      console.log("[ProfilePhoto] enviando upload com payload:", payload);

      const uploadResponse = await uploadProfilePhoto(payload);
      console.log("[ProfilePhoto] upload sucesso:", uploadResponse);
    } catch (error: any) {
      console.log("[ProfilePhoto] upload erro (raw):", error);
      console.log("[ProfilePhoto] upload erro response:", error?.response?.data);
      console.log("[ProfilePhoto] upload erro status:", error?.response?.status);
      const message =
        error?.response?.data?.message ?? "Não foi possível enviar a foto de perfil.";
      Alert.alert("Erro no envio", message);
    }
  };

  const displayName = employee?.name ?? username;
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";
  const storeName = employee?.companyName ?? "—";

  // Correção 4: só abre o perfil com nome, loja e contadores prontos (se uma
  // consulta falhar, mostra a tela com o que tiver em vez de travar aqui).
  const isLoadingProfile =
    isLoadingUser ||
    (!!employeeId &&
      [employeeQuery, monthQuery, totalQuery].some((q) => q.isPending && !q.isError));
  if (isLoadingProfile) {
    return <LoadingState message="Carregando perfil..." />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <TouchableOpacity
            style={styles.avatar}
            activeOpacity={0.85}
            onPress={handlePickProfileImage}
            disabled={isUploadingPhoto}
            accessibilityRole="button"
            accessibilityLabel="Trocar foto"
          >
            {profileImageUri ? (
              <Image source={{ uri: profileImageUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarInitial}>{initial}</Text>
            )}
          </TouchableOpacity>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.role}>
            {isUploadingPhoto ? "Enviando foto..." : `Funcionário · ${storeName}`}
          </Text>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{monthCount ?? "–"}</Text>
              <Text style={styles.statLabel}>etiquetas este mês</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{totalCount ?? "–"}</Text>
              <Text style={styles.statLabel}>etiquetas no total</Text>
            </View>
          </View>
        </View>

        <View style={styles.storeCard} accessibilityLabel={`Loja atual: ${storeName}`}>
          <View style={styles.storeIcon}>
            <StoreIcon size={20} color="#FFFFFF" />
          </View>
          <View style={styles.storeText}>
            <Text style={styles.storeLabel}>LOJA ATUAL</Text>
            <Text style={styles.storeName}>{storeName}</Text>
          </View>
        </View>

        <View style={styles.settings}>
          {SETTINGS.map(({ id, label, Icon }, index) => (
            <TouchableOpacity
              key={id}
              style={[styles.settingRow, index > 0 && styles.rowBorder]}
              activeOpacity={0.7}
              onPress={() => setNotice(id)}
              accessibilityRole="button"
            >
              <Icon size={22} color={Colors.primary} strokeWidth={2} />
              <Text style={styles.settingText}>{label}</Text>
              <ChevronRightIcon size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>
        {notice === "notifications" && <InlineNotice text={SETTINGS[0].message} />}
        {notice === "password" && (
          <Text style={styles.passwordMessage} accessibilityRole="alert">
            {SETTINGS[1].message}
          </Text>
        )}

        <Button
          title="Sair"
          variant="dark"
          onPress={handleLogoutPress}
          icon={<LogoutIcon size={20} color="#FFFFFF" />}
          style={styles.logout}
        />
      </ScrollView>

      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="none"
        onRequestClose={handleCloseModal}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={handleCloseModal}
          />

          <Animated.View
            style={[
              styles.modalContent,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    scale: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.9, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.modalIconContainer}>
              <View style={styles.modalIconCircle}>
                <AlertCircle color={Colors.error} size={40} strokeWidth={2} />
              </View>
            </View>

            <Text style={styles.modalTitle}>Sair do perfil</Text>
            <Text style={styles.modalDescription}>
              Tem certeza que deseja sair? Você precisará fazer login novamente.
            </Text>

            <View style={styles.modalButtons}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={handleCloseModal}
                style={styles.modalButton}
              />
              <Button
                title="Sair"
                variant="danger"
                onPress={handleConfirmLogout}
                style={styles.modalButton}
                icon={<LogOut color="#FFFFFF" size={18} strokeWidth={2.5} />}
              />
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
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
  profileCard: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 24,
    padding: 22,
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.badgeNeutral,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: 88,
    height: 88,
  },
  avatarInitial: {
    fontFamily: Fonts.display,
    fontSize: 34,
    color: Colors.primary,
  },
  name: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: 0.44,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  role: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  stats: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  stat: {
    flex: 1,
    backgroundColor: Colors.badgeNeutral,
    borderRadius: 16,
    padding: 12,
  },
  statNumber: {
    fontFamily: Fonts.display,
    fontSize: 26,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  storeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.badgeDark,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  storeIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  storeText: {
    flex: 1,
    gap: 2,
  },
  storeLabel: {
    fontFamily: Fonts.heading,
    fontSize: 11,
    letterSpacing: 2.64,
    color: Colors.success,
  },
  storeName: {
    fontFamily: Fonts.bodyBold,
    fontSize: 16,
    color: "#FFFFFF",
  },
  settings: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 56,
    paddingHorizontal: 16,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  settingText: {
    flex: 1,
    fontFamily: Fonts.bodySemibold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  passwordMessage: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  logout: {
    marginTop: "auto",
    minHeight: 54,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay,
  },
  modalContent: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.lg,
    width: "88%",
    maxWidth: 400,
  },
  modalIconContainer: {
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  modalIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FDECEC",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  modalDescription: {
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingHorizontal: Spacing.sm,
  },
});
