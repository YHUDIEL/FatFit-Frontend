import { Redirect } from 'expo-router';
import { Cargando } from '@/components/ui';
import { useStore } from '@/store';

/** Punto de entrada: manda a cada quien a su lugar según su sesión y su rol. */
export default function Entrada() {
  const { listo, usuario, perfilCompleto } = useStore();
  if (!listo) return <Cargando />;
  if (!usuario) return <Redirect href="/bienvenida" />;
  if (usuario.rol === 'admin') return <Redirect href="/admin" />;
  if (usuario.rol === 'profesionista') return <Redirect href="/profesionista" />;
  return <Redirect href={perfilCompleto ? '/inicio' : '/cuestionario'} />;
}
