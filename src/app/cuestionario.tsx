import React from 'react';
import { Guardia } from '@/components/Guardia';
import CuestionarioScreen from '@/screens/CuestionarioScreen';

export default function Cuestionario() {
  return (
    <Guardia perfil={false}>
      <CuestionarioScreen />
    </Guardia>
  );
}
