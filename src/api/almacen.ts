import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Guarda los tokens de sesión: en el celular con SecureStore (cifrado por el sistema)
 * y en web con localStorage, porque SecureStore no existe en el navegador.
 */
const CLAVE = 'fatfit.tokens';

export type Tokens = { tokenAcceso: string; tokenRefresco: string };

export async function leerTokens(): Promise<Tokens | null> {
  try {
    const crudo = Platform.OS === 'web' ? globalThis.localStorage?.getItem(CLAVE) : await SecureStore.getItemAsync(CLAVE);
    return crudo ? (JSON.parse(crudo) as Tokens) : null;
  } catch {
    return null;
  }
}

export async function guardarTokens(t: Tokens) {
  const crudo = JSON.stringify(t);
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(CLAVE, crudo);
    else await SecureStore.setItemAsync(CLAVE, crudo);
  } catch {
    // Si no se puede guardar, la sesión dura solo mientras la app esté abierta.
  }
}

export async function borrarTokens() {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.removeItem(CLAVE);
    else await SecureStore.deleteItemAsync(CLAVE);
  } catch {
    // nada que hacer
  }
}
