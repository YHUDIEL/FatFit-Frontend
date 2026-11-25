/**
 * Cálculo base de FatFit (req_Dom_01 a req_Dom_08, req_Dom_13).
 * En el cliente solo se usa para mostrar datos de ejemplo; el cálculo oficial
 * vivirá en el motor de reglas del backend.
 */

export type Sexo = 'mujer' | 'hombre';
export type NivelActividad = 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muyActivo';
export type Objetivo = 'bajar' | 'mantener' | 'ganar';
export type Condicion = 'rodilla' | 'lumbar' | 'hipertension' | 'diabetes' | 'cardiopatia' | 'embarazo';

export type PerfilFisico = {
  edad: number;
  sexo: Sexo;
  alturaCm: number;
  pesoKg: number;
  nivelActividad: NivelActividad;
  objetivo: Objetivo;
  condiciones: Condicion[];
};

/** req_Dom_03 */
export const FACTOR_ACTIVIDAD: Record<NivelActividad, number> = {
  sedentario: 1.2,
  ligero: 1.375,
  moderado: 1.55,
  activo: 1.725,
  muyActivo: 1.9,
};

/** req_Dom_05: nunca se recomienda menos que esto. */
export const MINIMO_SEGURO: Record<Sexo, number> = { mujer: 1200, hombre: 1500 };

/** req_Dom_04 */
const DEFICIT = 0.2;
const DEFICIT_MAX_KCAL = 750;
const SUPERAVIT = 0.1;

const redondear10 = (n: number) => Math.round(n / 10) * 10;

/** req_Dom_01 */
export function imc(pesoKg: number, alturaCm: number) {
  const m = alturaCm / 100;
  return Math.round((pesoKg / (m * m)) * 10) / 10;
}

export function clasificarImc(valor: number) {
  if (valor < 18.5) return 'Bajo peso';
  if (valor < 25) return 'Normal';
  if (valor < 30) return 'Sobrepeso';
  if (valor < 35) return 'Obesidad I';
  if (valor < 40) return 'Obesidad II';
  return 'Obesidad III';
}

/** req_Dom_02: Mifflin-St Jeor. */
export function gastoBasal({ pesoKg, alturaCm, edad, sexo }: Pick<PerfilFisico, 'pesoKg' | 'alturaCm' | 'edad' | 'sexo'>) {
  const base = 10 * pesoKg + 6.25 * alturaCm - 5 * edad;
  return sexo === 'hombre' ? base + 5 : base - 161;
}

export function gastoDiario(p: PerfilFisico) {
  return gastoBasal(p) * FACTOR_ACTIVIDAD[p.nivelActividad];
}

/** req_Dom_04, req_Dom_05, req_Dom_07, req_Dom_08 */
export function metaCalorica(p: PerfilFisico) {
  const gasto = gastoDiario(p);
  const valorImc = imc(p.pesoKg, p.alturaCm);
  const sinDeficit = p.condiciones.includes('embarazo') || valorImc < 18.5;
  let meta = gasto;
  if (p.objetivo === 'bajar' && !sinDeficit) meta = gasto - Math.min(gasto * DEFICIT, DEFICIT_MAX_KCAL);
  if (p.objetivo === 'ganar') meta = gasto * (1 + SUPERAVIT);
  return Math.max(redondear10(meta), MINIMO_SEGURO[p.sexo]);
}

/** req_Dom_13: proteína por kg en déficit, 30 % grasa y el resto carbohidratos. */
export function metaMacros(meta: number, p: PerfilFisico) {
  const proteina = Math.round(p.pesoKg * (p.objetivo === 'bajar' ? 1.2 : 1));
  const grasa = Math.round((meta * 0.3) / 9);
  const carbos = Math.round((meta - proteina * 4 - grasa * 9) / 4);
  return { proteina, carbos, grasa };
}

/** req_Dom_06: pérdida segura entre 0.5 % y 1 % del peso por semana. */
export function ritmoSeguro(pesoKg: number) {
  return { min: Math.round(pesoKg * 0.005 * 10) / 10, max: Math.round(pesoKg * 0.01 * 10) / 10 };
}

/** req_Dom_08: condiciones que piden consulta médica desde el primer día. */
export function requiereConsultaMedica(p: PerfilFisico) {
  const valorImc = imc(p.pesoKg, p.alturaCm);
  return (
    p.condiciones.some((c) => c === 'embarazo' || c === 'cardiopatia' || c === 'diabetes') || valorImc < 16 || valorImc >= 40
  );
}

export function resumen(p: PerfilFisico) {
  const meta = metaCalorica(p);
  const gasto = redondear10(gastoDiario(p));
  return {
    imc: imc(p.pesoKg, p.alturaCm),
    clasificacion: clasificarImc(imc(p.pesoKg, p.alturaCm)),
    gastoBasal: redondear10(gastoBasal(p)),
    gastoDiario: gasto,
    meta,
    deficit: Math.max(0, gasto - meta),
    macros: metaMacros(meta, p),
    ritmo: ritmoSeguro(p.pesoKg),
    consultaMedica: requiereConsultaMedica(p),
  };
}
