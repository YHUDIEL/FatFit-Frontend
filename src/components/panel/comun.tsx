import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleProp, StyleSheet, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { colors, fonts } from '@/theme';
import { textoError } from '@/api/cliente';
import { AvisoError, Titulo, Txt } from '../ui';

/** Carga datos del backend y expone el estado de carga y error. */
export function useCarga<T>(pedir: () => Promise<T>) {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  // Se vuelve a pedir cuando cambian los filtros (pedir) o al pulsar «Reintentar» (version).
  useEffect(() => {
    let vigente = true;
    pedir()
      .then((d) => {
        if (!vigente) return;
        setDatos(d);
        setError(null);
      })
      .catch((e) => vigente && setError(textoError(e)))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [pedir, version]);

  const recargar = useCallback(() => {
    setCargando(true);
    setError(null);
    setVersion((v) => v + 1);
  }, []);

  return { datos, setDatos, cargando, error, recargar };
}

/** Contenedor de cada sección del panel: título, descripción y contenido con ancho máximo. */
export function SeccionAdmin({ titulo, detalle, acciones, children }: { titulo: string; detalle: string; acciones?: React.ReactNode; children: React.ReactNode }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.contenido}>
      <View style={styles.encabezado}>
        <View style={{ gap: 4, flexShrink: 1 }}>
          <Titulo>{titulo}</Titulo>
          <Txt color={colors.mute}>{detalle}</Txt>
        </View>
        {acciones}
      </View>
      {children}
    </ScrollView>
  );
}

/** Estado de carga o error de una sección. Devuelve null cuando ya hay datos. */
export function EstadoCarga({ cargando, error, recargar }: { cargando: boolean; error: string | null; recargar: () => void }) {
  if (error) return <AvisoError texto={error} onReintentar={recargar} />;
  if (cargando) return <ActivityIndicator color={colors.primaryLight} style={{ marginTop: 40 }} />;
  return null;
}

export function Kpi({ etiqueta, valor, detalle, color = colors.ink }: { etiqueta: string; valor: string; detalle?: string; color?: string }) {
  return (
    <View style={styles.kpi}>
      <Txt size={14} color={colors.mute}>{etiqueta}</Txt>
      <Txt w="800" size={28} color={color}>{valor}</Txt>
      {!!detalle && <Txt size={13} color={colors.mute}>{detalle}</Txt>}
    </View>
  );
}

/** Tabla simple: encabezados y filas con columnas de ancho proporcional. */
export function Tabla({ columnas, children }: { columnas: { titulo: string; flex?: number; ancho?: number }[]; children: React.ReactNode }) {
  return (
    <View style={styles.tabla}>
      <View style={[styles.fila, { borderTopWidth: 0 }]}>
        {columnas.map((c) => (
          <Txt key={c.titulo} w="600" size={13} color={colors.mute} style={celda(c)}>{c.titulo}</Txt>
        ))}
      </View>
      {children}
    </View>
  );
}

export const celda = (c: { flex?: number; ancho?: number }): StyleProp<ViewStyle> => (c.ancho ? { width: c.ancho } : { flex: c.flex ?? 1, minWidth: 0 });

export function Fila({ children, apagada }: { children: React.ReactNode; apagada?: boolean }) {
  return <View style={[styles.fila, apagada && { opacity: 0.55 }]}>{children}</View>;
}

/** Botón pequeño para acciones dentro de una tabla. */
export function BotonChico({ label, onPress, tono = 'normal', cargando, disabled }: { label: string; onPress: () => void; tono?: 'normal' | 'peligro' | 'primario'; cargando?: boolean; disabled?: boolean }) {
  const color = tono === 'peligro' ? colors.warn : tono === 'primario' ? colors.ink : colors.text2;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || cargando}
      onPress={onPress}
      style={[styles.botonChico, tono === 'primario' && { backgroundColor: colors.primary, borderColor: colors.primary }, tono === 'peligro' && { borderColor: colors.warn }, disabled && { opacity: 0.4 }]}
    >
      {cargando ? <ActivityIndicator size="small" color={color} /> : <Txt w="600" size={13} color={color}>{label}</Txt>}
    </Pressable>
  );
}

/** Campo de texto compacto para el panel. */
export function Entrada({ style, ...rest }: TextInputProps) {
  return <TextInput placeholderTextColor={colors.mute2} style={[styles.entrada, style]} {...rest} />;
}

export function Insignia({ texto, tono = 'neutro' }: { texto: string; tono?: 'neutro' | 'ok' | 'aviso' | 'morado' }) {
  const t = {
    neutro: { bg: colors.surface2, fg: colors.text2 },
    ok: { bg: colors.okSoft, fg: colors.ok },
    aviso: { bg: colors.warnSoft, fg: colors.warn },
    morado: { bg: colors.primarySoft, fg: colors.primaryPale },
  }[tono];
  return (
    <View style={[styles.insignia, { backgroundColor: t.bg }]}>
      <Txt w="700" size={12} color={t.fg}>{texto}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 32, gap: 24, width: '100%', maxWidth: 1200 },
  encabezado: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' },
  kpi: { flexGrow: 1, flexBasis: 200, padding: 18, gap: 4, borderRadius: 16, backgroundColor: colors.surface },
  tabla: { borderRadius: 16, backgroundColor: colors.surface, overflow: 'hidden' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 18, borderTopWidth: 1, borderTopColor: colors.surface2 },
  botonChico: { minHeight: 34, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  entrada: { height: 44, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.bg, color: colors.ink, fontFamily: fonts.regular, fontSize: 15 },
  insignia: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  demo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.proSoft, backgroundColor: '#1F1C0C' },
});

/** Aviso visible cuando el backend aún no tiene el servicio y se muestran datos de ejemplo. */
export function AvisoDemo({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <View accessibilityRole="alert" style={styles.demo}>
      <Txt w="700" size={13} color={colors.pro}>DATOS DE EJEMPLO</Txt>
      <Txt size={13} color={colors.text2} style={{ flex: 1 }}>
        El backend todavía no tiene el servicio de profesionistas. Cuando exista, esta pantalla mostrará los datos reales sin cambios.
      </Txt>
    </View>
  );
}
