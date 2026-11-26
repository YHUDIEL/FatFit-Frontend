/**
 * Datos de ejemplo tomados de los mockups.
 * Este archivo es el único punto que hay que sustituir cuando exista el backend (Supabase).
 */
import type { IconName } from '@/components/Icon';
import type { Condicion, NivelActividad, Objetivo, Sexo } from '@/logic/calculos';

export type { Condicion, NivelActividad, Objetivo, Sexo };
export type PlanId = 'basico' | 'fatiMax' | 'pro';
export type LugarId = 'casa' | 'casaEquipo' | 'gimnasio' | 'parque';
export type TiempoComida = 'desayuno' | 'comida' | 'cena' | 'colacion';

/** Versión vigente del aviso de privacidad (req_Dom_30). */
export const VERSION_AVISO = '2026-11';

/** Lo que captura el perfil inicial (req_fun_08 a req_fun_11). Los null aún no se contestan. */
export type Perfil = {
  nombre: string;
  edad: number | null;
  sexo: Sexo | null;
  alturaCm: number | null;
  /** Peso con el que se registró; los siguientes pesos van en el historial. */
  pesoInicialKg: number | null;
  nivelActividad: NivelActividad | null;
  lugar: LugarId;
  minutos: number;
  condiciones: Condicion[];
  condicionOtra: string;
  objetivo: Objetivo | null;
  alimentos: string[];
  alimentoOtro: string;
};

export const PERFIL_VACIO: Perfil = {
  nombre: '',
  edad: null,
  sexo: null,
  alturaCm: null,
  pesoInicialKg: null,
  nivelActividad: null,
  lugar: 'casa',
  minutos: 30,
  condiciones: [],
  condicionOtra: '',
  objetivo: null,
  alimentos: [],
  alimentoOtro: '',
};

/** Usuaria de ejemplo con la que entra el login mientras no haya backend. */
export const PERFIL_DEMO: Perfil = {
  nombre: 'Ana Rodríguez',
  edad: 34,
  sexo: 'mujer',
  alturaCm: 165,
  pesoInicialKg: 82,
  nivelActividad: 'ligero',
  lugar: 'casa',
  minutos: 30,
  condiciones: ['rodilla'],
  condicionOtra: '',
  objetivo: 'bajar',
  alimentos: ['Tortillas', 'Refresco', 'Pollo', 'Frijoles'],
  alimentoOtro: '',
};

export const ESTADISTICAS_DEMO = { rachaDias: 12, entrenosTotales: 14 };

export const SEXOS: { id: Sexo; titulo: string }[] = [
  { id: 'mujer', titulo: 'Mujer' },
  { id: 'hombre', titulo: 'Hombre' },
];

export const NIVELES: { id: NivelActividad; titulo: string; detalle: string }[] = [
  { id: 'sedentario', titulo: 'Sedentario', detalle: 'Casi todo el día sentado, sin ejercicio' },
  { id: 'ligero', titulo: 'Ligero', detalle: 'Caminas un poco o haces ejercicio 1 a 3 días' },
  { id: 'moderado', titulo: 'Moderado', detalle: 'Ejercicio 3 a 5 días por semana' },
  { id: 'activo', titulo: 'Activo', detalle: 'Ejercicio intenso 6 o 7 días' },
  { id: 'muyActivo', titulo: 'Muy activo', detalle: 'Trabajo físico o entrenas dos veces al día' },
];

export const CONDICIONES: { id: Condicion; titulo: string; soloMujer?: boolean }[] = [
  { id: 'rodilla', titulo: 'Lesión o dolor de rodilla' },
  { id: 'lumbar', titulo: 'Dolor de espalda baja' },
  { id: 'hipertension', titulo: 'Presión alta' },
  { id: 'diabetes', titulo: 'Diabetes' },
  { id: 'cardiopatia', titulo: 'Problema del corazón' },
  { id: 'embarazo', titulo: 'Embarazo', soloMujer: true },
];

export const OBJETIVOS: { id: Objetivo; titulo: string; detalle: string }[] = [
  { id: 'bajar', titulo: 'Bajar de peso', detalle: 'Con un déficit calórico seguro' },
  { id: 'mantener', titulo: 'Mantener mi peso', detalle: 'Comer y moverme mejor sin cambiar mi peso' },
  { id: 'ganar', titulo: 'Ganar masa muscular', detalle: 'Con un pequeño superávit y fuerza' },
];

export const ALIMENTOS_COMUNES = [
  'Tortillas',
  'Pan dulce',
  'Refresco',
  'Arroz',
  'Frijoles',
  'Pollo',
  'Huevo',
  'Carne roja',
  'Lácteos',
  'Frutas',
  'Verduras',
  'Antojitos',
  'Comida rápida',
  'Café con azúcar',
];

export const LUGARES: { id: LugarId; titulo: string; detalle: string }[] = [
  { id: 'casa', titulo: 'En casa, sin equipo', detalle: 'Solo con tu peso corporal' },
  { id: 'casaEquipo', titulo: 'En casa con equipo básico', detalle: 'Mancuernas, ligas o tapete' },
  { id: 'gimnasio', titulo: 'Gimnasio', detalle: 'Máquinas y pesas libres' },
  { id: 'parque', titulo: 'Parque o al aire libre', detalle: 'Caminar, trotar, bicicleta' },
];

export const MINUTOS = [15, 30, 45, 60];

/** Registros semanales de peso (kg), del más antiguo al más reciente. */
export const PESOS_INICIALES: { fecha: string; kg: number }[] = [
  { fecha: '29 sep', kg: 82.0 },
  { fecha: '6 oct', kg: 81.6 },
  { fecha: '13 oct', kg: 81.3 },
  { fecha: '20 oct', kg: 80.9 },
  { fecha: '27 oct', kg: 80.6 },
  { fecha: '3 nov', kg: 80.2 },
  { fecha: '10 nov', kg: 79.9 },
  { fecha: '24 nov', kg: 79.6 },
];

export type Alimento = { id: string; nombre: string; porcion: string; kcal: number; p: number; c: number; g: number };

export const TIEMPOS: { id: TiempoComida; titulo: string }[] = [
  { id: 'desayuno', titulo: 'Desayuno' },
  { id: 'comida', titulo: 'Comida' },
  { id: 'cena', titulo: 'Cena' },
  { id: 'colacion', titulo: 'Colación' },
];

export const COMIDAS_HOY: Record<TiempoComida, Alimento[]> = {
  desayuno: [
    { id: 'd1', nombre: 'Huevo revuelto', porcion: '2 piezas', kcal: 180, p: 12, c: 2, g: 14 },
    { id: 'd2', nombre: 'Tortilla de maíz', porcion: '2 piezas', kcal: 128, p: 3, c: 26, g: 1.5 },
    { id: 'd3', nombre: 'Café con leche', porcion: '1 taza', kcal: 112, p: 6, c: 10, g: 5 },
  ],
  comida: [
    { id: 'c1', nombre: 'Pechuga a la plancha', porcion: '150 g', kcal: 248, p: 46, c: 0, g: 6 },
    { id: 'c2', nombre: 'Arroz rojo', porcion: '1 taza', kcal: 210, p: 4, c: 42, g: 3 },
    { id: 'c3', nombre: 'Frijoles de la olla', porcion: '½ taza', kcal: 120, p: 8, c: 20, g: 0.5 },
    { id: 'c4', nombre: 'Agua de jamaica', porcion: '1 vaso', kcal: 62, p: 0, c: 16, g: 0 },
  ],
  cena: [],
  colacion: [{ id: 'k1', nombre: 'Manzana y cacahuates', porcion: '1 pieza · 30 g', kcal: 180, p: 6, c: 20, g: 9.5 }],
};

export const ANALISIS_AYER = {
  consumido: 1950,
  mayorAporte: { nombre: 'Refresco de cola 600 ml', kcal: 252 },
  sustituto: { nombre: 'Agua mineral con limón', kcal: 0 },
};

export type Ejercicio = { id: string; nombre: string; dosis: string; icono: IconName };

export const RUTINA_HOY = {
  nombre: 'Fuerza en casa · bajo impacto',
  minutos: 30,
  equipo: 'sin equipo',
  nota: 'Rutina sin saltos para cuidar tus rodillas, según tu perfil.',
  diaSemana: 2,
  sesionesSemana: 3,
  ejercicios: [
    { id: 'e1', nombre: 'Calentamiento: marcha en el lugar', dosis: '5 min', icono: 'caminar' },
    { id: 'e2', nombre: 'Sentadilla a silla', dosis: '3 series × 10', icono: 'entrenar' },
    { id: 'e3', nombre: 'Flexiones en pared', dosis: '3 series × 8', icono: 'entrenar' },
    { id: 'e4', nombre: 'Puente de glúteo', dosis: '3 series × 12', icono: 'entrenar' },
    { id: 'e5', nombre: 'Plancha con rodillas apoyadas', dosis: '3 series × 20 s', icono: 'entrenar' },
    { id: 'e6', nombre: 'Estiramientos', dosis: '5 min', icono: 'estirar' },
  ] as Ejercicio[],
};

export type EstadoDia = 'hecho' | 'hoy' | 'pendiente' | 'descanso';

export const SEMANA: { dia: string; estado: EstadoDia }[] = [
  { dia: 'Lun', estado: 'hecho' },
  { dia: 'Mar', estado: 'hoy' },
  { dia: 'Mié', estado: 'descanso' },
  { dia: 'Jue', estado: 'pendiente' },
  { dia: 'Vie', estado: 'descanso' },
  { dia: 'Sáb', estado: 'pendiente' },
  { dia: 'Dom', estado: 'descanso' },
];

export type Mensaje = { id: string; de: 'usuario' | 'fati'; texto: string; basadoEnCalculos?: boolean };

export const CUOTA_FATI_USADAS = 12;

export const SUGERENCIAS_FATI = ['Cambiar ejercicio', 'Ideas de cena', '¿Qué es el déficit?'];

export const PLANES: {
  id: PlanId;
  nombre: string;
  /** null = gratis; los precios aún no están definidos */
  precio: string | null;
  cuotaFati: number;
  resumen: string;
  beneficios: string[];
}[] = [
  {
    id: 'basico',
    nombre: 'Básico',
    precio: null,
    cuotaFati: 30,
    resumen: 'Registro, cálculos, rutinas y análisis de comida. 30 preguntas a Fati al mes.',
    beneficios: [],
  },
  {
    id: 'fatiMax',
    nombre: 'Fati Max',
    precio: '$[PRECIO]',
    cuotaFati: 500,
    resumen: 'Todo lo de Básico con 500 preguntas a Fati al mes.',
    beneficios: [],
  },
  {
    id: 'pro',
    nombre: 'Pro',
    precio: '$[PRECIO]',
    cuotaFati: 500,
    resumen: 'Todo lo de Fati Max más seguimiento profesional.',
    beneficios: [
      'Todo lo de Fati Max',
      'Un profesionista de la salud verificado revisa tus avances',
      'Recomendaciones firmadas y ajuste de tu plan',
      'Mensajes directos con tu profesionista',
      'Tú decides qué datos compartir',
    ],
  },
];

/** Fecha de hoy en español, por ejemplo «Martes 24 de noviembre». */
export const fechaHoy = () => {
  const t = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};
