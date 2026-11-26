import React from 'react';
import { Tabs } from 'expo-router';
import { Guardia } from '@/components/Guardia';
import { TabBar } from '@/components/TabBar';

export default function TabsLayout() {
  return (
    <Guardia>
      <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
        <Tabs.Screen name="inicio" options={{ title: 'Inicio' }} />
        <Tabs.Screen name="comida" options={{ title: 'Comida' }} />
        <Tabs.Screen name="entrenar" options={{ title: 'Entrenar' }} />
        <Tabs.Screen name="fati" options={{ title: 'Fati' }} />
        <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
      </Tabs>
    </Guardia>
  );
}
