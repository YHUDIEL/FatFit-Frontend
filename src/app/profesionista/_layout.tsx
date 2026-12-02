import React from 'react';
import { View } from 'react-native';
import { Slot } from 'expo-router';
import { colors } from '@/theme';
import { GuardiaProfesionista } from '@/components/Guardia';
import { MenuProfesionista } from '@/components/panel/MenuPanel';

/** Panel del profesionista: solo rol profesionista y desde una computadora. */
export default function ProfesionistaLayout() {
  return (
    <GuardiaProfesionista>
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
        <MenuProfesionista />
        <View style={{ flex: 1 }}>
          <Slot />
        </View>
      </View>
    </GuardiaProfesionista>
  );
}
