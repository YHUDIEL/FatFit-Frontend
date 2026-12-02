import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import type { Plan, PlanId } from '@/api/tipos';
import { useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { AvisoError, Badge, Boton, Cargando, Pantalla, ProBadge, Regresar, Titulo, Txt } from '@/components/ui';

/** «$399 / mes» o «Gratis». */
const precio = (p: Plan) => (p.precioMensual === null ? null : `$${Number(p.precioMensual).toLocaleString('es-MX')}`);

export default function PlanesScreen() {
  const { plan, planes: PLANES, cambiarPlan, recargar } = useStore();
  const [elegido, setElegido] = useState<PlanId>('pro');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string>();

  if (!PLANES.length) return <Cargando texto="Cargando planes…" />;
  const nombre = PLANES.find((p) => p.id === elegido)?.nombre ?? '';

  const confirmar = async () => {
    // El backend cambia el plan al momento; el cobro con Stripe / RevenueCat todavía está simulado.
    setGuardando(true);
    setError(undefined);
    try {
      await cambiarPlan(elegido);
      router.back();
    } catch (e) {
      setError(textoError(e));
      recargar();
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Pantalla style={{ gap: 14, flexGrow: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Regresar label="Regresar a Perfil" />
        <Titulo size={26}>Elige tu plan</Titulo>
      </View>

      <View accessibilityRole="radiogroup" style={{ gap: 14 }}>
        {PLANES.map((p) => {
          const sel = elegido === p.id;
          const actual = plan === p.id;
          return (
            <Pressable
              key={p.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: sel }}
              onPress={() => setElegido(p.id)}
              style={[styles.tarjeta, sel && styles.sel]}
            >
              <View style={styles.filaEntre}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Txt w={p.id === 'pro' ? '800' : '700'} size={p.id === 'pro' ? 20 : 18}>{p.nombre}</Txt>
                  {p.id === 'pro' && <ProBadge />}
                </View>
                {actual ? (
                  <Badge label="Tu plan actual" bg={colors.surface2} fg={colors.ink} />
                ) : p.id === 'pro' ? (
                  <Txt w="600" size={13} color={colors.primaryPale}>Recomendado</Txt>
                ) : null}
              </View>
              {p.beneficios.length ? (
                <View style={{ gap: 10 }}>
                  {p.beneficios.map((b) => (
                    <View key={b} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                      <Icon name="check" size={18} color={colors.primaryLight} strokeWidth={2.6} />
                      <Txt size={14} lh={1.4} style={{ flex: 1 }}>{b}</Txt>
                    </View>
                  ))}
                </View>
              ) : (
                <Txt size={14} lh={1.45} color={colors.mute}>{p.resumen}</Txt>
              )}
              <Txt w="700" size={16}>
                {precio(p) ?? 'Gratis'}
                {precio(p) && <Txt size={13} color={colors.mute}> / mes</Txt>}
              </Txt>
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: 10, marginTop: 'auto' }}>
        {!!error && <AvisoError texto={error} />}
        <Boton label={elegido === plan ? 'Ya tienes este plan' : `Elegir ${nombre}`} disabled={elegido === plan} onPress={confirmar} cargando={guardando} />
        <Txt size={12} lh={1.5} color={colors.mute2} style={{ textAlign: 'center' }}>
          Cancela cuando quieras. Tus datos se quedan contigo aunque regreses a Básico.
        </Txt>
      </View>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tarjeta: { padding: 16, gap: 10, borderRadius: 16, borderWidth: 2, borderColor: colors.surface, backgroundColor: colors.surface },
  sel: { borderColor: colors.primaryLight },
});
