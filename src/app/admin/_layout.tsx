import React from 'react';
import { View } from 'react-native';
import { Slot } from 'expo-router';
import { colors } from '@/theme';
import { GuardiaAdmin } from '@/components/Guardia';
import { MenuAdmin } from '@/components/panel/MenuPanel';

/** Panel de administración: solo rol admin y desde una computadora. */
export default function AdminLayout() {
  return (
    <GuardiaAdmin>
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
        <MenuAdmin />
        <View style={{ flex: 1 }}>
          <Slot />
        </View>
      </View>
    </GuardiaAdmin>
  );
}
