import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { colors } from '@/theme';
import { Txt } from './ui';

/** Anillo de progreso de calorías con el número restante al centro. */
export function AnilloCalorias({ consumidas, meta, size = 124 }: { consumidas: number; meta: number; size?: number }) {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, consumidas / meta);
  const restantes = Math.max(0, meta - consumidas);
  return (
    <View
      accessible
      accessibilityLabel={`${consumidas} de ${meta} kilocalorías consumidas, quedan ${restantes}`}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.surface2} strokeWidth={12} />
        {pct > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={consumidas > meta ? colors.warn : colors.primary}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={`${c * pct} ${c}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      <Txt w="800" size={26} lh={1.1}>{Math.round(restantes).toLocaleString('es-MX')}</Txt>
      <Txt size={12} color={colors.mute}>kcal restantes</Txt>
    </View>
  );
}

/** Línea de peso; se adapta al ancho disponible. */
export function GraficaPeso({ datos, alto = 132 }: { datos: { fecha: string; kg: number }[]; alto?: number }) {
  const [ancho, setAncho] = useState(0);
  const kgs = datos.map((d) => d.kg);
  const min = Math.min(...kgs) - 0.5;
  const max = Math.max(...kgs) + 0.5;
  const pad = 8;
  const util = alto - 28;
  const x = (i: number) => pad + (i * (ancho - pad * 2)) / Math.max(1, datos.length - 1);
  const y = (kg: number) => 10 + ((max - kg) / (max - min)) * (util - 10);
  const puntos = datos.map((d, i) => `${x(i)},${y(d.kg)}`).join(' ');
  const ultimo = datos[datos.length - 1];

  return (
    <View
      accessible
      accessibilityLabel={`Peso de ${datos[0].kg} a ${ultimo.kg} kilos`}
      onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
      style={{ height: alto }}
    >
      {ancho > 0 && (
        <Svg width={ancho} height={util}>
          {[10, util / 2, util - 2].map((yy) => (
            <Line key={yy} x1={0} x2={ancho} y1={yy} y2={yy} stroke={colors.surface2} />
          ))}
          <Polyline points={puntos} fill="none" stroke={colors.primaryLight} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={x(datos.length - 1)} cy={y(ultimo.kg)} r={5} fill={colors.primaryLight} stroke={colors.surface} strokeWidth={2} />
        </Svg>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
        <Txt size={11} color={colors.mute2}>{datos[0].fecha}</Txt>
        <Txt size={11} color={colors.mute2}>{ultimo.fecha}</Txt>
      </View>
    </View>
  );
}
