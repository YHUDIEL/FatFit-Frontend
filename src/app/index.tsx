import { Redirect } from 'expo-router';
import { Cargando } from '@/components/ui';
import { useStore } from '@/store';

export default function Entrada() {
  const { listo, usuario, perfilCompleto } = useStore();
  if (!listo) return <Cargando />;
  if (!usuario) return <Redirect href="/bienvenida" />;
  return <Redirect href={perfilCompleto ? '/inicio' : '/cuestionario'} />;
}
