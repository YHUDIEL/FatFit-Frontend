/**
 * Textos y opciones que muestra la interfaz.
 * Los datos del usuario (perfil, cálculos, comidas, rutina, Fati) vienen del backend.
 */
import type { Condicion, Especialidad, LugarId, NivelActividad, Objetivo, Sexo, TiempoComida } from '@/api/tipos';

/** Versión vigente del aviso de privacidad (req_Dom_30). */
export const VERSION_AVISO = '2026-11';

export const LUGARES: { id: LugarId; titulo: string; detalle: string }[] = [
  { id: 'casa', titulo: 'En casa, sin equipo', detalle: 'Solo con tu peso corporal' },
  { id: 'casaEquipo', titulo: 'En casa con equipo básico', detalle: 'Mancuernas, ligas o tapete' },
  { id: 'gimnasio', titulo: 'Gimnasio', detalle: 'Máquinas y pesas libres' },
  { id: 'parque', titulo: 'Parque o al aire libre', detalle: 'Caminar, trotar, bicicleta' },
];

export const MINUTOS = [15, 30, 45, 60];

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

/** Condiciones que piden consulta médica desde el primer día (req_Dom_08). */
export const CONDICIONES_RIESGO: Condicion[] = ['embarazo', 'cardiopatia', 'diabetes'];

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

export const TIEMPOS: { id: TiempoComida; titulo: string }[] = [
  { id: 'desayuno', titulo: 'Desayuno' },
  { id: 'comida', titulo: 'Comida' },
  { id: 'cena', titulo: 'Cena' },
  { id: 'colacion', titulo: 'Colación' },
];

export const SUGERENCIAS_FATI = ['Cambiar ejercicio', 'Ideas de cena', '¿Qué es el déficit?'];

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** «2026-11-24» → «24 nov» */
export const fechaCorta = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MESES[m - 1]}`;
};

/** Fecha de hoy en español, por ejemplo «Martes 24 de noviembre». */
export const fechaHoy = () => {
  const t = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const ESPECIALIDADES: { id: Especialidad; titulo: string; documento: string }[] = [
  { id: 'medico', titulo: 'Médico', documento: 'Cédula profesional' },
  { id: 'nutriologo', titulo: 'Nutriólogo', documento: 'Cédula profesional' },
  { id: 'fisioterapeuta', titulo: 'Fisioterapeuta', documento: 'Cédula profesional' },
  { id: 'entrenador', titulo: 'Entrenador certificado', documento: 'Certificación' },
];

export const nombreEspecialidad = (e: Especialidad | null) => ESPECIALIDADES.find((x) => x.id === e)?.titulo ?? 'Sin especialidad';

export const nombreObjetivo = (o: Objetivo | null) => OBJETIVOS.find((x) => x.id === o)?.titulo ?? 'Sin objetivo';

/** «hace 3 días», «hoy», «ayer». */
export const haceCuanto = (iso: string | null) => {
  if (!iso) return 'Sin registro';
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (dias <= 0) return 'Hoy';
  if (dias === 1) return 'Ayer';
  return `Hace ${dias} días`;
};
