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

// ---------- administración (solo rol admin) ----------

export type UsuarioAdmin = Usuario & { creadoEn: string };

export type ConfigItem = { clave: string; valor: unknown; descripcion: string; actualizadoEn: string };

export type Metricas = {
  periodo: string;
  consumoIa: { usuariosConUso: number; peticiones: number };
  suscripcionesActivas: { plan: PlanId; suscripciones: number }[];
};

export type EjercicioCatalogo = {
  id: string;
  nombre: string;
  tipo: string;
  grupoMuscular: string;
  nivel: number;
  equipo: string;
  impacto: string;
  alAireLibre: boolean;
  contraindicaciones: Condicion[];
  minutos: number;
  dosis: string;
  icono: string;
  activo: boolean;
};

export type AlimentoCatalogo = {
  id: string;
  nombre: string;
  marca: string | null;
  categoria: string;
  porcion: string;
  kcal: number;
  p: number;
  c: number;
  g: number;
  codigoBarras: string | null;
  origen: string;
  sustitutoId: string | null;
  activo: boolean;
};

export type NuevoAlimento = { nombre: string; categoria: string; porcion: string; kcal: number; p: number; c: number; g: number };

// ---------- profesionistas (contrato en docs/backend-profesionista.md) ----------

export type Especialidad = 'medico' | 'nutriologo' | 'fisioterapeuta' | 'entrenador';
export type EstadoVerificacion = 'pendiente' | 'aprobado' | 'rechazado';

export type DocumentoVerificacion = { id: string; tipo: 'cedula' | 'certificacion'; nombreArchivo: string; subidoEn: string };

export type PerfilProfesionista = {
  especialidad: Especialidad | null;
  cedula: string;
  descripcion: string;
  estado: EstadoVerificacion;
  motivoRechazo: string | null;
  documentos: DocumentoVerificacion[];
};

export type Permisos = { mediciones: boolean; comidas: boolean; rutinas: boolean; fotos: boolean };

export type EstadoSeguimiento = 'al_dia' | 'requiere_atencion' | 'sin_actividad';

/** Fila de la lista «Mis usuarios» (mockup P1). */
export type UsuarioAsignado = {
  asignacionId: string;
  usuarioId: string;
  nombre: string;
  objetivo: Objetivo | null;
  /** Cambio desde la primera medición; null si no hay mediciones o no se autorizaron. */
  cambioPesoKg: number | null;
  /** Porcentaje de sesiones de los últimos 7 días que completó (0 a 100). */
  adherencia7dias: number;
  ultimaActividad: string | null;
  permisos: Permisos;
  estado: EstadoSeguimiento;
  mensajesSinLeer: number;
};

export type Firma = { nombre: string; especialidad: Especialidad; cedula: string };

export type RecomendacionProfesionista = {
  id: string;
  tema: 'alimentacion' | 'ejercicio' | 'habitos';
  texto: string;
  firma: Firma;
  creadoEn: string;
};

/** Detalle de un usuario asignado (mockup P2). Solo trae lo que el usuario autorizó. */
export type DetalleAsignado = {
  usuario: { id: string; nombre: string; edad: number | null; objetivo: Objetivo | null; proDesde: string };
  permisos: Permisos;
  mediciones?: { fecha: string; pesoKg: number }[];
  calculo?: { meta: number; minimoSeguro: number; imc: number; clasificacion: string };
  comidas7dias?: { promedioKcal: number; diasConExceso: number; mayorAporte: string | null };
  rutina?: { nombre: string; sesionesCompletadas: number; sesionesProgramadas: number; ejercicios: string[] };
  recomendaciones: RecomendacionProfesionista[];
};

export type MensajeSeguimiento = { id: string; de: 'usuario' | 'profesionista'; texto: string; leido: boolean; creadoEn: string };
