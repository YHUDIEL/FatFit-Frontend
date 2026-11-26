import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { EstadoDia, SEMANA } from '@/data/mock';
import { useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { Boton, Pantalla, pendiente, Tarjeta, Titulo, Txt } from '@/components/ui';

export default function EntrenarScreen() {
  const { completados, toggleEjercicio, rutina: RUTINA_HOY } = useStore();
  const hechos = SEMANA.filter((d) => d.estado === 'hecho').length;
  const terminados = completados.length === RUTINA_HOY.ejercicios.length;

  return (
    <Pantalla>
      <View style={styles.filaEntre}>
        <Titulo>Entrenar</Titulo>
        <Txt size={14} color={colors.mute}>{hechos} de {RUTINA_HOY.sesionesSemana} esta semana</Txt>
      </View>

      <View style={{ flexDirection: 'row', gap: 6 }}>
        {SEMANA.map((d) => (
          <View key={d.dia} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <Txt w={d.estado === 'hoy' ? '700' : '400'} size={12} color={d.estado === 'hoy' ? colors.ink : colors.mute}>{d.dia}</Txt>
            <Dia estado={d.estado} />
          </View>
        ))}
      </View>

      <View style={styles.nota}>
        <Icon name="escudo" size={20} color={colors.primaryPale} />
        <Txt size={14} color="#E9E3FF" style={{ flex: 1 }}>{RUTINA_HOY.nota}</Txt>
      </View>

      <Tarjeta style={{ gap: 4 }}>
        <View style={{ gap: 4, paddingBottom: 10 }}>
          <Txt w="700" size={20}>{RUTINA_HOY.nombre}</Txt>
          <Txt size={14} color={colors.mute}>{RUTINA_HOY.minutos} min · {RUTINA_HOY.ejercicios.length} ejercicios · {RUTINA_HOY.equipo}</Txt>
        </View>
        {RUTINA_HOY.ejercicios.map((e) => {
          const hecho = completados.includes(e.id);
          return (
            <Pressable
              key={e.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: hecho }}
              accessibilityLabel={`${e.nombre}, ${e.dosis}`}
              onPress={() => toggleEjercicio(e.id)}
              style={styles.ejercicio}
            >
              <View style={[styles.circulo, hecho && { backgroundColor: colors.ok }]}>
                <Icon name={hecho ? 'check' : e.icono} size={22} color={hecho ? colors.okInk : colors.primaryLight} strokeWidth={hecho ? 3 : 2} />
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
        label={terminados ? '¡Rutina completada!' : completados.length ? `Continuar (${completados.length} de ${RUTINA_HOY.ejercicios.length})` : 'Empezar rutina'}
        onPress={() => pendiente('Modo entrenamiento')}
      />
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
