import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, fonts } from '@/theme';
import { textoError } from '@/api/cliente';
import type { Alimento } from '@/api/tipos';
import { TIEMPOS } from '@/data/catalogos';
import { kcal, useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { AvisoError, BotonIcono, Pantalla, pendiente, Tarjeta, Titulo, Txt } from '@/components/ui';

const LETRAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Días de la semana actual (lunes a domingo) con el de hoy marcado. */
function semanaActual() {
  const hoy = new Date();
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  return LETRAS.map((letra, i) => {
    const d = new Date(lunes);
    d.setDate(lunes.getDate() + i);
    return { letra, n: d.getDate(), hoy: d.toDateString() === hoy.toDateString(), futuro: d > hoy };
  });
}

export default function ComidaScreen() {
  const { calculo, comidas, totales, analisisAyer: analisis, quitarAlimento } = useStore();
  const [busqueda, setBusqueda] = useState('');
  const [error, setError] = useState<string>();

  const quitar = (a: Alimento) => {
    const hacer = async () => {
      setError(undefined);
      try {
        await quitarAlimento(a.id);
      } catch (e) {
        setError(textoError(e));
      }
    };
    const pregunta = `¿Quitar ${a.nombre} de tu registro de hoy?`;
    if (Platform.OS === 'web') {
      if (window.confirm(pregunta)) hacer();
      return;
    }
    Alert.alert('Quitar alimento', pregunta, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: hacer },
    ]);
  };

  return (
    <Pantalla style={{ gap: 14 }}>
      <View style={styles.filaEntre}>
        <Titulo>Comida</Titulo>
        {calculo && (
          <Txt w="600">
            {kcal(totales.kcal)}
            <Txt w="600" color={colors.mute}> / {kcal(calculo.meta)} kcal</Txt>
          </Txt>
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: 6 }}>
        {semanaActual().map((d) => (
          <View key={d.n} style={[styles.dia, d.hoy && { backgroundColor: colors.primary }]} accessibilityState={{ selected: d.hoy }}>
            <Txt size={12} color={d.hoy ? colors.ink : colors.mute}>{d.letra}</Txt>
            <Txt w="700" color={d.futuro ? colors.mute2 : colors.ink}>{d.n}</Txt>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={styles.buscar}>
          <Icon name="buscar" size={20} color={colors.mute} />
          <TextInput
            accessibilityLabel="Buscar alimento"
            value={busqueda}
            onChangeText={setBusqueda}
            onSubmitEditing={() => pendiente('Búsqueda de alimentos')}
            placeholder="Buscar alimento"
            placeholderTextColor={colors.mute2}
            returnKeyType="search"
            style={styles.input}
          />
        </View>
        <BotonIcono icono="codigo" label="Escanear código de barras" fondo={colors.surface} size={48} onPress={() => pendiente('Escáner de código de barras')} />
      </View>

      {!!error && <AvisoError texto={error} />}

      {analisis && analisis.estado === 'exceso' && analisis.mayorAporte && (
        <Tarjeta style={{ gap: 10, borderWidth: 1, borderColor: colors.warnSoft }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="grafica" size={18} color={colors.warn} />
            <Txt w="600" size={13} color={colors.warn}>ANÁLISIS DE AYER</Txt>
          </View>
          <Txt lh={1.45}>
            Comiste {kcal(analisis.consumido)} kcal, <Txt w="700">{kcal(analisis.exceso)} por encima</Txt> de tu meta. Lo que más sumó fue{' '}
            {analisis.mayorAporte.nombre.toLowerCase()} ({kcal(analisis.mayorAporte.kcal)} kcal).
          </Txt>
          {analisis.sustituto && (
            <View style={styles.idea}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt size={12} color={colors.mute}>Idea para hoy</Txt>
                <Txt w="600" size={14}>{analisis.sustituto.nombre} · {kcal(analisis.sustituto.kcal)} kcal</Txt>
              </View>
              <Txt size={13} color={colors.ok}>−{kcal(analisis.sustituto.ahorro)} kcal</Txt>
            </View>
          )}
        </Tarjeta>
      )}

      {analisis && (analisis.estado === 'dentro_de_meta' || analisis.estado === 'por_debajo_del_minimo') && (
        <Tarjeta style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="grafica" size={18} color={colors.primaryLight} />
            <Txt w="600" size={13} color={colors.primaryLight}>ANÁLISIS DE AYER</Txt>
          </View>
          <Txt lh={1.45}>{analisis.mensaje}</Txt>
        </Tarjeta>
      )}

      {TIEMPOS.map((t) => {
        const lista = comidas[t.id];
        const suma = lista.reduce((s, a) => s + a.kcal, 0);
        return (
          <Tarjeta key={t.id} style={{ gap: 0, paddingVertical: 6, paddingHorizontal: 16 }}>
            <View style={[styles.filaEntre, { paddingVertical: 10 }]}>
              <Txt w="700" size={16}>{t.titulo}</Txt>
              {lista.length > 0 ? (
                <Txt size={14} color={colors.mute}>{kcal(suma)} kcal</Txt>
              ) : (
                <Pressable accessibilityRole="button" accessibilityLabel={`Agregar ${t.titulo.toLowerCase()}`} onPress={() => pendiente('Agregar alimento')} style={styles.agregar}>
                  <Icon name="mas" size={20} color={colors.primaryLight} strokeWidth={2.2} />
                  <Txt w="600" color={colors.primaryLight}>Agregar</Txt>
                </Pressable>
              )}
            </View>
            {lista.map((a) => (
              <Pressable
                key={a.id}
                accessibilityRole="button"
                accessibilityLabel={`${a.nombre}, ${a.porcion}, ${Math.round(a.kcal)} kilocalorías`}
                accessibilityHint="Quitar del registro"
                onPress={() => quitar(a)}
                style={[styles.filaEntre, { paddingVertical: 8 }]}
              >
                <View style={{ flex: 1 }}>
                  <Txt>{a.nombre}</Txt>
                  <Txt size={13} color={colors.mute}>{a.porcion}</Txt>
                </View>
                <Txt size={14}>{Math.round(a.kcal)}</Txt>
              </Pressable>
            ))}
          </Tarjeta>
        );
      })}
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dia: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 6, borderRadius: 12 },
  buscar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.surface },
  input: { flex: 1, minWidth: 0, height: 44, color: colors.ink, fontFamily: fonts.regular, fontSize: 16 },
  idea: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: colors.surface2 },
  agregar: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
});
