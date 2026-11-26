import { Redirect } from 'expo-router';
import { useStore } from '@/store';

export default function Entrada() {
  const { sesion, perfilCompleto } = useStore();
  if (!sesion) return <Redirect href="/bienvenida" />;
  return <Redirect href={perfilCompleto ? '/inicio' : '/cuestionario'} />;
}
