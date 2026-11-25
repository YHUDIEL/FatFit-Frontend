import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { LUGARES, MINUTOS } from '@/data/mock';
import { useStore } from '@/store';
import { BarraProgreso, Boton, Pantalla, Regresar, Titulo, Txt } from '@/components/ui';

/** Paso 3 de 6 del perfil inicial; los demás pasos quedan pendientes de diseño. */
export default function CuestionarioScreen() {
  const { lugar, setLugar, minutos, setMinutos } = useStore();

  return (
    <Pantalla style={{ gap: 24, flexGrow: 1 }}>
      <View style={styles.fila}>
        <Regresar />
        <View style={{ flex: 1, gap: 6 }}>
          <Txt size={13} color={colors.mute}>Paso 3 de 6 · Tu actividad</Txt>
          <BarraProgreso valor={3 / 6} color={colors.primary} />
        </View>
      </View>

      <View style={{ gap: 6 }}>
        <Titulo size={26}>¿Dónde vas a entrenar?</Titulo>
        <Txt lh={1.5} color={colors.mute}>Armamos tu rutina con lo que tienes a la mano.</Txt>
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel="Lugar de entrenamiento" style={{ gap: 10 }}>
        {LUGARES.map((l) => {
          const sel = lugar === l.id;
          return (
            <Pressable
              key={l.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: sel }}
              onPress={() => setLugar(l.id)}
              style={[styles.opcion, sel && styles.opcionSel]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Txt w="600" size={16}>{l.titulo}</Txt>
                <Txt size={13} color={colors.mute}>{l.detalle}</Txt>
              </View>
              <View style={[styles.radio, sel && styles.radioSel]} />
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: 10 }}>
        <Txt w="700" size={16}>¿Cuánto tiempo tienes al día?</Txt>
        <View accessibilityRole="radiogroup" accessibilityLabel="Minutos al día" style={styles.minutos}>
          {MINUTOS.map((m) => {
            const sel = minutos === m;
            return (
              <Pressable
                key={m}
                accessibilityRole="radio"
                accessibilityState={{ checked: sel }}
                onPress={() => setMinutos(m)}
                style={[styles.minuto, { backgroundColor: sel ? colors.primary : colors.surface }]}
              >
                <Txt w="600">{m} min</Txt>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Boton label="Continuar" onPress={() => router.replace('/inicio')} style={{ marginTop: 'auto' }} />
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
  opcionSel: { backgroundColor: colors.primarySoft, borderColor: colors.primaryLight },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#636366' },
  radioSel: { borderWidth: 7, borderColor: colors.primaryLight, backgroundColor: colors.ink },
  minutos: { flexDirection: 'row', gap: 8 },
  minuto: { flex: 1, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
