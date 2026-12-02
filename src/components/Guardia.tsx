import React from 'react';
import { Redirect } from 'expo-router';
import { useStore } from '@/store';
import { Cargando } from './ui';

/**
 * Protege rutas: sin sesión manda a la bienvenida y, si se pide, sin perfil completo
 * manda al cuestionario. Es solo de interfaz: quien valida el token es el backend.
 */
export function Guardia({ children, perfil = true }: { children: React.ReactNode; perfil?: boolean }) {
  const { listo, usuario, perfilCompleto } = useStore();
  if (!listo) return <Cargando />;
  if (!usuario) return <Redirect href="/bienvenida" />;
  if (perfil && !perfilCompleto) return <Redirect href="/cuestionario" />;
  return <>{children}</>;
}
