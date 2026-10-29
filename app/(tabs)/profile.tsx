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
import { LogOut, AlertCircle, Bell, ChevronRight } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
  Shadows,
  IconSizes,
} from "@/src/constants/Styles";
import { useRouter } from "expo-router";
import { authStorage } from "@/src/api/authStorage";
import {
  useEmployeeById,
  useUploadEmployeeProfilePhoto,
} from "@/src/api/hooks/useEmployee";
import { useEmployeeLabelsPage } from "@/src/api/hooks/useLabels";

export default function ProfileScreen() {
  const router = useRouter();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [username, setUsername] = useState("Usuário");
  const [employeeId, setEmployeeId] = useState("");
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const { mutateAsync: uploadProfilePhoto, isPending: isUploadingPhoto } =
    useUploadEmployeeProfilePhoto();
  const { data: employee } = useEmployeeById(employeeId);
  const { data: labelsPage } = useEmployeeLabelsPage(employeeId, 1, 1);

  useEffect(() => {
    const loadProfileData = async () => {
      const storedUsername = await authStorage.getUsername();
      const storedUserId = await authStorage.getUserId();

      if (storedUsername) {
        setUsername(storedUsername);
      }

      if (storedUserId) {
        setEmployeeId(storedUserId);
      }
    };

    loadProfileData();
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

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity
              style={styles.avatar}
              activeOpacity={0.85}
              onPress={handlePickProfileImage}
              disabled={isUploadingPhoto}
            >
              {profileImageUri ? (
                <Image source={{ uri: profileImageUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarIcon}>
                  <View style={styles.avatarIconHead} />
                  <View style={styles.avatarIconBody} />
                </View>
              )}
            </TouchableOpacity>
            <Text style={styles.avatarHint}>
              {isUploadingPhoto ? "Enviando foto..." : "Toque para alterar foto"}
            </Text>
          </View>

          <Text style={styles.userName}>{username}</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Loja atual</Text>
              <Text style={styles.statValue}>
                {employee?.companyName ?? "—"}
              </Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Números de etiquetas</Text>
              <Text style={styles.statValue}>
                {labelsPage?.totalCount ?? "—"}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionHeading}>Configuração</Text>
        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
            <View style={styles.menuIconContainer}>
              <Bell color={Colors.textSecondary} size={IconSizes.sm} />
            </View>
            <Text style={styles.menuText}>Notificação</Text>
            <ChevronRight color={Colors.textLight} size={IconSizes.sm} />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogoutPress}
          >
            <LogOut
              color={Colors.cardBg}
              size={IconSizes.md}
              strokeWidth={2.5}
            />
            <Text style={styles.logoutText}>Sair do perfil</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="none"
        onRequestClose={handleCloseModal}
      >
        <Animated.View
          style={[
            styles.modalOverlay,
            {
              opacity: fadeAnim,
            },
          ]}
        >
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
            {/* Ícone de alerta */}
            <View style={styles.modalIconContainer}>
              <View style={styles.modalIconCircle}>
                <AlertCircle color="#DC2626" size={40} strokeWidth={2} />
              </View>
            </View>

            {/* Título e descrição */}
            <Text style={styles.modalTitle}>Sair do Perfil</Text>
            <Text style={styles.modalDescription}>
              Tem certeza que deseja sair? Você precisará fazer login novamente.
            </Text>

            {/* Botões */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={handleCloseModal}
                activeOpacity={0.7}
              >
                <Text style={styles.modalButtonCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalButtonConfirm}
                onPress={handleConfirmLogout}
                activeOpacity={0.8}
              >
                <LogOut color="#FFFFFF" size={18} strokeWidth={2.5} />
                <Text style={styles.modalButtonConfirmText}>Sair</Text>
              </TouchableOpacity>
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

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingTop: 90,
  },

  profileCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    alignItems: "center",
    ...Shadows.card,
  },

  avatarContainer: {
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.badgeNeutral,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: Colors.cardBg,
    ...Shadows.button,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
  },
  avatarIcon: {
    alignItems: "center",
  },
  avatarIconHead: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.textSecondary,
    marginBottom: 4,
  },
  avatarIconBody: {
    width: 48,
    height: 32,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: Colors.textSecondary,
  },
  avatarHint: {
    marginTop: Spacing.sm,
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    textAlign: "center",
  },

  userName: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },

  statsContainer: {
    flexDirection: "row",
    width: "100%",
    gap: Spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statLabel: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 4,
  },
  statValue: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },

  bottomActions: {
    marginTop: "auto",
    paddingBottom: Spacing.sm,
  },
  sectionHeading: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },

  menuCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    ...Shadows.card,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.badgeNeutral,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  menuText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.textPrimary,
    flex: 1,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },

  logoutButton: {
    backgroundColor: Colors.badgeDark,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.md,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    ...Shadows.button,
  },
  logoutText: {
    color: Colors.cardBg,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },

  // Estilos do Modal Moderno
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: Spacing.xl,
    marginHorizontal: Spacing.lg,
    width: "85%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalIconContainer: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  modalIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: FontWeights.bold,
    color: "#00020E",
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  modalDescription: {
    fontSize: FontSizes.md,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  modalButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  modalButtonCancel: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modalButtonCancelText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: "#475569",
  },
  modalButtonConfirm: {
    flex: 1,
    backgroundColor: "#DC2626",
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  modalButtonConfirmText: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: "#FFFFFF",
  },
});
