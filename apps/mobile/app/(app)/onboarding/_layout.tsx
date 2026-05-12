import { Stack } from 'expo-router';
import { View, Text } from 'react-native';
import { useSegments } from 'expo-router';

const STEPS = ['consent', 'profile', 'goals', 'entry-path'];

function ProgressIndicator() {
  const segments = useSegments();
  const currentScreen = segments[segments.length - 1];
  const currentStep = STEPS.indexOf(currentScreen as string);
  const step = currentStep === -1 ? 0 : currentStep;

  return (
    <View className="flex-row items-center justify-center gap-2 py-4 bg-brand-dark">
      {STEPS.map((_, i) => (
        <View
          key={i}
          className={`h-2 rounded-full ${i <= step ? 'bg-brand-primary w-6' : 'bg-white/30 w-2'}`}
        />
      ))}
      <Text className="text-white/60 text-xs ml-2">
        {step + 1} / {STEPS.length}
      </Text>
    </View>
  );
}

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
        header: () => <ProgressIndicator />,
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="consent" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="goals" />
      <Stack.Screen name="entry-path" />
    </Stack>
  );
}
