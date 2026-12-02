import React, { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { enDemo, profesionista } from '@/api/profesionista';
import type { DetalleAsignado, MensajeSeguimiento, PerfilProfesionista, RecomendacionProfesionista } from '@/api/tipos';
import { fechaCorta, nombreEspecialidad, nombreObjetivo } from '@/data/catalogos';
import { useStore } from '@/store';
import { GraficaPeso } from '@/components/Graficas';
import { Icon } from '@/components/Icon';
import { AvisoDemo, BotonChico, Entrada, EstadoCarga, Kpi, SeccionAdmin, useCarga } from '@/components/panel/comun';
import { AvisoError, Boton, Chip, Tarjeta, Txt } from '@/components/ui';
import { ChipsPermisos } from './UsuariosProfesionista';

const TEMAS: { id: RecomendacionProfesionista['tema']; titulo: string }[] = [
  { id: 'alimentacion', titulo: 'Alimentación' },
  { id: 'ejercicio', titulo: 'Ejercicio' },
  { id: 'habitos', titulo: 'Hábitos' },
];

const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });

/** req_fun_65 a req_fun_68: historial autorizado, ajuste de plan, recomendaciones firmadas y mensajes (mockup P2). */
export default function DetalleUsuario() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pedir = useCallback(async () => {
    const [detalle, mensajes, perfil] = await Promise.all([profesionista.detalle(id), profesionista.mensajes(id), profesionista.perfil()]);
    return { detalle, mensajes, perfil };
  }, [id]);
  const { datos, setDatos, cargando, error, recargar } = useCarga(pedir);

  if (!datos) {
    return (
      <SeccionAdmin titulo="Detalle del usuario" detalle="Cargando la información autorizada…">
        <EstadoCarga cargando={cargando} error={error} recargar={recargar} />
      </SeccionAdmin>
    );
  }

  const { detalle: d, mensajes, perfil } = datos;
  const u = d.usuario;

  return (
    <SeccionAdmin titulo={u.nombre} detalle={`${u.edad ? `${u.edad} años · ` : ''}${nombreObjetivo(u.objetivo)} · Plan Pro desde el ${fechaLarga(u.proDesde)}`}>
      <Pressable accessibilityRole="link" onPress={() => router.navigate('/profesionista')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 32, marginTop: -12 }}>
        <Icon name="atras" size={16} color={colors.primaryLight} />
        <Txt w="600" size={14} color={colors.primaryLight}>Mis usuarios</Txt>
      </Pressable>

      <AvisoDemo visible={enDemo()} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <Txt size={13} color={colors.mute}>Datos que te autorizó:</Txt>
        <ChipsPermisos permisos={d.permisos} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.surface }}>
        <Icon name="escudo" size={16} color={colors.mute} />
        <Txt size={13} color={colors.mute}>Este acceso queda registrado en la bitácora y {u.nombre.split(' ')[0]} puede ver quién consultó sus datos.</Txt>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <View style={{ flexGrow: 3, flexBasis: 480, minWidth: 0, gap: 20 }}>
          <SeccionPeso d={d} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            {d.comidas7dias ? (
              <>
                <Kpi etiqueta="Promedio diario (7 días)" valor={`${d.comidas7dias.promedioKcal.toLocaleString('es-MX')} kcal`} detalle={d.calculo ? `Meta: ${d.calculo.meta.toLocaleString('es-MX')} kcal` : undefined} />
                <Kpi etiqueta="Días con exceso" valor={`${d.comidas7dias.diasConExceso} de 7`} detalle={d.comidas7dias.mayorAporte ? `Mayor aporte: ${d.comidas7dias.mayorAporte}` : undefined} color={d.comidas7dias.diasConExceso >= 3 ? colors.warn : colors.ink} />
              </>
            ) : (
              <NoAutorizado que="las comidas" />
            )}
            {d.rutina ? (
              <Kpi etiqueta="Rutinas completadas" valor={`${d.rutina.sesionesCompletadas} de ${d.rutina.sesionesProgramadas}`} detalle={d.rutina.nombre} />
            ) : (
              <NoAutorizado que="las rutinas" />
            )}
          </View>
          {d.calculo && <AjustarMeta usuarioId={u.id} meta={d.calculo.meta} minimo={d.calculo.minimoSeguro} />}
        </View>

        <View style={{ flexGrow: 2, flexBasis: 360, minWidth: 0, gap: 20 }}>
          <NuevaRecomendacion
            usuarioId={u.id}
            perfil={perfil}
            historial={d.recomendaciones}
            alPublicar={(r) => setDatos((x) => (x ? { ...x, detalle: { ...x.detalle, recomendaciones: [r, ...x.detalle.recomendaciones] } } : x))}
          />
          <Mensajes
            usuarioId={u.id}
            mensajes={mensajes}
            alEnviar={(m) => setDatos((x) => (x ? { ...x, mensajes: [...x.mensajes, m] } : x))}
          />
        </View>
      </View>
    </SeccionAdmin>
  );
}

function NoAutorizado({ que }: { que: string }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: 200, padding: 18, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.borderStrong, gap: 4 }}>
      <Txt w="600" color={colors.mute}>Sin acceso</Txt>
      <Txt size={13} color={colors.mute2}>El usuario no autorizó compartir {que}.</Txt>
    </View>
  );
}

function SeccionPeso({ d }: { d: DetalleAsignado }) {
  if (!d.mediciones) {
    return (
      <Tarjeta>
        <Txt w="700" size={17}>Peso</Txt>
        <Txt size={14} color={colors.mute}>El usuario no autorizó compartir sus mediciones.</Txt>
      </Tarjeta>
    );
  }
  const m = d.mediciones;
  const cambio = m.length > 1 ? Math.round((m[m.length - 1].pesoKg - m[0].pesoKg) * 10) / 10 : 0;
  const semanas = Math.max(1, m.length - 1);
  return (
    <Tarjeta style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
        <Txt w="700" size={17}>Peso</Txt>
        {m.length > 1 && (
          <Txt size={14} color={colors.mute}>
            {m[0].pesoKg} → {m[m.length - 1].pesoKg} kg ·{' '}
            <Txt w="600" size={14} color={cambio < 0 ? colors.ok : colors.text2}>
              {cambio > 0 ? '+' : cambio < 0 ? '−' : ''}
              {Math.abs(Math.round((cambio / semanas) * 10) / 10)} kg por semana
            </Txt>
          </Txt>
        )}
      </View>
      {m.length > 1 ? (
        <GraficaPeso datos={m.map((x) => ({ fecha: fechaCorta(x.fecha), kg: x.pesoKg }))} alto={170} />
      ) : (
        <Txt size={14} color={colors.mute}>Todavía no hay suficientes registros para una gráfica.</Txt>
      )}
      {d.calculo && (
        <Txt size={13} color={colors.mute}>IMC actual {d.calculo.imc} · {d.calculo.clasificacion}</Txt>
      )}
    </Tarjeta>
  );
}

function AjustarMeta({ usuarioId, meta, minimo }: { usuarioId: string; meta: number; minimo: number }) {
  const [valor, setValor] = useState(String(meta));
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; ok: boolean }>();

  const guardar = async () => {
    const n = Number(valor);
    if (!Number.isInteger(n)) return setMensaje({ texto: 'Escribe un número entero de kilocalorías.', ok: false });
    if (n < minimo) return setMensaje({ texto: `No puede ser menor al mínimo seguro de ${minimo.toLocaleString('es-MX')} kcal.`, ok: false });
    setGuardando(true);
    setMensaje(undefined);
    try {
      await profesionista.ajustarMeta(usuarioId, n);
      setMensaje({ texto: 'Meta actualizada. El usuario la verá en su panel.', ok: true });
    } catch (e) {
      setMensaje({ texto: textoError(e), ok: false });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Tarjeta style={{ gap: 12 }}>
      <Txt w="700" size={17}>Plan actual</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <View style={{ gap: 6 }}>
          <Txt size={13} color={colors.mute}>Meta calórica diaria (kcal)</Txt>
          <Entrada accessibilityLabel="Meta calórica diaria" value={valor} onChangeText={setValor} keyboardType="number-pad" style={{ width: 180 }} />
        </View>
        <BotonChico label="Guardar ajuste" tono="primario" onPress={guardar} cargando={guardando} disabled={valor === String(meta)} />
      </View>
      <Txt size={13} color={colors.mute}>El mínimo seguro para este usuario es de {minimo.toLocaleString('es-MX')} kcal; el sistema no permite metas menores.</Txt>
      {mensaje && <Txt size={13} color={mensaje.ok ? colors.ok : colors.warn}>{mensaje.texto}</Txt>}
    </Tarjeta>
  );
}

function NuevaRecomendacion({ usuarioId, perfil, historial, alPublicar }: {
  usuarioId: string;
  perfil: PerfilProfesionista;
  historial: RecomendacionProfesionista[];
  alPublicar: (r: RecomendacionProfesionista) => void;
}) {
  const { usuario } = useStore();
  const [tema, setTema] = useState<RecomendacionProfesionista['tema']>('alimentacion');
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string>();
  const firma = { nombre: usuario?.nombre ?? '', especialidad: perfil.especialidad ?? 'nutriologo', cedula: perfil.cedula };

  const publicar = async () => {
    if (texto.trim().length < 10) return setError('Escribe una recomendación de al menos 10 caracteres.');
    setEnviando(true);
    setError(undefined);
    try {
      alPublicar(await profesionista.recomendar(usuarioId, tema, texto.trim(), firma));
      setTexto('');
    } catch (e) {
      setError(textoError(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Tarjeta style={{ gap: 12 }}>
      <Txt w="700" size={17}>Nueva recomendación</Txt>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {TEMAS.map((t) => (
          <Chip key={t.id} label={t.titulo} activo={tema === t.id} onPress={() => setTema(t.id)} />
        ))}
      </View>
      <Entrada
        accessibilityLabel="Texto de la recomendación"
        value={texto}
        onChangeText={setTexto}
        placeholder="Escribe tu recomendación…"
        multiline
        style={{ height: 110, paddingTop: 10, textAlignVertical: 'top' }}
      />
      <View style={{ padding: 12, borderRadius: 10, backgroundColor: colors.primarySoft }}>
        <Txt size={13} lh={1.5} color="#E9E3FF">
          Se publicará firmada: <Txt w="700" size={13}>{firma.nombre}</Txt> · {nombreEspecialidad(perfil.especialidad)} · Cédula {perfil.cedula || '—'}. Tiene prioridad sobre las sugerencias automáticas y de Fati.
        </Txt>
      </View>
      {!!error && <AvisoError texto={error} />}
      <Boton label="Publicar recomendación" alto={46} onPress={publicar} cargando={enviando} />

      {historial.length > 0 && (
        <View style={{ gap: 10, marginTop: 4 }}>
          <Txt w="600" size={14} color={colors.mute}>Publicadas</Txt>
          {historial.map((r) => (
            <View key={r.id} style={{ padding: 12, borderRadius: 10, backgroundColor: colors.surface2, gap: 4 }}>
              <Txt size={12} color={colors.mute}>{TEMAS.find((t) => t.id === r.tema)?.titulo} · {fechaLarga(r.creadoEn)}</Txt>
              <Txt size={14} lh={1.45}>{r.texto}</Txt>
            </View>
          ))}
        </View>
      )}
    </Tarjeta>
  );
}

function Mensajes({ usuarioId, mensajes, alEnviar }: { usuarioId: string; mensajes: MensajeSeguimiento[]; alEnviar: (m: MensajeSeguimiento) => void }) {
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string>();

  const enviar = async () => {
    const t = texto.trim();
    if (!t || enviando) return;
    setEnviando(true);
    setError(undefined);
    try {
      alEnviar(await profesionista.enviarMensaje(usuarioId, t));
      setTexto('');
    } catch (e) {
      setError(textoError(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Tarjeta style={{ gap: 12 }}>
      <Txt w="700" size={17}>Mensajes</Txt>
      {mensajes.length === 0 && <Txt size={14} color={colors.mute}>Todavía no hay mensajes.</Txt>}
      {mensajes.map((m) => (
        <View
          key={m.id}
          style={{
            alignSelf: m.de === 'profesionista' ? 'flex-end' : 'flex-start',
            maxWidth: '85%',
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderRadius: 14,
            backgroundColor: m.de === 'profesionista' ? colors.primary : colors.surface2,
          }}
        >
          <Txt size={14} lh={1.45}>{m.texto}</Txt>
        </View>
      ))}
      {!!error && <AvisoError texto={error} />}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Entrada accessibilityLabel="Escribir mensaje" value={texto} onChangeText={setTexto} onSubmitEditing={enviar} placeholder="Escribe un mensaje" style={{ flex: 1 }} />
        <BotonChico label="Enviar" tono="primario" onPress={enviar} cargando={enviando} disabled={!texto.trim()} />
      </View>
    </Tarjeta>
  );
}
