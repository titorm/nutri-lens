import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/supabase/auth-context';
import type { MacroVisibility } from '@nutri-lens/shared';

type MacroKey = keyof MacroVisibility;

const MACRO_LABELS: Record<MacroKey, string> = {
  calories: 'Calorias',
  protein: 'Proteínas',
  carbs: 'Carboidratos',
  fat: 'Gorduras',
  sodium: 'Sódio (opcional)',
  fiber: 'Fibras (opcional)',
};

const DEFAULT_VISIBILITY: MacroVisibility = {
  calories: true,
  protein: true,
  carbs: true,
  fat: true,
  sodium: false,
  fiber: false,
};

export default function MacroDisplayScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [visibility, setVisibility] = useState<MacroVisibility>(DEFAULT_VISIBILITY);
  const [simpleModeActive, setSimpleModeActive] = useState(false);
  const [simpleMacro, setSimpleMacro] = useState<MacroKey | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const prevVisibilityRef = useRef<MacroVisibility>(DEFAULT_VISIBILITY);

  const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';

  useEffect(() => {
    async function loadProfile() {
      if (!session) return;
      try {
        const res = await fetch(`${apiUrl}/api/v1/users/profile`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (res.ok) {
          const data = await res.json() as { macroVisibility?: MacroVisibility };
          if (data.macroVisibility) {
            setVisibility(data.macroVisibility);
            prevVisibilityRef.current = data.macroVisibility;
            const enabled = Object.entries(data.macroVisibility).filter(([, v]) => v);
            if (enabled.length === 1) {
              setSimpleModeActive(true);
              setSimpleMacro(enabled[0][0] as MacroKey);
            }
          }
        }
      } catch {
        // non-blocking — use defaults
      } finally {
        setProfileLoaded(true);
      }
    }
    void loadProfile();
  }, [session, apiUrl]);

  function toggleMacro(key: MacroKey) {
    setError('');
    if (simpleModeActive) return;
    setVisibility(prev => ({ ...prev, [key]: !prev[key] }));
  }

  function activateSimpleMode() {
    setError('');
    prevVisibilityRef.current = visibility;
    setSimpleModeActive(true);
    setSimpleMacro(null);
  }

  function selectSimpleMacro(key: MacroKey) {
    setError('');
    const next: MacroVisibility = {
      calories: false,
      protein: false,
      carbs: false,
      fat: false,
      sodium: false,
      fiber: false,
      [key]: true,
    };
    setVisibility(next);
    setSimpleMacro(key);
  }

  function exitSimpleMode() {
    setSimpleModeActive(false);
    setSimpleMacro(null);
    setVisibility(prevVisibilityRef.current);
    setError('');
  }

  async function handleSave() {
    if (simpleModeActive && simpleMacro === null) {
      setError('Selecione um macro para o modo simples.');
      return;
    }

    const enabledCount = Object.values(visibility).filter(Boolean).length;
    if (enabledCount === 0) {
      setError('Pelo menos um macro deve estar habilitado.');
      return;
    }

    if (!session) {
      setError('Sessão expirada. Faça login novamente.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const res = await fetch(`${apiUrl}/api/v1/users/profile`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ macroVisibility: visibility }),
      });

      if (!res.ok) {
        setError('Erro ao salvar configurações. Tente novamente.');
        setSaving(false);
        return;
      }

      setSaving(false);
      router.back();
    } catch {
      setError('Erro de conexão. Verifique sua internet.');
      setSaving(false);
    }
  }

  const macroKeys: MacroKey[] = ['calories', 'protein', 'carbs', 'fat', 'sodium', 'fiber'];

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 p-6" contentContainerStyle={{ gap: 16 }}>
          <View className="flex-row items-center gap-4 mb-2">
            <TouchableOpacity testID="back-button" onPress={() => router.back()}>
              <Text className="text-white/60 text-base">← Voltar</Text>
            </TouchableOpacity>
          </View>

          <Text className="text-white text-2xl font-bold">Exibição de macros</Text>
          <Text className="text-white/60 text-sm">
            Escolha quais macros aparecem no seu dashboard.
          </Text>

          {/* Standard toggles */}
          <BlurCard>
            <Text className="text-white/80 font-semibold mb-3">Macros visíveis</Text>
            {macroKeys.map(key => (
              <View key={key} className="flex-row items-center justify-between py-2">
                <Text className="text-white/80">{MACRO_LABELS[key]}</Text>
                <Switch
                  testID={`toggle-${key}`}
                  value={visibility[key]}
                  onValueChange={() => toggleMacro(key)}
                  disabled={simpleModeActive || !profileLoaded}
                />
              </View>
            ))}
          </BlurCard>

          {/* Simple mode section */}
          <View testID="simple-mode-section">
            <BlurCard>
              <Text className="text-white/80 font-semibold mb-1">Modo simples</Text>
              <Text className="text-white/50 text-xs mb-3">
                Exibe apenas um macro em destaque (ideal para diabéticos).
              </Text>
              {simpleModeActive ? (
                <>
                  <Text className="text-white/60 text-xs mb-2">Selecione o macro principal:</Text>
                  <View className="gap-2">
                    {macroKeys.map(key => (
                      <TouchableOpacity
                        key={key}
                        testID={`simple-radio-${key}`}
                        onPress={() => selectSimpleMacro(key)}
                        className="flex-row items-center gap-3 py-1"
                      >
                        <View className={`w-4 h-4 rounded-full border border-white/50 ${simpleMacro === key ? 'bg-green-400' : 'bg-transparent'}`} />
                        <Text className="text-white/80">{MACRO_LABELS[key]}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity onPress={exitSimpleMode} className="mt-3">
                    <Text className="text-white/40 text-xs">Sair do modo simples</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  testID="enable-simple-mode"
                  onPress={profileLoaded ? activateSimpleMode : undefined}
                  className="py-2"
                >
                  <Text className={`text-sm ${profileLoaded ? 'text-green-400' : 'text-white/20'}`}>Ativar modo simples</Text>
                </TouchableOpacity>
              )}
            </BlurCard>
          </View>

          {error !== '' && (
            <Text className="text-red-400 text-sm text-center">{error}</Text>
          )}

          <Button
            testID="save-button"
            label={saving ? 'Salvando...' : 'Salvar'}
            onPress={() => void handleSave()}
            disabled={saving}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
