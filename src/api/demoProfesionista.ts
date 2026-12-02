/**
 * Datos de ejemplo del módulo de profesionistas.
 * Solo se usan mientras el backend no tenga /api/profesionistas (responde 404).
 * Cuando exista, este archivo deja de usarse sin cambiar las pantallas.
 */
import type {
  DetalleAsignado,
  Firma,
  MensajeSeguimiento,
  PerfilProfesionista,
  Permisos,
  RecomendacionProfesionista,
  UsuarioAsignado,
} from './tipos';

const hace = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();
const fecha = (dias: number) => hace(dias).slice(0, 10);

const TODO: Permisos = { mediciones: true, comidas: true, rutinas: true, fotos: false };

export const perfilDemo: PerfilProfesionista = {
  especialidad: 'nutriologo',
  cedula: '12345678',
  descripcion: 'Nutrióloga con enfoque en hábitos sostenibles y alimentación mexicana.',
  estado: 'aprobado',
  motivoRechazo: null,
  documentos: [{ id: 'doc-1', tipo: 'cedula', nombreArchivo: 'cedula_profesional.pdf', subidoEn: hace(20) }],
};

export const usuariosDemo: UsuarioAsignado[] = [
  { asignacionId: 'a1', usuarioId: 'u1', nombre: 'Ana Rodríguez', objetivo: 'bajar', cambioPesoKg: -2.4, adherencia7dias: 86, ultimaActividad: hace(0), permisos: TODO, estado: 'al_dia', mensajesSinLeer: 1 },
  { asignacionId: 'a2', usuarioId: 'u2', nombre: 'Carlos Pérez', objetivo: 'bajar', cambioPesoKg: -0.6, adherencia7dias: 40, ultimaActividad: hace(4), permisos: TODO, estado: 'requiere_atencion', mensajesSinLeer: 2 },
  { asignacionId: 'a3', usuarioId: 'u3', nombre: 'Jorge Ramírez', objetivo: 'bajar', cambioPesoKg: -4.1, adherencia7dias: 78, ultimaActividad: hace(0), permisos: { ...TODO, fotos: true }, estado: 'al_dia', mensajesSinLeer: 0 },
  { asignacionId: 'a4', usuarioId: 'u4', nombre: 'Lucía Gómez', objetivo: 'mantener', cambioPesoKg: 0.2, adherencia7dias: 92, ultimaActividad: hace(1), permisos: { ...TODO, comidas: false }, estado: 'al_dia', mensajesSinLeer: 0 },
  { asignacionId: 'a5', usuarioId: 'u5', nombre: 'Roberto Díaz', objetivo: 'bajar', cambioPesoKg: null, adherencia7dias: 15, ultimaActividad: hace(9), permisos: { mediciones: false, comidas: true, rutinas: true, fotos: false }, estado: 'sin_actividad', mensajesSinLeer: 0 },
];

const firmaDemo: Firma = { nombre: 'Laura Méndez', especialidad: 'nutriologo', cedula: '12345678' };

const recomendaciones: Record<string, RecomendacionProfesionista[]> = {
  u1: [
    {
      id: 'r1',
      tema: 'alimentacion',
      texto: 'Cambia el refresco de la comida por agua natural o mineral con limón. Los días de entrenamiento agrega una colación con proteína.',
      firma: firmaDemo,
      creadoEn: hace(6),
    },
  ],
};

const mensajes: Record<string, MensajeSeguimiento[]> = {
  u1: [
    { id: 'm1', de: 'usuario', texto: 'Los fines de semana me cuesta mucho seguir el plan. ¿Algún consejo?', leido: false, creadoEn: hace(1) },
  ],
  u2: [
    { id: 'm2', de: 'usuario', texto: 'Esta semana no pude entrenar por el trabajo.', leido: false, creadoEn: hace(4) },
    { id: 'm3', de: 'usuario', texto: '¿Puedo hacer la rutina en 15 minutos?', leido: false, creadoEn: hace(3) },
  ],
};

const metas: Record<string, number> = { u1: 1650, u2: 1900, u3: 2100, u4: 1750, u5: 2000 };

const pesos = (inicio: number, paso: number, n = 8) => Array.from({ length: n }, (_, i) => ({ fecha: fecha((n - 1 - i) * 7), pesoKg: Math.round((inicio + paso * i) * 10) / 10 }));

export function detalleDemo(usuarioId: string): DetalleAsignado {
  const u = usuariosDemo.find((x) => x.usuarioId === usuarioId) ?? usuariosDemo[0];
  const p = u.permisos;
  const meta = metas[u.usuarioId] ?? 1800;
  return {
    usuario: { id: u.usuarioId, nombre: u.nombre, edad: 34, objetivo: u.objetivo, proDesde: hace(26) },
    permisos: p,
    ...(p.mediciones ? { mediciones: pesos(82, (u.cambioPesoKg ?? 0) / 7), calculo: { meta, minimoSeguro: 1200, imc: 29.2, clasificacion: 'Sobrepeso' } } : {}),
    ...(p.comidas ? { comidas7dias: { promedioKcal: meta + 60, diasConExceso: u.estado === 'requiere_atencion' ? 4 : 2, mayorAporte: 'Refresco de cola 600 ml' } } : {}),
    ...(p.rutinas
      ? {
          rutina: {
            nombre: 'Fuerza en casa · bajo impacto',
            sesionesCompletadas: Math.round((u.adherencia7dias / 100) * 3),
            sesionesProgramadas: 3,
            ejercicios: ['Marcha en el lugar', 'Flexiones en pared', 'Puente de glúteo', 'Estiramientos'],
          },
        }
      : {}),
    recomendaciones: recomendaciones[u.usuarioId] ?? [],
  };
}

export function mensajesDemo(usuarioId: string) {
  return mensajes[usuarioId] ?? [];
}

export function enviarMensajeDemo(usuarioId: string, texto: string): MensajeSeguimiento {
  const m: MensajeSeguimiento = { id: `m${Date.now()}`, de: 'profesionista', texto, leido: true, creadoEn: new Date().toISOString() };
  mensajes[usuarioId] = [...(mensajes[usuarioId] ?? []), m];
  return m;
}

export function recomendarDemo(usuarioId: string, tema: RecomendacionProfesionista['tema'], texto: string, firma: Firma): RecomendacionProfesionista {
  const r: RecomendacionProfesionista = { id: `r${Date.now()}`, tema, texto, firma, creadoEn: new Date().toISOString() };
  recomendaciones[usuarioId] = [r, ...(recomendaciones[usuarioId] ?? [])];
  return r;
}

export function ajustarMetaDemo(usuarioId: string, meta: number) {
  metas[usuarioId] = meta;
}
