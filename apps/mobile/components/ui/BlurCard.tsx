import { BlurView, BlurViewProps } from 'expo-blur';
import { StyleSheet, View, ViewProps } from 'react-native';

type BlurCardProps = {
  children: React.ReactNode;
  intensity?: number;
  style?: ViewProps['style'];
} & Omit<BlurViewProps, 'style'>;

export function BlurCard({ children, intensity = 20, style, ...rest }: BlurCardProps) {
  return (
    <BlurView
      intensity={intensity}
      tint="dark"
      style={style}
      {...rest}
    >
      <View className="bg-white/10 border border-white/20 rounded-2xl p-4 overflow-hidden backdrop-blur-3xl">
        {children}
      </View>
    </BlurView>
  );
}
