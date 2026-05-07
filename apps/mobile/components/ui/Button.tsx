import { useState } from 'react';
import { Pressable, Text, PressableProps } from 'react-native';

type ButtonVariant = 'primary' | 'ghost';

type ButtonProps = {
  label: string;
  variant?: ButtonVariant;
  onPress?: PressableProps['onPress'];
  disabled?: boolean;
  testID?: string;
};

export function Button({ label, variant = 'primary', onPress, disabled = false, testID }: ButtonProps) {
  const [isPressing, setIsPressing] = useState(false);

  const handlePress: PressableProps['onPress'] = (e) => {
    if (disabled || isPressing) return;
    
    setIsPressing(true);
    onPress?.(e);
    
    // Simple debounce/locking to prevent redundant triggers
    setTimeout(() => setIsPressing(false), 500);
  };

  const baseClasses = 'rounded-xl px-6 py-3 items-center justify-center';
  const variantClasses =
    variant === 'primary'
      ? 'bg-brand-primary active:opacity-80'
      : 'bg-white/10 border border-white/20 active:opacity-70';

  return (
    <Pressable
      testID={testID}
      className={`${baseClasses} ${variantClasses} ${(disabled || isPressing) ? 'opacity-50' : ''}`}
      onPress={handlePress}
      disabled={disabled || isPressing}
    >
      <Text
        className={
          variant === 'primary'
            ? 'text-white font-semibold text-base'
            : 'text-white/80 font-medium text-base'
        }
      >
        {label}
      </Text>
    </Pressable>
  );
}
