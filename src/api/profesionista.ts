import { ErrorApi, peticion } from './cliente';
import {
  ajustarMetaDemo,
  detalleDemo,
  enviarMensajeDemo,
  mensajesDemo,
  perfilDemo,
  recomendarDemo,
  usuariosDemo,
} from './demoProfesionista';
import type {
  DetalleAsignado,
  DocumentoVerificacion,
  Especialidad,
  Firma,
  MensajeSeguimiento,
  PerfilProfesionista,
  RecomendacionProfesionista,
  UsuarioAsignado,
} from './tipos';

/**
 * Microservicio de profesionistas (/api/profesionistas). Las rutas y respuestas
 * siguen docs/backend-profesionista.md.
 *
 * Mientras el backend no tenga este servicio, el gateway responde 404 «Cannot GET …».
 * En ese caso se usan datos de ejemplo y enDemo() devuelve true para mostrar el aviso.
 */
let demo = false;
export const enDemo = () => demo;

const RUTA_INEXISTENTE = /^Cannot (GET|POST|PUT|PATCH|DELETE)/;

async function conRespaldo<T>(real: () => Promise<T>, ejemplo: () => T): Promise<T> {
  try {
    const r = await real();
    demo = false;
    return r;
  } catch (e) {
    if (e instanceof ErrorApi && e.estado === 404 && RUTA_INEXISTENTE.test(e.message)) {
      demo = true;
      return ejemplo();
    }
    throw e;
  }
}

const B = '/profesionistas';

export const profesionista = {
  // ---------- mi perfil profesional ----------
  perfil: () => conRespaldo(() => peticion<PerfilProfesionista>(`${B}/yo`), () => ({ ...perfilDemo })),

  guardarPerfil: (datos: { especialidad: Especialidad; cedula: string; descripcion: string }) =>
    conRespaldo(
      () => peticion<PerfilProfesionista>(`${B}/yo`, { metodo: 'PUT', cuerpo: datos }),
      () => Object.assign(perfilDemo, datos),
    ),

  subirDocumento: (tipo: DocumentoVerificacion['tipo'], archivo: { nombre: string; uri: string; tipoMime?: string; file?: Blob }) => {
    const form = new FormData();
    form.append('tipo', tipo);
    // En web el selector da un File; en el celular se manda el uri al estilo de React Native.
    if (archivo.file) form.append('archivo', archivo.file, archivo.nombre);
    else form.append('archivo', { uri: archivo.uri, name: archivo.nombre, type: archivo.tipoMime ?? 'application/octet-stream' } as unknown as Blob);
    return conRespaldo(
      () => peticion<DocumentoVerificacion>(`${B}/yo/documentos`, { metodo: 'POST', cuerpo: form }),
      () => {
        const d: DocumentoVerificacion = { id: `doc-${Date.now()}`, tipo, nombreArchivo: archivo.nombre, subidoEn: new Date().toISOString() };
        perfilDemo.documentos = [...perfilDemo.documentos, d];
        return d;
      },
    );
  },

  // ---------- mis usuarios asignados ----------
  usuarios: () => conRespaldo(() => peticion<UsuarioAsignado[]>(`${B}/usuarios`), () => usuariosDemo),

  /** El backend registra cada consulta en la bitácora de accesos. */
  detalle: (usuarioId: string) => conRespaldo(() => peticion<DetalleAsignado>(`${B}/usuarios/${usuarioId}`), () => detalleDemo(usuarioId)),

  ajustarMeta: (usuarioId: string, meta: number) =>
    conRespaldo(
      () => peticion<{ meta: number }>(`${B}/usuarios/${usuarioId}/plan`, { metodo: 'PATCH', cuerpo: { meta } }),
      () => {
        ajustarMetaDemo(usuarioId, meta);
        return { meta };
      },
    ),

  recomendar: (usuarioId: string, tema: RecomendacionProfesionista['tema'], texto: string, firma: Firma) =>
    conRespaldo(
      () => peticion<RecomendacionProfesionista>(`${B}/usuarios/${usuarioId}/recomendaciones`, { metodo: 'POST', cuerpo: { tema, texto } }),
      () => recomendarDemo(usuarioId, tema, texto, firma),
    ),

  mensajes: (usuarioId: string) => conRespaldo(() => peticion<MensajeSeguimiento[]>(`${B}/usuarios/${usuarioId}/mensajes`), () => mensajesDemo(usuarioId)),

  enviarMensaje: (usuarioId: string, texto: string) =>
    conRespaldo(
      () => peticion<MensajeSeguimiento>(`${B}/usuarios/${usuarioId}/mensajes`, { metodo: 'POST', cuerpo: { texto } }),
      () => enviarMensajeDemo(usuarioId, texto),
    ),
};
