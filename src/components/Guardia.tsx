import React from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { colors } from '@/theme';
import { useStore } from '@/store';
import { Simbolo } from './Logo';
import { Boton, Cargando, Titulo, Txt } from './ui';

/**
 * Protege las rutas del usuario: sin sesión manda a la bienvenida y, si se pide,
 * sin perfil completo manda al cuestionario. Es solo de interfaz: quien valida el token es el backend.
 */
export function Guardia({ children, perfil = true }: { children: React.ReactNode; perfil?: boolean }) {
  const { listo, usuario, perfilCompleto } = useStore();
  if (!listo) return <Cargando />;
  if (!usuario) return <Redirect href="/bienvenida" />;
  if (usuario.rol === 'admin') return <Redirect href="/admin" />;
  if (perfil && !perfilCompleto) return <Redirect href="/cuestionario" />;
  return <>{children}</>;
}

/** Ancho mínimo para mostrar el panel de administración. */
const ANCHO_MINIMO = 1024;

/**
 * Los paneles web (administrador y profesionista) solo se abren con su rol y desde una computadora
 * (navegador con pantalla ancha). En el celular o en ventanas angostas muestran un aviso.
 */
function GuardiaPanel({ rol, nombre, children }: { rol: 'admin' | 'profesionista'; nombre: string; children: React.ReactNode }) {
  const { listo, usuario, cerrarSesion } = useStore();
  const { width } = useWindowDimensions();
  if (!listo) return <Cargando />;
  if (!usuario) return <Redirect href="/login" />;
  if (usuario.rol !== rol) return <Redirect href="/" />;

  if (Platform.OS !== 'web' || width < ANCHO_MINIMO) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, backgroundColor: colors.bg }}>
        <Simbolo size={56} />
        <Titulo size={24}>Abre el panel desde una computadora</Titulo>
        <Txt lh={1.5} color={colors.mute} style={{ textAlign: 'center', maxWidth: 420 }}>
          El {nombre} solo está disponible en el navegador de una computadora, con la ventana a pantalla completa.
        </Txt>
        <Boton
          label="Cerrar sesión"
          variante="contorno"
          onPress={async () => {
            await cerrarSesion();
            router.replace('/login');
          }}
          style={{ minWidth: 220 }}
        />
      </View>
    );
  }
  return <>{children}</>;
}

export function GuardiaAdmin({ children }: { children: React.ReactNode }) {
  return (
    <GuardiaPanel rol="admin" nombre="panel de administración">
      {children}
    </GuardiaPanel>
  );
}

export function GuardiaProfesionista({ children }: { children: React.ReactNode }) {
  return (
    <GuardiaPanel rol="profesionista" nombre="panel del profesionista">
      {children}
    </GuardiaPanel>
  );
}
