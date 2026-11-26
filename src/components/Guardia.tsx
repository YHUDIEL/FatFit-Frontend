import React from 'react';
import { Redirect } from 'expo-router';
import { useStore } from '@/store';

/**
 * Protege rutas: sin sesión manda a la bienvenida y, si se pide, sin perfil completo
 * manda al cuestionario. Es solo de interfaz: la protección real va en el backend (RLS).
 */
export function Guardia({ children, perfil = true }: { children: React.ReactNode; perfil?: boolean }) {
  const { sesion, perfilCompleto } = useStore();
  if (!sesion) return <Redirect href="/bienvenida" />;
  if (perfil && !perfilCompleto) return <Redirect href="/cuestionario" />;
  return <>{children}</>;
}
