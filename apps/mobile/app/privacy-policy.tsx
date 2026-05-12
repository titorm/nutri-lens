import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mb-6">
      <Text className="text-white font-bold text-base mb-2">{title}</Text>
      {children}
    </View>
  );
}

function Para({ children }: { children: string }) {
  return <Text className="text-white/75 text-sm leading-6 mb-2">{children}</Text>;
}

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <View className="flex-row items-center px-6 py-4 border-b border-white/10">
          <Pressable
            testID="privacy-policy-back"
            onPress={() => router.back()}
            className="mr-4"
          >
            <Text className="text-brand-primary text-base">← Voltar</Text>
          </Pressable>
          <Text className="text-white font-bold text-lg">Política de Privacidade</Text>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 24, paddingBottom: 48 }}
          showsVerticalScrollIndicator={false}
        >
          <Text className="text-white/50 text-xs mb-6">
            Versão: v1.0-2026 — Última atualização: Janeiro de 2026
          </Text>

          <Section title="1. Quem somos">
            <Para>
              O Nutri Lens é um aplicativo de rastreamento nutricional desenvolvido para ajudar
              usuários a monitorar sua alimentação e atingir objetivos de saúde. Este documento
              explica como coletamos, usamos e protegemos seus dados pessoais, em conformidade
              com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).
            </Para>
          </Section>

          <Section title="2. Dados coletados">
            <Para>Coletamos apenas os dados necessários para o funcionamento do app:</Para>
            {[
              'Endereço de e-mail (autenticação)',
              'Peso e altura (cálculo de objetivos nutricionais)',
              'Sexo biológico e ano de nascimento (cálculos metabólicos)',
              'Objetivos nutricionais (calorias, proteínas, carboidratos, gorduras)',
              'Histórico de consumo alimentar (registro de refeições)',
            ].map((item) => (
              <View key={item} className="flex-row items-start gap-2 mb-1">
                <Text className="text-brand-primary">•</Text>
                <Text className="text-white/75 text-sm flex-1">{item}</Text>
              </View>
            ))}
          </Section>

          <Section title="3. Finalidade e base legal">
            <Para>
              Seus dados são tratados com base no seu consentimento explícito (LGPD, Art. 7º, I)
              e para execução do contrato de prestação de serviço (Art. 7º, V).
            </Para>
            <Para>
              Utilizamos seus dados exclusivamente para: personalizar seus objetivos nutricionais,
              calcular seu progresso e gerar análises de macronutrientes. Não vendemos, alugamos
              ou compartilhamos seus dados com terceiros para fins comerciais.
            </Para>
          </Section>

          <Section title="4. Armazenamento e segurança">
            <Para>
              Seus dados são armazenados em servidores seguros (Supabase/PostgreSQL) com
              criptografia em repouso e em trânsito (TLS 1.3). Credenciais de autenticação
              são gerenciadas pelo Supabase Auth e nunca armazenadas em texto puro.
            </Para>
          </Section>

          <Section title="5. Seus direitos (LGPD — Art. 18)">
            {[
              ['Acesso', 'Solicitar cópia de todos os seus dados pessoais'],
              ['Correção', 'Corrigir dados incorretos ou desatualizados'],
              ['Exclusão', 'Deletar sua conta e todos os dados permanentemente'],
              ['Portabilidade', 'Receber seus dados em formato estruturado (CSV/JSON)'],
              ['Revogação', 'Retirar seu consentimento a qualquer momento'],
              ['Oposição', 'Opor-se ao tratamento em casos previstos em lei'],
            ].map(([right, desc]) => (
              <View key={right} className="mb-2">
                <Text className="text-white/90 text-sm font-semibold">{right}</Text>
                <Text className="text-white/65 text-sm">{desc}</Text>
              </View>
            ))}
          </Section>

          <Section title="6. Retenção de dados">
            <Para>
              Seus dados são mantidos enquanto sua conta estiver ativa. Ao deletar sua conta,
              todos os dados pessoais são removidos permanentemente e de forma irreversível dos
              nossos servidores, conforme exigido pela LGPD.
            </Para>
          </Section>

          <Section title="7. Contato">
            <Para>
              Para exercer seus direitos ou esclarecer dúvidas sobre esta política, entre em
              contato pelo e-mail: privacidade@nutri-lens.app
            </Para>
          </Section>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
