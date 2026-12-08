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
import {
  LogOut,
  AlertCircle,
  Bell,
  Camera,
  ChevronRight,
  FileText,
  Menu,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { Colors, Spacing, BorderRadius, Fonts, IconSizes } from "@/src/constants/Styles";
import { useRouter } from "expo-router";
import Constants from "expo-constants";
import { Button } from "@/components/ui/Button";
import { Card, InlineNotice, SectionLabel } from "@/components/ui/Brand";
import { Logo } from "@/components/brand/Logo";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNotificationNotice, setShowNotificationNotice] = useState(false);
  const insets = useSafeAreaInsets();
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

  const handleOpenTerms = () => {
    setMenuOpen(false);
    router.push("/termsOfUse");
  };

  const handleLogoutPress = () => {
    setMenuOpen(false);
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

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <Text style={styles.title}>Perfil</Text>
          <TouchableOpacity
            style={styles.headerSide}
            onPress={() => setMenuOpen((open) => !open)}
            accessibilityRole="button"
            accessibilityLabel="Menu"
            hitSlop={8}
          >
            <Menu color={Colors.textPrimary} size={24} strokeWidth={2.2} />
          </TouchableOpacity>
        </View>

        {menuOpen && (
          <View style={[styles.menu, { top: insets.top + 12 + 48 }]}>
            <TouchableOpacity style={styles.menuRow} onPress={handleOpenTerms}>
              <Text style={styles.menuRowText}>Termos de uso</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.menuRow, styles.rowBorder]}
              onPress={handleLogoutPress}
            >
              <Text style={styles.menuRowText}>Sair do perfil</Text>
            </TouchableOpacity>
          </View>
        )}

        <Card style={styles.profileCard}>
          <TouchableOpacity
            style={styles.avatar}
            activeOpacity={0.85}
            onPress={handlePickProfileImage}
            disabled={isUploadingPhoto}
            accessibilityRole="button"
            accessibilityLabel="Trocar foto de perfil"
          >
            {profileImageUri ? (
              <Image source={{ uri: profileImageUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarInitial}>{initial}</Text>
            )}
            <View style={styles.cameraBadge}>
              <Camera color="#FFFFFF" size={13} strokeWidth={2.4} />
            </View>
          </TouchableOpacity>
          <View style={styles.profileInfo}>
            <Text style={styles.userName} numberOfLines={2}>
              {displayName}
            </Text>
            <Text style={styles.userEmail} numberOfLines={1}>
              {employee?.email ?? "—"}
            </Text>
            {isUploadingPhoto && <Text style={styles.userEmail}>Enviando foto...</Text>}
          </View>
        </Card>

        <View style={styles.stats}>
          <Card style={styles.statCard}>
            <SectionLabel style={styles.statLabel}>LOJA ATUAL</SectionLabel>
            <Text style={styles.statStore} numberOfLines={2}>
              {employee?.companyName ?? "—"}
            </Text>
          </Card>
          <Card style={styles.statCard}>
            <SectionLabel style={styles.statLabel}>ETIQUETAS EMITIDAS</SectionLabel>
            <Text style={styles.statNumber}>{labelsPage?.totalCount ?? "—"}</Text>
            <Text style={styles.statHint}>etiquetas registradas</Text>
          </Card>
        </View>

        <View style={styles.section}>
          <SectionLabel>CONFIGURAÇÃO</SectionLabel>
          <Card style={styles.list}>
            <TouchableOpacity
              style={styles.listRow}
              activeOpacity={0.7}
              onPress={() => setShowNotificationNotice(true)}
            >
              <Bell color={Colors.primary} size={22} strokeWidth={2} />
              <Text style={styles.listRowText}>Notificação</Text>
              <ChevronRight color={Colors.textSecondary} size={18} strokeWidth={2.4} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.listRow, styles.rowBorder]}
              activeOpacity={0.7}
              onPress={handleOpenTerms}
            >
              <FileText color={Colors.primary} size={22} strokeWidth={2} />
              <Text style={styles.listRowText}>Termos de uso</Text>
              <ChevronRight color={Colors.textSecondary} size={18} strokeWidth={2.4} />
            </TouchableOpacity>
          </Card>
          {showNotificationNotice && <InlineNotice text="Disponível em breve" />}
        </View>

        <View style={styles.bottomActions}>
          <Button
            title="Sair do perfil"
            variant="dark"
            onPress={handleLogoutPress}
            icon={<LogOut color="#FFFFFF" size={IconSizes.sm} strokeWidth={2.2} />}
          />
        </View>

        <View style={styles.footer}>
          <Logo width={150} />
          <Text style={styles.versionText}>
            Versão {Constants.expoConfig?.version ?? "—"}
          </Text>
        </View>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: Spacing.md,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerSide: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: Colors.textPrimary,
  },
  menu: {
    position: "absolute",
    right: 20,
    zIndex: 5,
    elevation: 5,
    width: 210,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: Colors.badgeDark,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  menuRow: {
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  menuRowText: {
    fontFamily: Fonts.bodySemibold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.badgeNeutral,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarInitial: {
    fontFamily: Fonts.display,
    fontSize: 26,
    color: Colors.primary,
  },
  cameraBadge: {
    position: "absolute",
    right: -4,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.cardBg,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: 0.4,
    color: Colors.textPrimary,
  },
  userEmail: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  stats: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 6,
  },
  statLabel: {
    fontSize: 10,
    letterSpacing: 2,
  },
  statStore: {
    fontFamily: Fonts.bodyExtraBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  statNumber: {
    fontFamily: Fonts.display,
    fontSize: 30,
    lineHeight: 32,
    color: Colors.textPrimary,
  },
  statHint: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  section: {
    gap: 8,
  },
  list: {
    borderRadius: 20,
    overflow: "hidden",
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 52,
    paddingHorizontal: 16,
  },
  listRowText: {
    flex: 1,
    fontFamily: Fonts.bodySemibold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  bottomActions: {
    marginTop: "auto",
    paddingTop: Spacing.sm,
  },
  footer: {
    alignItems: "center",
    paddingTop: Spacing.sm,
    gap: Spacing.xs,
  },
  versionText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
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
