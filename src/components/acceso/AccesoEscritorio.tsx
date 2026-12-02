import React, { useState } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors } from '@/theme';
import { Icon, IconName } from '../Icon';
import { Simbolo } from '../Logo';
import { Txt } from '../ui';
import { FormularioLogin } from './FormularioLogin';
import { FormularioRegistro } from './FormularioRegistro';

export type Modo = 'login' | 'registro';

/** A partir de este ancho se usa el panel doble. */
export const ANCHO_PANEL_DOBLE = 900;

const DURACION = 520;

const TEXTOS: Record<Modo, { titulo: string; detalle: string }> = {
  login: {
    titulo: 'Tu cambio, paso a paso',
    detalle: 'Un plan de ejercicio y alimentación hecho para tu cuerpo, tu tiempo y tu ritmo.',
  },
  registro: {
    titulo: 'Empieza hoy, a tu ritmo',
    detalle: 'Contesta unas preguntas y en minutos tendrás tu meta diaria y tu primera rutina.',
  },
};

const BENEFICIOS: { icono: IconName; texto: string }[] = [
  { icono: 'grafica', texto: 'Meta diaria calculada de forma segura' },
  { icono: 'entrenar', texto: 'Rutinas para casa, gimnasio o parque' },
  { icono: 'fati', texto: 'Fati te explica todo en palabras simples' },
];

/**
 * Inicio de sesión y registro en computadora: formulario de un lado y bienvenida del otro.
 * Al cambiar de modo, los dos paneles se deslizan e intercambian su lugar.
 */
export function AccesoEscritorio({ inicial }: { inicial: Modo }) {
  const { width, height } = useWindowDimensions();
  const ancho = Math.min(1040, width - 64);
  const alto = Math.min(760, height - 48);
  const mitad = ancho / 2;

  const [modo, setModo] = useState<Modo>(inicial);
  // El formulario visible cambia a la mitad de la animación, cuando está transparente.
  const [mostrado, setMostrado] = useState<Modo>(inicial);
  const [animando, setAnimando] = useState(false);
  const [posicion] = useState(() => new Animated.Value(inicial === 'login' ? 0 : 1));
  const [opacidad] = useState(() => new Animated.Value(1));

  const cambiar = () => {
    if (animando) return;
    const destino: Modo = modo === 'login' ? 'registro' : 'login';
    setModo(destino);
    setAnimando(true);
    const nativo = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(posicion, { toValue: destino === 'login' ? 0 : 1, duration: DURACION, easing: Easing.inOut(Easing.cubic), useNativeDriver: nativo }),
      Animated.sequence([
        Animated.timing(opacidad, { toValue: 0, duration: DURACION / 2, useNativeDriver: nativo }),
        Animated.timing(opacidad, { toValue: 1, duration: DURACION / 2, useNativeDriver: nativo }),
      ]),
    ]).start(() => setAnimando(false));
    setTimeout(() => setMostrado(destino), DURACION / 2);
    // La dirección del navegador sigue al formulario, por si se recarga la página.
    if (Platform.OS === 'web') window.history.replaceState(null, '', destino === 'login' ? '/login' : '/registro');
  };

  const xFormulario = posicion.interpolate({ inputRange: [0, 1], outputRange: [0, mitad] });
  const xBienvenida = posicion.interpolate({ inputRange: [0, 1], outputRange: [mitad, 0] });
  const t = TEXTOS[mostrado];

  return (
    <View style={styles.fondo}>
      <View style={[styles.caja, { width: ancho, height: alto }]}>
        <Animated.View style={[styles.panel, { width: mitad, transform: [{ translateX: xFormulario }] }]}>
          <ScrollView contentContainerStyle={styles.formulario} keyboardShouldPersistTaps="handled">
            <Animated.View style={{ opacity: opacidad, flexGrow: 1 }}>
              {mostrado === 'login' ? <FormularioLogin alCrearCuenta={cambiar} /> : <FormularioRegistro alIniciarSesion={cambiar} />}
            </Animated.View>
          </ScrollView>
        </Animated.View>

        <Animated.View style={[styles.panel, styles.bienvenida, { width: mitad, transform: [{ translateX: xBienvenida }] }]}>
          <Animated.View style={{ opacity: opacidad, flex: 1, gap: 28 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Simbolo size={48} invertido />
              <Txt w="800" size={30} style={{ letterSpacing: -1.2 }}>
                Fat<Txt w="800" size={30} color={colors.primaryPale} style={{ letterSpacing: -1.2 }}>Fit</Txt>
              </Txt>
            </View>

            <View style={{ gap: 12 }}>
              <Txt accessibilityRole="header" w="800" size={34} lh={1.15} style={{ letterSpacing: -1 }}>{t.titulo}</Txt>
              <Txt size={17} lh={1.5} color="#EDE9FE">{t.detalle}</Txt>
            </View>

            <View style={{ gap: 14 }}>
              {BENEFICIOS.map((b) => (
                <View key={b.texto} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={styles.iconoBeneficio}>
                    <Icon name={b.icono} size={20} />
                  </View>
                  <Txt w="500" size={15} style={{ flex: 1 }}>{b.texto}</Txt>
                </View>
              ))}
            </View>

          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  caja: { borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: colors.surface2, backgroundColor: colors.sidebar },
  panel: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  formulario: { flexGrow: 1, padding: 44, paddingBottom: 32 },
  bienvenida: { padding: 48, backgroundColor: colors.primary },
  iconoBeneficio: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
});
