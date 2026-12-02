/** Tipos de las respuestas del backend (FatFit-Backend, gateway en /api). */

export type Sexo = 'mujer' | 'hombre';
export type NivelActividad = 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muyActivo';
export type Objetivo = 'bajar' | 'mantener' | 'ganar';
export type Condicion = 'rodilla' | 'lumbar' | 'hipertension' | 'diabetes' | 'cardiopatia' | 'embarazo';
export type LugarId = 'casa' | 'casaEquipo' | 'gimnasio' | 'parque';
export type TiempoComida = 'desayuno' | 'comida' | 'cena' | 'colacion';
export type PlanId = 'basico' | 'fatiMax' | 'pro';
export type Rol = 'usuario' | 'profesionista' | 'admin';

// ---------- auth ----------

export type Usuario = { id: string; nombre: string; correo: string; rol: Rol; activo: boolean };

export type Sesion = {
  usuario: Usuario;
  tokenAcceso: string;
  tokenRefresco: string;
  consentimiento: { version: string; fecha: string } | null;
};

// ---------- salud ----------

export type Perfil = {
  edad: number | null;
  sexo: Sexo | null;
  alturaCm: number | null;
  pesoInicialKg: number | null;
  nivelActividad: NivelActividad | null;
  objetivo: Objetivo | null;
  lugar: LugarId;
  minutos: number;
  condiciones: Condicion[];
  condicionOtra: string;
  alimentos: string[];
  alimentoOtro: string;
};

export type PerfilRespuesta = Perfil & { completo: boolean };

export type Calculo = {
  imc: number;
  clasificacion: string;
  gastoBasal: number;
  gastoDiario: number;
  meta: number;
  minimoSeguro: number;
  deficit: number;
  macros: { proteina: number; carbos: number; grasa: number };
  ritmo: { min: number; max: number };
  consultaMedica: boolean;
  bajoImpacto: boolean;
};

export type Medicion = { id: string; fecha: string; pesoKg: number };

// ---------- entrenamiento ----------

export type EstadoDia = 'hecho' | 'hoy' | 'pendiente' | 'descanso';
export type Ejercicio = { id: string; nombre: string; dosis: string; icono: string };

export type RutinaHoy = {
  id: string;
  nombre: string;
  minutos: number;
  equipo: string;
  nota: string;
  sesionesSemana: number;
  fecha: string;
  esDiaDeEntreno: boolean;
  diaSemana: number;
  ejercicios: Ejercicio[];
  completados: string[];
  completada: boolean;
  semana: { dia: string; fecha: string; estado: EstadoDia }[];
};

export type Estadisticas = { rachaDias: number; entrenosTotales: number; entrenosSemana: number };

// ---------- nutricion ----------

export type Alimento = { id: string; alimentoId?: string; nombre: string; porcion: string; kcal: number; p: number; c: number; g: number };
export type Totales = { kcal: number; p: number; c: number; g: number };

export type ComidasDia = {
  fecha: string;
  comidas: Record<TiempoComida, Alimento[]>;
  totales: Totales;
  meta: { kcal: number; proteina: number; carbos: number; grasa: number } | null;
  restantes: number | null;
};

export type Analisis = {
  fecha: string;
  estado: 'sin_registros' | 'en_curso' | 'dentro_de_meta' | 'exceso' | 'por_debajo_del_minimo';
  consumido: number;
  meta: number;
  exceso: number;
  mayorAporte: { nombre: string; kcal: number } | null;
  sustituto: { nombre: string; kcal: number; ahorro: number } | null;
  mensaje: string;
};

// ---------- fati ----------

export type Mensaje = { id: string | null; de: 'usuario' | 'fati'; texto: string; basadoEnCalculos: boolean };
export type Cuota = { plan: PlanId; usadas: number; limite: number; restantes: number; renuevaEl: string };
export type Conversacion = { mensajes: Mensaje[]; cuota: Cuota; aviso: string };
export type RespuestaFati = Conversacion & { cuotaAgotada: boolean };

export type Plan = {
  id: PlanId;
  nombre: string;
  precioMensual: number | null;
  moneda: string;
  cuotaFati: number;
  resumen: string;
  beneficios: string[];
  incluyeProfesionista: boolean;
};

export type Suscripcion = { plan: Plan; desde: string | null; cuota: Cuota };
