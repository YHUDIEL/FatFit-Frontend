import { Redirect } from 'expo-router';

export default function Entrada() {
  // Sin sesión todavía: siempre empieza en la bienvenida.
  return <Redirect href="/bienvenida" />;
}
