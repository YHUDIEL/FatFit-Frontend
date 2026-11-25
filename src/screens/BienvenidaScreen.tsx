import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { Icon, IconName } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { Boton, Pantalla, pendiente, Txt } from '@/components/ui';

const BENEFICIOS: { icono: IconName; texto: string }[] = [
  { icono: 'grafica', texto: 'Calculamos tu meta diaria de forma segura' },
  { icono: 'entrenar', texto: 'Rutinas para casa, gimnasio o parque' },
  { icono: 'fati', texto: 'Fati te explica todo en palabras simples' },
];

export default function BienvenidaScreen() {
  return (
    <Pantalla style={{ gap: 36, paddingTop: 80, flexGrow: 1 }}>
      <Logo />

      <View style={{ gap: 10 }}>
        <Txt accessibilityRole="header" w="800" size={28} lh={1.15} style={styles.centro}>Tu cambio, paso a paso</Txt>
        <Txt size={16} lh={1.5} color={colors.mute} style={styles.centro}>
          Un plan de ejercicio y alimentación hecho para tu cuerpo, tu tiempo y tu ritmo.
        </Txt>
      </View>

      <View style={{ gap: 12 }}>
        {BENEFICIOS.map((b) => (
          <View key={b.texto} style={styles.beneficio}>
            <Icon name={b.icono} color={colors.primaryLight} />
            <Txt w="500" style={{ flex: 1 }}>{b.texto}</Txt>
          </View>
        ))}
      </View>

      <View style={{ gap: 12, marginTop: 'auto' }}>
        <Boton label="Crear cuenta" onPress={() => router.push('/cuestionario')} />
        <Boton label="Ya tengo cuenta" variante="secundario" onPress={() => router.replace('/inicio')} />
        <Txt size={12} lh={1.5} color={colors.mute2} style={styles.centro}>
          Al continuar aceptas los{' '}
          <Txt size={12} color={colors.primaryLight} onPress={() => pendiente('Términos')} accessibilityRole="link">Términos</Txt> y el{' '}
          <Txt size={12} color={colors.primaryLight} onPress={() => pendiente('Aviso de privacidad')} accessibilityRole="link">Aviso de privacidad</Txt>.
          FatFit no sustituye la atención médica.
        </Txt>
      </View>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  centro: { textAlign: 'center' },
  beneficio: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, backgroundColor: colors.surface },
});
