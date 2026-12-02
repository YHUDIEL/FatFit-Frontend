import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, fonts, radius } from '@/theme';
import { Icon, IconName } from './Icon';

/** A partir de este ancho, las pantallas de acceso se muestran como tarjeta centrada. */
const ANCHO_TARJETA = 768;

type Peso = '400' | '500' | '600' | '700' | '800';
const FAMILIA: Record<Peso, string> = {
  '400': fonts.regular,
  '500': fonts.medium,
  '600': fonts.semibold,
  '700': fonts.bold,
  '800': fonts.extrabold,
};

type TxtProps = TextProps & { w?: Peso; size?: number; color?: string; lh?: number; style?: StyleProp<TextStyle> };

/** Texto base: Inter 15 blanco. */
export function Txt({ w = '400', size = 15, color = colors.ink, lh = 1.4, style, ...rest }: TxtProps) {
  return <Text {...rest} style={[{ fontFamily: FAMILIA[w], fontSize: size, color, lineHeight: Math.round(size * lh) }, style]} />;
}

export function Titulo({ children, size = 32 }: { children: React.ReactNode; size?: number }) {
  return (
    <Txt accessibilityRole="header" w="800" size={size} lh={1.15} style={{ letterSpacing: -size * 0.03 }}>
      {children}
    </Txt>
  );
}

/** Etiqueta pequeña en mayúsculas para encabezar tarjetas («RUTINA DE HOY»). */
export function Etiqueta({ children, color = colors.primaryLight }: { children: React.ReactNode; color?: string }) {
  return (
    <Txt w="600" size={13} color={color} style={{ letterSpacing: 0.4 }}>
      {children}
    </Txt>
  );
}

type BotonProps = {
  label: string;
  onPress?: () => void;
  variante?: 'primario' | 'secundario' | 'contorno';
  alto?: number;
  disabled?: boolean;
  /** Muestra un indicador y evita dobles toques mientras se espera al servidor. */
  cargando?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Boton({ label, onPress, variante = 'primario', alto = 54, disabled: deshabilitado, cargando, style }: BotonProps) {
  const disabled = deshabilitado || cargando;
  const fondo = variante === 'primario' ? colors.primary : variante === 'secundario' ? colors.surface : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!cargando }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        { height: alto, backgroundColor: fondo },
        variante === 'contorno' && { borderWidth: 1, borderColor: colors.borderStrong },
        deshabilitado && { opacity: 0.5 },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {cargando ? <ActivityIndicator color={colors.ink} /> : <Txt w="600" size={17}>{label}</Txt>}
    </Pressable>
  );
}

/** Botón circular solo con ícono; siempre lleva etiqueta accesible. */
export function BotonIcono({ icono, label, onPress, fondo = 'transparent', color = colors.ink, size = 44 }: {
  icono: IconName;
  label: string;
  onPress?: () => void;
  fondo?: string;
  color?: string;
  size?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: fondo, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.7 }]}
    >
      <Icon name={icono} color={color} />
    </Pressable>
  );
}

export function Tarjeta({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.tarjeta, style]}>{children}</View>;
}

export function Chip({ label, activo, onPress }: { label: string; activo?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!activo }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: activo ? colors.primary : colors.surface2 }]}
    >
      <Txt w={activo ? '600' : '500'} size={14}>{label}</Txt>
    </Pressable>
  );
}

export function Badge({ label, bg, fg }: { label: string; bg: string; fg: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Txt w="700" size={12} color={fg}>{label}</Txt>
    </View>
  );
}

export function ProBadge() {
  return <Badge label="PRO" bg={colors.pro} fg={colors.surface} />;
}

export function BarraProgreso({ valor, color = colors.primaryLight, alto = 6 }: { valor: number; color?: string; alto?: number }) {
  const pct = Math.max(0, Math.min(1, valor)) * 100;
  return (
    <View style={{ height: alto, borderRadius: alto / 2, backgroundColor: colors.surface2 }}>
      <View style={{ width: `${pct}%`, height: alto, borderRadius: alto / 2, backgroundColor: color }} />
    </View>
  );
}

/** Contenedor de pantalla: respeta el área segura y hace scroll. */
export function Pantalla({ children, scroll = true, style, tarjeta }: {
  children: React.ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  /** En pantallas anchas (computadora) muestra el contenido en una tarjeta centrada, como un modal. */
  tarjeta?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  if (tarjeta && width >= ANCHO_TARJETA) {
    // flexGrow y los márgenes automáticos solo tienen sentido a pantalla completa.
    const { flexGrow: _, paddingTop: __, ...propio } = StyleSheet.flatten(style) ?? {};
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.fondoTarjeta} keyboardShouldPersistTaps="handled">
        <View style={[styles.contenido, styles.tarjetaCentrada, propio]}>{children}</View>
      </ScrollView>
    );
  }

  const contenido = [styles.contenido, { paddingTop: insets.top + 16 }, style];
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: colors.bg }, contenido]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={contenido} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

/** Fila superior con botón de regresar. */
export function Regresar({ label = 'Regresar' }: { label?: string }) {
  return <BotonIcono icono="atras" label={label} onPress={() => (router.canGoBack() ? router.back() : router.replace('/inicio'))} fondo={colors.surface} />;
}

type CampoProps = TextInputProps & { label: string; error?: string; derecha?: React.ReactNode };

/** Campo de formulario con etiqueta visible, mensaje de error y un adorno opcional a la derecha. */
export function Campo({ label, error, derecha, style, ...rest }: CampoProps) {
  return (
    <View style={{ gap: 6 }}>
      <Txt w="600" size={14} color={colors.text2}>{label}</Txt>
      <View style={[styles.campo, !!error && { borderColor: colors.warn }]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.mute2}
          style={[styles.campoInput, style]}
          {...rest}
        />
        {derecha}
      </View>
      {!!error && <Txt size={13} color={colors.warn}>{error}</Txt>}
    </View>
  );
}

/** Casilla de verificación con texto; el texto puede incluir enlaces. */
export function Casilla({ marcada, onCambio, children, error, etiqueta }: {
  marcada: boolean;
  onCambio: (v: boolean) => void;
  children: React.ReactNode;
  error?: boolean;
  /** Texto para lectores de pantalla cuando el contenido incluye enlaces. */
  etiqueta?: string;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={etiqueta}
      accessibilityState={{ checked: marcada }}
      onPress={() => onCambio(!marcada)}
      style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: 44, paddingVertical: 4 }}
    >
      <View
        style={[
          styles.casilla,
          marcada && { backgroundColor: colors.primary, borderColor: colors.primary },
          error && !marcada && { borderColor: colors.warn },
        ]}
      >
        {marcada && <Icon name="check" size={16} strokeWidth={3} />}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

/** Opción seleccionable de una lista (radio o múltiple). */
export function Opcion({ titulo, detalle, activa, multiple, disabled, onPress }: {
  titulo: string;
  detalle?: string;
  activa: boolean;
  multiple?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityLabel={detalle ? `${titulo}. ${detalle}` : titulo}
      accessibilityState={{ checked: activa, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.opcion, activa && styles.opcionActiva, disabled && { opacity: 0.45 }]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Txt w="600" size={16}>{titulo}</Txt>
        {!!detalle && <Txt size={13} color={colors.mute}>{detalle}</Txt>}
      </View>
      {multiple ? (
        <View style={[styles.casilla, activa && { backgroundColor: colors.primaryLight, borderColor: colors.primaryLight }]}>
          {activa && <Icon name="check" size={16} color={colors.bg} strokeWidth={3} />}
        </View>
      ) : (
        <View style={[styles.radio, activa && styles.radioActivo]} />
      )}
    </Pressable>
  );
}

/** Aviso de error con opción de reintentar (sin conexión, servicio caído, etc.). */
export function AvisoError({ texto, onReintentar }: { texto: string; onReintentar?: () => void }) {
  return (
    <View accessibilityRole="alert" style={styles.avisoError}>
      <Icon name="info" size={20} color={colors.warn} />
      <Txt size={14} lh={1.45} color={colors.text2} style={{ flex: 1 }}>{texto}</Txt>
      {onReintentar && (
        <Pressable accessibilityRole="button" onPress={onReintentar} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Txt w="600" size={14} color={colors.primaryLight}>Reintentar</Txt>
        </Pressable>
      )}
    </View>
  );
}

/** Pantalla completa de espera. */
export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.bg }}>
      <ActivityIndicator size="large" color={colors.primaryLight} />
      <Txt size={14} color={colors.mute}>{texto}</Txt>
    </View>
  );
}

/** Para acciones cuya pantalla todavía no existe. */
export function pendiente(que: string) {
  Alert.alert(que, 'Esta parte todavía no está construida; queda pendiente.');
}

const styles = StyleSheet.create({
  boton: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, paddingHorizontal: 20 },
  tarjeta: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 18, gap: 14 },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, alignSelf: 'flex-start' },
  contenido: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  fondoTarjeta: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  tarjetaCentrada: {
    width: '100%',
    maxWidth: 460,
    padding: 36,
    paddingBottom: 32,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.surface2,
    backgroundColor: colors.sidebar,
  },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
  avisoError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: colors.warnSoft,
  },
  casilla: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#636366', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
  opcionActiva: { backgroundColor: colors.primarySoft, borderColor: colors.primaryLight },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#636366' },
  radioActivo: { borderWidth: 7, borderColor: colors.primaryLight, backgroundColor: colors.ink },
  campoInput: { flex: 1, minWidth: 0, height: 50, color: colors.ink, fontFamily: fonts.regular, fontSize: 16 },
});
