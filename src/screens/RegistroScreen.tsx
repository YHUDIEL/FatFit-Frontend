import React from 'react';
import { useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AccesoEscritorio, ANCHO_PANEL_DOBLE } from '@/components/acceso/AccesoEscritorio';
import { FormularioRegistro } from '@/components/acceso/FormularioRegistro';
import { Pantalla } from '@/components/ui';

/** req_fun_01 y req_fun_02: crear cuenta con consentimiento explícito de datos de salud. */
export default function RegistroScreen() {
  const { width } = useWindowDimensions();
  // En computadora: el mismo panel doble del login, con los lados intercambiados.
  if (width >= ANCHO_PANEL_DOBLE) return <AccesoEscritorio inicial="registro" />;
  return (
    <Pantalla tarjeta>
      <FormularioRegistro alIniciarSesion={() => router.replace('/login')} />
    </Pantalla>
  );
}
