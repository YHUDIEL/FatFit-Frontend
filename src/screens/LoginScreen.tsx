import React from 'react';
import { useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { AccesoEscritorio, ANCHO_PANEL_DOBLE } from '@/components/acceso/AccesoEscritorio';
import { FormularioLogin } from '@/components/acceso/FormularioLogin';
import { Pantalla } from '@/components/ui';

export default function LoginScreen() {
  const { width } = useWindowDimensions();
  // En computadora: panel doble con el formulario y la bienvenida.
  if (width >= ANCHO_PANEL_DOBLE) return <AccesoEscritorio inicial="login" />;
  return (
    <Pantalla tarjeta style={{ flexGrow: 1 }}>
      <FormularioLogin alCrearCuenta={() => router.replace('/registro')} />
    </Pantalla>
  );
}
