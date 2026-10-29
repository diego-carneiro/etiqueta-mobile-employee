import TermsOfUseAndPrivacy from "@/components/termsOfUseAndPrivacy";
import { useRouter } from "expo-router";

export default function TermsOfUseScreen() {
  const router = useRouter();

  return <TermsOfUseAndPrivacy onBack={() => router.back()} />;
}
