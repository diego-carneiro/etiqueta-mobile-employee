import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { Colors, Fonts } from "@/src/constants/Styles";

interface TermsOfUseAndPrivacyProps {
  onBack: () => void;
}

export default function TermsOfUseAndPrivacy({
  onBack,
}: TermsOfUseAndPrivacyProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          activeOpacity={0.7}
          accessibilityLabel="Voltar para a tela anterior"
        >
          <ChevronLeft color={Colors.textPrimary} size={26} strokeWidth={2.4} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Termos de uso</Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Termos e Condições de Uso</Text>
          <Text style={styles.paragraph}>
            Bem-vindo ao Etiqueta Digital. Este documento estabelece as regras e
            obrigações para você, usuário motorista, ao utilizar nossa
            plataforma gerida pela UnionX BI.
          </Text>

          <Text style={styles.sectionTitle}>1. Objeto do Serviço</Text>
          <Text style={styles.paragraph}>
            O Etiqueta Digital atua como um "diário de bordo" digital. A
            plataforma permite que o motorista visualize o histórico de
            manutenções lançadas por lojas parceiras, receba alertas de revisão
            e utilize esse histórico para valorizar o veículo em uma futura
            venda.
          </Text>

          <Text style={styles.sectionTitle}>2. Cadastro e Idade Mínima</Text>
          <Text style={styles.paragraph}>
            Para utilizar o sistema, o usuário deve:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.listItem}>
              • Ter idade igual ou superior a 18 anos.
            </Text>
            <Text style={styles.listItem}>
              • Fornecer informações verídicas e manter seus dados atualizados.
            </Text>
            <Text style={styles.listItem}>
              • Zelar pela confidencialidade de sua senha. O compartilhamento da
              senha é de inteira responsabilidade do usuário, estando ciente de
              que isso dará acesso a terceiros ao seu histórico de manutenções e
              dados de endereço.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            3. Responsabilidade pelas Informações e Serviços
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Lançamentos:</Text> O motorista
              declara ciência de que a responsabilidade pelo conteúdo das
              "etiquetas" (manutenções lançadas) é exclusiva da loja/oficina que
              realizou o serviço.
            </Text>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Natureza do Sistema:</Text> O Etiqueta
              Digital é uma ferramenta de histórico e organização. Não
              oferecemos garantia mecânica sobre os serviços realizados pelas
              lojas, funcionando apenas como um registro das atividades
              reportadas por elas.
            </Text>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Uso de Boa-fé:</Text> A
              responsabilidade por qualquer uso indevido das informações geradas
              pelo sistema é do usuário.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>4. Planos e Cobrança</Text>
          <View style={styles.bulletList}>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Uso Gratuito:</Text> O sistema é
              gratuito para o cadastro e visualização de até 02 (dois) veículos
              por CPF.
            </Text>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Veículos Adicionais:</Text> Caso o
              usuário deseje gerenciar mais de dois veículos, será cobrada uma
              taxa única de R$ 9,99 por cada veículo adicional.
            </Text>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Alterações de Preço:</Text> A UnionX
              BI reserva-se o direito de alterar os valores ou modelos de
              cobrança mediante aviso prévio na plataforma.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>5. Transferência de Veículo</Text>
          <Text style={styles.paragraph}>
            O foco do Etiqueta Digital é a transparência. Quando o veículo for
            vendido, o usuário motorista poderá transferir o cadastro do veículo
            para o novo comprador, permitindo que o histórico de manutenção
            tenha continuidade e o comprador não "compre o carro sem procedência
            ".
          </Text>

          <Text style={styles.sectionTitle}>
            6. Limitação de Responsabilidade
          </Text>
          <Text style={styles.paragraph}>
            A UnionX BI não se responsabiliza por:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.listItem}>
              • Danos mecânicos ou vícios ocultos nos veículos.
            </Text>
            <Text style={styles.listItem}>
              • Erros de lançamento cometidos pelas lojas de manutenção.
            </Text>
            <Text style={styles.listItem}>
              • Indisponibilidade temporária do sistema por questões técnicas de
              internet ou servidores.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>7. Propriedade Intelectual</Text>
          <Text style={styles.paragraph}>
            O layout, a marca e a estrutura do banco de dados do Etiqueta
            Digital são de propriedade exclusiva da UnionX BI. O usuário tem o
            direito de exibir seus relatórios para terceiros (ex: potenciais
            compradores), mas não pode copiar ou vender o software em si.
          </Text>

          <Text style={styles.sectionTitle}>8. Foro</Text>
          <Text style={styles.paragraph}>
            Para dirimir quaisquer questões decorrentes destes Termos, as partes
            elegem o foro da sede da empresa UnionX BI.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Política de Privacidade</Text>
          <Text style={styles.paragraph}>
            A presente Política de Privacidade descreve como a UnionX BI,
            empresa proprietária do sistema Etiqueta Digital, coleta, utiliza e
            protege as informações dos seus usuários. Ao utilizar nossa
            plataforma, você concorda com as práticas descritas abaixo.
          </Text>

          <Text style={styles.sectionTitle}>1. Informações Coletadas</Text>
          <Text style={styles.paragraph}>
            Para o funcionamento pleno do sistema Etiqueta Digital, coletamos os
            seguintes dados:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Dados Cadastrais:</Text> Nome
              completo, e-mail, número de telefone, CPF e endereço residencial.
            </Text>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Dados do Veículo:</Text> Informações
              técnicas e identificação do veículo inserido no sistema.
            </Text>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Cookies Técnicos:</Text> Utilizamos
              cookies estritamente necessários para manter sua sessão ativa
              (login) e cookies de personalização (preferências de idioma e
              tema) para melhorar sua experiência de uso.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>2. Finalidade dos Dados</Text>
          <Text style={styles.paragraph}>
            As informações coletadas pela UnionX BI possuem as seguintes
            finalidades:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.listItem}>
              • Viabilizar o acesso e a segurança do usuário dentro da
              plataforma.
            </Text>
            <Text style={styles.listItem}>
              • Vincular registros e históricos ao veículo cadastrado.
            </Text>
            <Text style={styles.listItem}>
              • Permitir a comunicação direta para suporte técnico e avisos
              sobre o sistema.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            3. Armazenamento e Segurança (AWS)
          </Text>
          <Text style={styles.paragraph}>
            A segurança dos seus dados é tratada com rigor. As informações são
            armazenadas em servidores de nuvem da AWS (Amazon Web Services),
            utilizando infraestrutura de padrão internacional para garantir a
            proteção contra acessos não autorizados, perdas ou modificações.
          </Text>

          <Text style={styles.sectionTitle}>
            4. Gestão de Perfil e Exclusão
          </Text>
          <Text style={styles.paragraph}>
            O usuário possui total autonomia sobre seus dados pessoais:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Solicitação de Exclusão:</Text> Para
              excluir seu perfil, o usuário deve enviar um e-mail para
              suport@unionxbi.com. Por segurança, solicitaremos a confirmação de
              dados cadastrais para validar a identidade antes de processar a
              remoção.
            </Text>
            <Text style={styles.listItem}>
              <Text style={styles.bold}>• Retenção de Dados Técnicos:</Text>{" "}
              Após a exclusão definitiva do perfil pessoal (nome, CPF, contato),
              as informações relativas ao veículo permanecerão no sistema. Esses
              dados serão mantidos de forma desvinculada de qualquer identidade
              pessoal, servindo exclusivamente para fins de integridade do
              histórico do veículo e estatísticas da plataforma.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            5. Compartilhamento de Informações
          </Text>
          <Text style={styles.paragraph}>
            A UnionX BI não comercializa, não compartilha e não divulga dados de
            identificação pessoal com terceiros para fins publicitários. O
            compartilhamento de dados ocorre apenas quando exigido por lei ou
            ordem judicial.
          </Text>

          <Text style={styles.sectionTitle}>6. Compromisso do Usuário</Text>
          <Text style={styles.paragraph}>
            O usuário do Etiqueta Digital compromete-se a:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.listItem}>
              • Fornecer informações verídicas no cadastro.
            </Text>
            <Text style={styles.listItem}>
              • Não utilizar a plataforma para atividades ilícitas ou que violem
              direitos de terceiros.
            </Text>
            <Text style={styles.listItem}>
              • Não realizar tentativas de invasão ou introdução de softwares
              maliciosos nos sistemas da UnionX BI.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>7. Seus Direitos e Contato</Text>
          <Text style={styles.paragraph}>
            Em conformidade com a legislação vigente (LGPD), garantimos o
            direito de acesso, correção e exclusão dos dados. Para dúvidas ou
            solicitações sobre sua privacidade, utilize nosso canal oficial:
          </Text>
          <Text style={[styles.paragraph, styles.bold, styles.highlight]}>
            Suporte: suporte@unionxbi.com
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: Colors.background,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: Colors.textPrimary,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 40,
    gap: 14,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 24,
    padding: 18,
  },
  cardTitle: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: Colors.primary,
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.textPrimary,
    marginTop: 18,
    marginBottom: 8,
  },
  paragraph: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  bulletList: {
    marginBottom: 12,
    paddingLeft: 4,
  },
  listItem: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  bold: {
    fontFamily: Fonts.bodyBold,
    color: Colors.textPrimary,
  },
  highlight: {
    color: Colors.primary,
    marginTop: 8,
  },
});
