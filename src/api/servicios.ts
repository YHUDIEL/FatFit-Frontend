import { peticion } from './cliente';
import type {
  AlimentoCatalogo,
  ConfigItem,
  EjercicioCatalogo,
  Metricas,
  NuevoAlimento,
  Rol,
  UsuarioAdmin,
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
  /** Los profesionistas se registran con rol «profesionista» y quedan pendientes de verificación. */
  registro: (datos: { nombre: string; correo: string; contrasena: string; rol?: 'usuario' | 'profesionista' }) =>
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

const consulta = (params: Record<string, string | undefined>) => {
  const q = Object.entries(params)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v!)}`)
    .join('&');
  return q ? `?${q}` : '';
};

/** Panel de administración. El backend solo responde si el token es de un admin. */
export const admin = {
  usuarios: (buscar?: string, rol?: Rol) => peticion<UsuarioAdmin[]>(`/auth/usuarios${consulta({ buscar, rol })}`),
  actualizarUsuario: (id: string, cambios: { activo?: boolean; rol?: Rol }) =>
    peticion<UsuarioAdmin>(`/auth/usuarios/${id}`, { metodo: 'PATCH', cuerpo: cambios }),

  metricas: () => peticion<Metricas>('/fati/metricas'),
  configuracion: () => peticion<ConfigItem[]>('/fati/configuracion'),
  guardarConfiguracion: (clave: string, valor: unknown) =>
    peticion<ConfigItem>(`/fati/configuracion/${encodeURIComponent(clave)}`, { metodo: 'PUT', cuerpo: { valor } }),
  actualizarPlan: (id: PlanId, cambios: { cuotaFati?: number; precioMensual?: number | null; resumen?: string; beneficios?: string[] }) =>
    peticion<Plan>(`/fati/planes/${id}`, { metodo: 'PATCH', cuerpo: cambios }),

  ejercicios: () => peticion<EjercicioCatalogo[]>('/entrenamiento/ejercicios'),
  actualizarEjercicio: (id: string, cambios: { activo?: boolean }) =>
    peticion<EjercicioCatalogo>(`/entrenamiento/ejercicios/${id}`, { metodo: 'PATCH', cuerpo: cambios }),

  alimentos: (buscar?: string) => peticion<AlimentoCatalogo[]>(`/nutricion/alimentos${consulta({ buscar, limite: '100' })}`),
  actualizarAlimento: (id: string, cambios: { activo?: boolean }) =>
    peticion<AlimentoCatalogo>(`/nutricion/alimentos/${id}`, { metodo: 'PATCH', cuerpo: cambios }),
  crearAlimento: (datos: NuevoAlimento) => peticion<AlimentoCatalogo>('/nutricion/alimentos', { metodo: 'POST', cuerpo: datos }),
};
