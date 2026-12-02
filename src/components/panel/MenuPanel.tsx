import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Href, router, usePathname } from 'expo-router';
import { colors } from '@/theme';
import { iniciales, useStore } from '@/store';
import { Icon, IconName } from '../Icon';
import { Simbolo } from '../Logo';
import { Txt } from '../ui';

type Opcion = { ruta: string; titulo: string; icono: IconName; nota?: string };

/** Menú lateral de los paneles web (administrador y profesionista). */
function MenuPanel({ raiz, etiqueta, opciones }: { raiz: string; etiqueta: { texto: string; color: string; fondo: string }; opciones: Opcion[] }) {
  const ruta = usePathname();
  const { usuario, cerrarSesion } = useStore();

  const salir = async () => {
    if (!window.confirm('¿Quieres cerrar sesión?')) return;
    await cerrarSesion();
    router.replace('/login');
  };

  return (
    <View style={styles.menu}>
      <View style={styles.marca}>
        <Simbolo size={34} />
        <Txt w="800" size={22} style={{ letterSpacing: -0.9 }}>
          Fat<Txt w="800" size={22} color={colors.primaryLight} style={{ letterSpacing: -0.9 }}>Fit</Txt>
        </Txt>
        <View style={[styles.etiqueta, { backgroundColor: etiqueta.fondo }]}>
          <Txt w="700" size={11} color={etiqueta.color}>{etiqueta.texto}</Txt>
        </View>
      </View>

      <View accessibilityRole="menu" style={{ gap: 4 }}>
        {opciones.map((o) => {
          const activa = o.ruta === raiz ? ruta === raiz : ruta.startsWith(o.ruta);
          return (
            <Pressable
              key={o.ruta}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: activa }}
              onPress={() => router.navigate(o.ruta as Href)}
              style={({ pressed }) => [styles.opcion, activa && styles.activa, !activa && pressed && { backgroundColor: colors.surface }]}
            >
              <Icon name={o.icono} size={20} color={activa ? colors.primaryLight : colors.mute} />
              <Txt w={activa ? '600' : '500'} color={activa ? colors.ink : colors.text2} style={{ flex: 1 }}>{o.titulo}</Txt>
              {!!o.nota && <Txt size={11} color={colors.mute2}>{o.nota}</Txt>}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.cuenta}>
        <View style={styles.avatar}>
          <Txt w="800" size={14} color={colors.primaryPale}>{iniciales(usuario?.nombre ?? '')}</Txt>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt w="600" size={14} numberOfLines={1}>{usuario?.nombre}</Txt>
          <Txt size={12} color={colors.mute} numberOfLines={1}>{usuario?.correo}</Txt>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar sesión" onPress={salir} style={styles.salir}>
          <Icon name="salir" size={20} color={colors.mute} />
        </Pressable>
      </View>
    </View>
  );
}

/** Panel de administración (mockups A1 y A2). */
export function MenuAdmin() {
  return (
    <MenuPanel
      raiz="/admin"
      etiqueta={{ texto: 'ADMIN', color: colors.pro, fondo: colors.proSoft }}
      opciones={[
        { ruta: '/admin', titulo: 'Resumen', icono: 'grafica' },
        { ruta: '/admin/usuarios', titulo: 'Usuarios', icono: 'usuarios' },
        { ruta: '/admin/planes', titulo: 'Planes', icono: 'tarjeta' },
        { ruta: '/admin/configuracion', titulo: 'Configuración', icono: 'ajustes' },
        { ruta: '/admin/catalogos', titulo: 'Catálogos', icono: 'libro' },
        { ruta: '/admin/verificacion', titulo: 'Verificación', icono: 'escudo', nota: 'Pronto' },
      ]}
    />
  );
}

/** Panel del profesionista (mockups P1 y P2). */
export function MenuProfesionista() {
  return (
    <MenuPanel
      raiz="/profesionista"
      etiqueta={{ texto: 'PROFESIONAL', color: colors.primaryPale, fondo: colors.primarySoft }}
      opciones={[
        { ruta: '/profesionista', titulo: 'Mis usuarios', icono: 'usuarios' },
        { ruta: '/profesionista/perfil', titulo: 'Mi perfil profesional', icono: 'perfil' },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  menu: { width: 248, paddingVertical: 24, paddingHorizontal: 16, gap: 28, backgroundColor: colors.sidebar, borderRightWidth: 1, borderRightColor: colors.surface },
  marca: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8 },
  etiqueta: { marginLeft: 'auto', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 44, paddingHorizontal: 12, borderRadius: 10 },
  activa: { backgroundColor: colors.primarySoft },
  cuenta: { marginTop: 'auto', flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: colors.surface },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  salir: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
