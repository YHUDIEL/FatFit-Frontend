import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { colors } from '@/theme';
import { SVG_DECORATIVO } from './Icon';
import { Txt } from './ui';

/** Símbolo: dos F que suben de altura, como un escalón de progreso. */
export function Simbolo({ size = 88, invertido }: { size?: number; /** Círculo blanco con trazo morado, para fondos morados. */ invertido?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 88 88" {...SVG_DECORATIVO}>
      <Circle cx="44" cy="44" r="44" fill={invertido ? '#FFFFFF' : colors.primary} />
      <G transform="translate(14 14) scale(2.5)" fill="none" stroke={invertido ? colors.primary : '#FFFFFF'} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M6 19V10h5.5M6 14.5h4" />
        <Path d="M12.5 19V5h6M12.5 11.5h4.5" />
      </G>
    </Svg>
  );
}

export function Wordmark({ size = 44 }: { size?: number }) {
  return (
    <Txt accessibilityRole="header" accessibilityLabel="FatFit" w="800" size={size} lh={1} style={{ letterSpacing: -size * 0.04 }}>
      Fat<Txt w="800" size={size} lh={1} color={colors.primaryLight} style={{ letterSpacing: -size * 0.04 }}>Fit</Txt>
    </Txt>
  );
}

export function Logo({ simbolo = 96, texto = 44 }: { simbolo?: number; texto?: number }) {
  return (
    <View style={{ alignItems: 'center', gap: 16 }}>
      <Simbolo size={simbolo} />
      <Wordmark size={texto} />
    </View>
  );
}
