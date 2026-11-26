import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, fonts } from '@/theme';
import { TIEMPOS } from '@/data/mock';
import { kcal, useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { BotonIcono, Pantalla, pendiente, Tarjeta, Titulo, Txt } from '@/components/ui';

const DIAS = [
  { letra: 'L', n: 23 },
  { letra: 'M', n: 24, hoy: true },
  { letra: 'M', n: 25 },
  { letra: 'J', n: 26 },
  { letra: 'V', n: 27 },
  { letra: 'S', n: 28 },
  { letra: 'D', n: 29 },
];

export default function ComidaScreen() {
  const { calculo, comidas, totales, analisisAyer: ANALISIS_AYER } = useStore();
  const [busqueda, setBusqueda] = useState('');
  const excesoAyer = ANALISIS_AYER ? ANALISIS_AYER.consumido - calculo.meta : 0;

  return (
    <Pantalla style={{ gap: 14 }}>
      <View style={styles.filaEntre}>
        <Titulo>Comida</Titulo>
        <Txt w="600">
          {kcal(totales.kcal)}
          <Txt w="600" color={colors.mute}> / {kcal(calculo.meta)} kcal</Txt>
        </Txt>
      </View>

      <View style={{ flexDirection: 'row', gap: 6 }}>
        {DIAS.map((d) => (
          <View key={d.n} style={[styles.dia, d.hoy && { backgroundColor: colors.primary }]} accessibilityState={{ selected: !!d.hoy }}>
            <Txt size={12} color={d.hoy ? colors.ink : colors.mute}>{d.letra}</Txt>
            <Txt w="700" color={d.n > 24 ? colors.mute2 : colors.ink}>{d.n}</Txt>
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

      {ANALISIS_AYER && excesoAyer > 0 && (
        <Tarjeta style={{ gap: 10, borderWidth: 1, borderColor: colors.warnSoft }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="grafica" size={18} color={colors.warn} />
            <Txt w="600" size={13} color={colors.warn}>ANÁLISIS DE AYER</Txt>
          </View>
          <Txt lh={1.45}>
            Comiste {kcal(ANALISIS_AYER.consumido)} kcal, <Txt w="700">{kcal(excesoAyer)} por encima</Txt> de tu meta. Lo que más sumó fue el{' '}
            {ANALISIS_AYER.mayorAporte.nombre.toLowerCase()} ({ANALISIS_AYER.mayorAporte.kcal} kcal).
          </Txt>
          <View style={styles.idea}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt size={12} color={colors.mute}>Idea para hoy</Txt>
              <Txt w="600" size={14}>{ANALISIS_AYER.sustituto.nombre} · {ANALISIS_AYER.sustituto.kcal} kcal</Txt>
            </View>
            <Pressable accessibilityRole="button" onPress={() => pendiente('Más sustitutos')} style={styles.enlace}>
              <Txt w="600" size={14} color={colors.primaryLight}>Ver más</Txt>
            </Pressable>
          </View>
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
              <Pressable key={a.id} accessibilityRole="button" accessibilityHint="Editar porción" onPress={() => pendiente('Editar porción')} style={[styles.filaEntre, { paddingVertical: 8 }]}>
                <View style={{ flex: 1 }}>
                  <Txt>{a.nombre}</Txt>
                  <Txt size={13} color={colors.mute}>{a.porcion}</Txt>
                </View>
                <Txt size={14}>{a.kcal}</Txt>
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
  enlace: { minHeight: 44, justifyContent: 'center' },
  agregar: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
});
