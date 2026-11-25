import React from 'react';
import { colors } from '@/theme';
import { Pantalla, Tarjeta, Titulo, Txt } from '@/components/ui';

/** Pantallas que ya tienen ruta pero aún no están construidas. */
export function Pendiente({ titulo, detalle }: { titulo: string; detalle: string }) {
  return (
    <Pantalla>
      <Titulo>{titulo}</Titulo>
      <Tarjeta>
        <Txt color={colors.mute}>Pantalla pendiente de construir.</Txt>
        <Txt>{detalle}</Txt>
      </Tarjeta>
    </Pantalla>
  );
}
