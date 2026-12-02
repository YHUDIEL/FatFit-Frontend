import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { enDemo, profesionista } from '@/api/profesionista';
import type { Especialidad, EstadoVerificacion, PerfilProfesionista } from '@/api/tipos';
import { ESPECIALIDADES } from '@/data/catalogos';
import { Icon } from '@/components/Icon';
import { AvisoDemo, BotonChico, Entrada, EstadoCarga, Insignia, SeccionAdmin, useCarga } from '@/components/panel/comun';
import { AvisoError, Boton, Chip, Tarjeta, Txt } from '@/components/ui';

const ESTADO: Record<EstadoVerificacion, { texto: string; tono: 'ok' | 'aviso' | 'morado'; detalle: string }> = {
  aprobado: { texto: 'Verificado', tono: 'ok', detalle: 'Apareces en el directorio y puedes recibir usuarios del plan Pro.' },
  pendiente: { texto: 'En revisión', tono: 'morado', detalle: 'Un administrador está revisando tus documentos. Te avisaremos cuando termine.' },
  rechazado: { texto: 'Rechazado', tono: 'aviso', detalle: 'Corrige tus datos o sube un documento más claro y vuelve a guardar.' },
};

/** req_fun_58 y req_fun_59: datos profesionales, documentos y estado de verificación. */
export default function PerfilProfesional() {
  const { datos, setDatos, cargando, error, recargar } = useCarga(useCallback(() => profesionista.perfil(), []));

  return (
    <SeccionAdmin titulo="Mi perfil profesional" detalle="Tus datos de especialidad y los documentos que revisa el administrador.">
      <AvisoDemo visible={enDemo()} />
      {!datos ? <EstadoCarga cargando={cargando} error={error} recargar={recargar} /> : <Formulario perfil={datos} alCambiar={(p) => setDatos(p)} />}
    </SeccionAdmin>
  );
}

function Formulario({ perfil, alCambiar }: { perfil: PerfilProfesionista; alCambiar: (p: PerfilProfesionista) => void }) {
  const [especialidad, setEspecialidad] = useState<Especialidad | null>(perfil.especialidad);
  const [cedula, setCedula] = useState(perfil.cedula);
  const [descripcion, setDescripcion] = useState(perfil.descripcion);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string>();
  const [listo, setListo] = useState(false);
  const e = ESTADO[perfil.estado];
  const documento = ESPECIALIDADES.find((x) => x.id === especialidad)?.documento ?? 'Cédula o certificación';

  const guardar = async () => {
    if (!especialidad) return setError('Elige tu especialidad.');
    if (cedula.trim().length < 5) return setError(`Escribe el número de tu ${documento.toLowerCase()}.`);
    setGuardando(true);
    setError(undefined);
    setListo(false);
    try {
      alCambiar(await profesionista.guardarPerfil({ especialidad, cedula: cedula.trim(), descripcion: descripcion.trim() }));
      setListo(true);
    } catch (err) {
      setError(textoError(err));
    } finally {
      setGuardando(false);
    }
  };

  const subir = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
    if (r.canceled || !r.assets?.length) return;
    const a = r.assets[0];
    setSubiendo(true);
    setError(undefined);
    try {
      const tipo = especialidad === 'entrenador' ? 'certificacion' : 'cedula';
      const doc = await profesionista.subirDocumento(tipo, { nombre: a.name, uri: a.uri, tipoMime: a.mimeType, file: a.file });
      alCambiar({ ...perfil, documentos: [...perfil.documentos.filter((d) => d.id !== doc.id), doc] });
    } catch (err) {
      setError(textoError(err));
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
      <Tarjeta style={{ flexGrow: 3, flexBasis: 460, gap: 16 }}>
        <Txt w="700" size={17}>Datos profesionales</Txt>
        <View style={{ gap: 8 }}>
          <Txt w="600" size={13} color={colors.text2}>Especialidad</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ESPECIALIDADES.map((x) => (
              <Chip key={x.id} label={x.titulo} activo={especialidad === x.id} onPress={() => setEspecialidad(x.id)} />
            ))}
          </View>
        </View>
        <View style={{ gap: 6 }}>
          <Txt w="600" size={13} color={colors.text2}>Número de {documento.toLowerCase()}</Txt>
          <Entrada accessibilityLabel={`Número de ${documento.toLowerCase()}`} value={cedula} onChangeText={setCedula} placeholder="Ej. 12345678" style={{ maxWidth: 320 }} />
        </View>
        <View style={{ gap: 6 }}>
          <Txt w="600" size={13} color={colors.text2}>Descripción para tus usuarios</Txt>
          <Entrada
            accessibilityLabel="Descripción para tus usuarios"
            value={descripcion}
            onChangeText={setDescripcion}
            placeholder="Tu enfoque, experiencia y en qué puedes ayudar"
            multiline
            style={{ height: 100, paddingTop: 10, textAlignVertical: 'top' }}
          />
        </View>
        {!!error && <AvisoError texto={error} />}
        {listo && <Txt size={13} color={colors.ok}>Datos guardados.</Txt>}
        <Boton label="Guardar datos" alto={46} onPress={guardar} cargando={guardando} style={{ alignSelf: 'flex-start', minWidth: 220 }} />
      </Tarjeta>

      <View style={{ flexGrow: 2, flexBasis: 320, gap: 20 }}>
        <Tarjeta style={{ gap: 10 }}>
          <Txt w="700" size={17}>Verificación</Txt>
          <Insignia texto={e.texto} tono={e.tono} />
          <Txt size={14} lh={1.5} color={colors.text2}>{e.detalle}</Txt>
          {perfil.estado === 'rechazado' && !!perfil.motivoRechazo && (
            <Txt size={14} lh={1.5} color={colors.warn}>Motivo: {perfil.motivoRechazo}</Txt>
          )}
        </Tarjeta>

        <Tarjeta style={{ gap: 12 }}>
          <Txt w="700" size={17}>Documentos</Txt>
          {perfil.documentos.length === 0 && <Txt size={14} color={colors.mute}>Sube tu {documento.toLowerCase()} en PDF o imagen.</Txt>}
          {perfil.documentos.map((d) => (
            <View key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, backgroundColor: colors.surface2 }}>
              <Icon name="libro" size={18} color={colors.primaryLight} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Txt size={14} numberOfLines={1}>{d.nombreArchivo}</Txt>
                <Txt size={12} color={colors.mute}>{d.tipo === 'cedula' ? 'Cédula profesional' : 'Certificación'} · {new Date(d.subidoEn).toLocaleDateString('es-MX')}</Txt>
              </View>
            </View>
          ))}
          <BotonChico label={subiendo ? 'Subiendo…' : '+ Subir documento'} tono="primario" onPress={subir} cargando={subiendo} />
        </Tarjeta>
      </View>
    </View>
  );
}
