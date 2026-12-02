import { peticion } from './cliente';
import type {
  Analisis,
  Calculo,
  ComidasDia,
  Conversacion,
  Cuota,
  Estadisticas,
  Medicion,
  Perfil,
  PerfilRespuesta,
  Plan,
  PlanId,
  RespuestaFati,
  RutinaHoy,
  Sesion,
  Suscripcion,
  Usuario,
} from './tipos';

/** Microservicio de autenticación (/api/auth). */
export const auth = {
  registro: (datos: { nombre: string; correo: string; contrasena: string }) =>
    peticion<Sesion>('/auth/registro', { metodo: 'POST', publico: true, cuerpo: { ...datos, aceptaTerminos: true, aceptaDatosSalud: true } }),
  login: (correo: string, contrasena: string) => peticion<Sesion>('/auth/login', { metodo: 'POST', publico: true, cuerpo: { correo, contrasena } }),
  logout: () => peticion<void>('/auth/logout', { metodo: 'POST' }),
  recuperar: (correo: string) => peticion<{ mensaje: string }>('/auth/recuperar', { metodo: 'POST', publico: true, cuerpo: { correo } }),
  yo: () => peticion<Usuario & { consentimiento: Sesion['consentimiento'] }>('/auth/yo'),
};

/** Microservicio de salud (/api/salud): perfil, cálculo base y peso. */
export const salud = {
  perfil: () => peticion<PerfilRespuesta>('/salud/perfil'),
  guardarPerfil: (cambios: Partial<Perfil>) => peticion<PerfilRespuesta>('/salud/perfil', { metodo: 'PATCH', cuerpo: cambios }),
  calculo: () => peticion<Calculo>('/salud/calculo'),
  mediciones: () => peticion<Medicion[]>('/salud/mediciones'),
  registrarPeso: (pesoKg: number) =>
    peticion<{ mediciones: Medicion[]; calculo: Calculo | null }>('/salud/mediciones', { metodo: 'POST', cuerpo: { pesoKg } }),
};

/** Microservicio de entrenamiento (/api/entrenamiento). */
export const entrenamiento = {
  hoy: () => peticion<RutinaHoy>('/entrenamiento/rutina/hoy'),
  alternar: (ejercicioId: string) => peticion<RutinaHoy>(`/entrenamiento/rutina/hoy/ejercicios/${ejercicioId}/alternar`, { metodo: 'POST' }),
  estadisticas: () => peticion<Estadisticas>('/entrenamiento/estadisticas'),
};

/** Microservicio de nutrición (/api/nutricion). */
export const nutricion = {
  hoy: () => peticion<ComidasDia>('/nutricion/comidas'),
  quitar: (id: string) => peticion<ComidasDia>(`/nutricion/comidas/${id}`, { metodo: 'DELETE' }),
  analisisAyer: () => peticion<Analisis>('/nutricion/analisis'),
};

/** Microservicio de Fati y planes (/api/fati). */
export const fati = {
  conversacion: () => peticion<Conversacion>('/fati/mensajes'),
  enviar: (texto: string) => peticion<RespuestaFati>('/fati/mensajes', { metodo: 'POST', cuerpo: { texto } }),
  cuota: () => peticion<Cuota>('/fati/cuota'),
  planes: () => peticion<Plan[]>('/fati/planes', { publico: true }),
  suscripcion: () => peticion<Suscripcion>('/fati/suscripcion'),
  cambiarPlan: (planId: PlanId) => peticion<{ cuota: Cuota }>('/fati/suscripcion', { metodo: 'POST', cuerpo: { planId } }),
};
