import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import type { EstadoDia } from '@/api/tipos';
import { useStore } from '@/store';
import { Icon, IconName } from '@/components/Icon';
import { AvisoError, Boton, Cargando, Pantalla, pendiente, Tarjeta, Titulo, Txt } from '@/components/ui';

const ICONOS: Record<string, IconName> = { caminar: 'caminar', entrenar: 'entrenar', estirar: 'estirar' };

export default function EntrenarScreen() {
  const { rutina, estadisticas, toggleEjercicio, errorCarga, recargar } = useStore();
  const [marcando, setMarcando] = useState<string | null>(null);
  const [error, setError] = useState<string>();

  if (!rutina) {
    if (errorCarga) {
      return (
        <Pantalla>
          <Titulo>Entrenar</Titulo>
          <AvisoError texto={errorCarga} onReintentar={recargar} />
        </Pantalla>
      );
    }
    return <Cargando texto="Armando tu rutina…" />;
  }

  const marcar = async (id: string) => {
    setMarcando(id);
    setError(undefined);
    try {
      await toggleEjercicio(id);
    } catch (e) {
      setError(textoError(e));
    } finally {
      setMarcando(null);
    }
  };

  const completados = rutina.completados;
  const total = rutina.ejercicios.length;

  return (
    <Pantalla>
      <View style={styles.filaEntre}>
        <Titulo>Entrenar</Titulo>
        <Txt size={14} color={colors.mute}>{estadisticas.entrenosSemana} de {rutina.sesionesSemana} esta semana</Txt>
      </View>

      <View style={{ flexDirection: 'row', gap: 6 }}>
        {rutina.semana.map((d) => (
          <View key={d.fecha} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <Txt w={d.estado === 'hoy' ? '700' : '400'} size={12} color={d.estado === 'hoy' ? colors.ink : colors.mute}>{d.dia}</Txt>
            <Dia estado={d.estado} />
          </View>
        ))}
      </View>

      <View style={styles.nota}>
        <Icon name="escudo" size={20} color={colors.primaryPale} />
        <Txt size={14} color="#E9E3FF" style={{ flex: 1 }}>{rutina.nota}</Txt>
      </View>

      {!!error && <AvisoError texto={error} />}

      {rutina.esDiaDeEntreno ? (
        <>
          <Tarjeta style={{ gap: 4 }}>
            <View style={{ gap: 4, paddingBottom: 10 }}>
              <Txt w="700" size={20}>{rutina.nombre}</Txt>
              <Txt size={14} color={colors.mute}>{rutina.minutos} min · {total} ejercicios · {rutina.equipo}</Txt>
            </View>
            {rutina.ejercicios.map((e) => {
              const hecho = completados.includes(e.id);
              return (
                <Pressable
                  key={e.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: hecho, busy: marcando === e.id }}
                  accessibilityLabel={`${e.nombre}, ${e.dosis}`}
                  disabled={marcando !== null}
                  onPress={() => marcar(e.id)}
                  style={styles.ejercicio}
                >
                  <View style={[styles.circulo, hecho && { backgroundColor: colors.ok }]}>
                    <Icon name={hecho ? 'check' : (ICONOS[e.icono] ?? 'entrenar')} size={22} color={hecho ? colors.okInk : colors.primaryLight} strokeWidth={hecho ? 3 : 2} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt w="600" style={hecho && { color: colors.mute, textDecorationLine: 'line-through' }}>{e.nombre}</Txt>
                    <Txt size={13} color={colors.mute}>{e.dosis}</Txt>
                  </View>
                </Pressable>
              );
            })}
          </Tarjeta>

          <Boton
            label={rutina.completada ? '¡Rutina completada!' : completados.length ? `Continuar (${completados.length} de ${total})` : 'Empezar rutina'}
            onPress={() => pendiente('Modo entrenamiento')}
          />
        </>
      ) : (
        <Tarjeta style={{ gap: 6 }}>
          <Txt w="700" size={20}>Hoy toca descansar</Txt>
          <Txt size={14} lh={1.45} color={colors.mute}>
            Tu siguiente sesión está marcada en la semana. Caminar un rato o estirarte también suma.
          </Txt>
        </Tarjeta>
      )}
    </Pantalla>
  );
}

function Dia({ estado }: { estado: EstadoDia }) {
  if (estado === 'hecho')
    return (
      <View style={[styles.dia, { backgroundColor: colors.ok }]} accessibilityLabel="Completado">
        <Icon name="check" size={18} color={colors.okInk} strokeWidth={3} />
      </View>
    );
  if (estado === 'hoy')
    return (
      <View style={[styles.dia, { borderWidth: 2, borderColor: colors.primaryLight }]}>
        <Txt w="600" size={12} color={colors.primaryLight}>Hoy</Txt>
      </View>
    );
  if (estado === 'descanso')
    return (
      <View style={[styles.dia, { backgroundColor: colors.surface }]} accessibilityLabel="Descanso">
        <Txt size={11} color={colors.mute2}>—</Txt>
      </View>
    );
  return <View style={[styles.dia, { backgroundColor: colors.surface2 }]} accessibilityLabel="Pendiente" />;
}

const styles = StyleSheet.create({
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dia: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  nota: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.primarySoft },
  ejercicio: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.surface2 },
  circulo: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
});
