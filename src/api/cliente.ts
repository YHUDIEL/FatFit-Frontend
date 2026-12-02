import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { borrarTokens, guardarTokens, leerTokens, Tokens } from './almacen';

/**
 * URL del gateway del backend.
 * 1. EXPO_PUBLIC_API_URL en el archivo .env, si existe.
 * 2. En el celular con Expo Go: la IP de la computadora que corre Expo, puerto 3000.
 * 3. En web: localhost:3000.
 */
function urlBase() {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env) return env.replace(/\/$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (Platform.OS !== 'web' && host) return `http://${host}:3000/api`;
  return 'http://localhost:3000/api';
}

export const API_URL = urlBase();

export class ErrorApi extends Error {
  constructor(
    mensaje: string,
    readonly estado: number,
  ) {
    super(mensaje);
  }
}

let tokens: Tokens | null = null;
let alExpirar: (() => void) | null = null;

/** Lo llama el store para enterarse cuando la sesión ya no se puede renovar. */
export function cuandoExpire(fn: () => void) {
  alExpirar = fn;
}

export async function cargarTokens() {
  tokens = await leerTokens();
  return tokens;
}

export async function fijarTokens(t: Tokens | null) {
  tokens = t;
  if (t) await guardarTokens(t);
  else await borrarTokens();
}

type Opciones = { metodo?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'; cuerpo?: unknown; publico?: boolean };

async function llamar(ruta: string, { metodo = 'GET', cuerpo, publico }: Opciones): Promise<Response> {
  const cabeceras: Record<string, string> = { Accept: 'application/json' };
  // Con FormData (archivos) el navegador pone el Content-Type con su separador.
  const esArchivo = typeof FormData !== 'undefined' && cuerpo instanceof FormData;
  if (cuerpo !== undefined && !esArchivo) cabeceras['Content-Type'] = 'application/json';
  if (!publico && tokens) cabeceras.Authorization = `Bearer ${tokens.tokenAcceso}`;
  const body = cuerpo === undefined ? undefined : esArchivo ? (cuerpo as FormData) : JSON.stringify(cuerpo);
  try {
    return await fetch(`${API_URL}${ruta}`, { method: metodo, headers: cabeceras, body });
  } catch {
    throw new ErrorApi('No hay conexión con el servidor. Revisa que el backend esté corriendo.', 0);
  }
}

/** Pide un token nuevo con el de refresco. Si dos peticiones fallan a la vez, comparten el mismo intento. */
let renovando: Promise<boolean> | null = null;
function renovar(): Promise<boolean> {
  if (!tokens?.tokenRefresco) return Promise.resolve(false);
  renovando ??= (async () => {
    const r = await llamar('/auth/refrescar', { metodo: 'POST', cuerpo: { tokenRefresco: tokens!.tokenRefresco }, publico: true }).catch(() => null);
    if (!r?.ok) return false;
    const s = (await r.json()) as Tokens;
    await fijarTokens({ tokenAcceso: s.tokenAcceso, tokenRefresco: s.tokenRefresco });
    return true;
  })().finally(() => {
    renovando = null;
  });
  return renovando;
}

/** Saca el mensaje de error que manda NestJS ({ message: string | string[] }). */
async function mensajeDe(r: Response) {
  try {
    const cuerpo = await r.json();
    const m = cuerpo?.message;
    if (Array.isArray(m)) return m[0] as string;
    if (typeof m === 'string') return m;
  } catch {
    // respuesta sin JSON
  }
  if (r.status === 503) return 'El servicio no está disponible por ahora. Intenta en un momento.';
  return 'Algo salió mal. Intenta de nuevo.';
}

export async function peticion<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
  let r = await llamar(ruta, opciones);
  // Token vencido: se renueva una vez y se repite la petición.
  if (r.status === 401 && !opciones.publico) {
    if (await renovar()) r = await llamar(ruta, opciones);
    else {
      await fijarTokens(null);
      alExpirar?.();
      throw new ErrorApi('Tu sesión terminó. Inicia sesión de nuevo.', 401);
    }
  }
  if (!r.ok) throw new ErrorApi(await mensajeDe(r), r.status);
  if (r.status === 204) return undefined as T;
  return (await r.json()) as T;
}

/** Mensaje listo para mostrar en pantalla a partir de cualquier error. */
export const textoError = (e: unknown) => (e instanceof Error ? e.message : 'Algo salió mal. Intenta de nuevo.');
