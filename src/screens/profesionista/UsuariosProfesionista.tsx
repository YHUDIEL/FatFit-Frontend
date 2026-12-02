import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { enDemo, profesionista } from '@/api/profesionista';
import type { EstadoSeguimiento, Permisos, UsuarioAsignado } from '@/api/tipos';
import { haceCuanto, nombreObjetivo } from '@/data/catalogos';
import { AvisoDemo, celda, Entrada, EstadoCarga, Insignia, Kpi, SeccionAdmin, Tabla, useCarga } from '@/components/panel/comun';
import { BarraProgreso, Chip, Tarjeta, Txt } from '@/components/ui';

const ESTADOS: Record<EstadoSeguimiento, { texto: string; tono: 'ok' | 'aviso' | 'neutro' }> = {
  al_dia: { texto: 'Al día', tono: 'ok' },
  requiere_atencion: { texto: 'Requiere atención', tono: 'aviso' },
  sin_actividad: { texto: 'Sin actividad', tono: 'neutro' },
};

const COLUMNAS = [
  { titulo: 'Usuario', flex: 2.4 },
  { titulo: 'Objetivo', flex: 1 },
  { titulo: 'Cambio de peso', ancho: 110 },
  { titulo: 'Adherencia (7 días)', ancho: 150 },
  { titulo: 'Última actividad', ancho: 120 },
  { titulo: 'Datos autorizados', flex: 1.8 },
  { titulo: 'Estado', ancho: 150 },
];

type Filtro = 'todos' | EstadoSeguimiento;

/** req_fun_64: lista de usuarios asignados con resumen de avances (mockup P1). */
export default function UsuariosProfesionista() {
  const pedir = useCallback(async () => {
    const [perfil, usuarios] = await Promise.all([profesionista.perfil(), profesionista.usuarios()]);
    return { perfil, usuarios };
  }, []);
  const { datos, cargando, error, recargar } = useCarga(pedir);
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [buscar, setBuscar] = useState('');

  const visibles = useMemo(() => {
    const q = buscar.trim().toLowerCase();
    return (datos?.usuarios ?? []).filter((u) => (filtro === 'todos' || u.estado === filtro) && (!q || u.nombre.toLowerCase().includes(q)));
  }, [datos, filtro, buscar]);

  if (!datos) {
    return (
      <SeccionAdmin titulo="Mis usuarios" detalle="Solo ves los datos que cada usuario te autorizó.">
        <EstadoCarga cargando={cargando} error={error} recargar={recargar} />
      </SeccionAdmin>
    );
  }

  const { perfil, usuarios } = datos;
  const cuenta = (e: EstadoSeguimiento) => usuarios.filter((u) => u.estado === e).length;
  const sinLeer = usuarios.reduce((s, u) => s + u.mensajesSinLeer, 0);
  const adherencia = usuarios.length ? Math.round(usuarios.reduce((s, u) => s + u.adherencia7dias, 0) / usuarios.length) : 0;

  return (
    <SeccionAdmin titulo="Mis usuarios" detalle="Solo ves los datos que cada usuario te autorizó.">
      <AvisoDemo visible={enDemo()} />

      {perfil.estado !== 'aprobado' && (
        <Tarjeta style={{ backgroundColor: perfil.estado === 'rechazado' ? colors.warnSoft : colors.primarySoft, gap: 6 }}>
          <Txt w="700">{perfil.estado === 'rechazado' ? 'Tu solicitud fue rechazada' : 'Tu cuenta está en revisión'}</Txt>
          <Txt size={14} lh={1.5} color={colors.text2}>
            {perfil.estado === 'rechazado'
              ? `Motivo: ${perfil.motivoRechazo ?? 'sin motivo'}. Corrige tus datos en «Mi perfil profesional» y vuelve a enviarlos.`
              : 'Un administrador está revisando tu cédula. Cuando te aprueben, podrás recibir usuarios.'}
          </Txt>
          <Pressable accessibilityRole="link" onPress={() => router.navigate('/profesionista/perfil')} style={{ minHeight: 36, justifyContent: 'center' }}>
            <Txt w="600" size={14} color={colors.primaryLight}>Ir a mi perfil profesional</Txt>
          </Pressable>
        </Tarjeta>
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        <Kpi etiqueta="Usuarios asignados" valor={String(usuarios.length)} />
        <Kpi etiqueta="Requieren atención" valor={String(cuenta('requiere_atencion'))} color={cuenta('requiere_atencion') ? colors.warn : colors.ink} />
        <Kpi etiqueta="Mensajes sin leer" valor={String(sinLeer)} />
        <Kpi etiqueta="Adherencia promedio" valor={`${adherencia} %`} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Entrada accessibilityLabel="Buscar usuario" value={buscar} onChangeText={setBuscar} placeholder="Buscar usuario" style={{ width: 280, marginRight: 8 }} />
        <Chip label={`Todos · ${usuarios.length}`} activo={filtro === 'todos'} onPress={() => setFiltro('todos')} />
        <Chip label={`Requieren atención · ${cuenta('requiere_atencion')}`} activo={filtro === 'requiere_atencion'} onPress={() => setFiltro('requiere_atencion')} />
        <Chip label={`Sin actividad · ${cuenta('sin_actividad')}`} activo={filtro === 'sin_actividad'} onPress={() => setFiltro('sin_actividad')} />
      </View>

      {visibles.length === 0 ? (
        <Txt color={colors.mute}>{usuarios.length ? 'Nadie coincide con el filtro.' : 'Todavía no tienes usuarios asignados.'}</Txt>
      ) : (
        <Tabla columnas={COLUMNAS}>
          {visibles.map((u) => (
            <FilaUsuario key={u.asignacionId} u={u} />
          ))}
        </Tabla>
      )}
    </SeccionAdmin>
  );
}

function FilaUsuario({ u }: { u: UsuarioAsignado }) {
  const e = ESTADOS[u.estado];
  const cambio = u.cambioPesoKg;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Ver a ${u.nombre}`}
      onPress={() => router.navigate({ pathname: '/profesionista/usuario/[id]', params: { id: u.usuarioId } })}
      style={({ pressed }) => [
        { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 18, borderTopWidth: 1, borderTopColor: colors.surface2 },
        pressed && { backgroundColor: colors.surface2 },
      ]}
    >
      <View style={[celda(COLUMNAS[0]), { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' }}>
          <Txt w="700" size={13} color={colors.primaryPale}>{u.nombre.split(' ').map((p) => p[0]).slice(0, 2).join('')}</Txt>
        </View>
        <Txt w="600" numberOfLines={1} style={{ flex: 1 }}>{u.nombre}</Txt>
        {u.mensajesSinLeer > 0 && (
          <View style={{ minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Txt w="700" size={12}>{u.mensajesSinLeer}</Txt>
          </View>
        )}
      </View>
      <Txt color={colors.text2} style={celda(COLUMNAS[1])}>{nombreObjetivo(u.objetivo)}</Txt>
      <Txt w="600" color={cambio === null ? colors.mute2 : cambio < 0 ? colors.ok : colors.text2} style={celda(COLUMNAS[2])}>
        {cambio === null ? 'Sin registro' : `${cambio > 0 ? '+' : cambio < 0 ? '−' : ''}${Math.abs(cambio)} kg`}
      </Txt>
      <View style={[celda(COLUMNAS[3]), { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
        <View style={{ width: 90 }}>
          <BarraProgreso valor={u.adherencia7dias / 100} color={u.adherencia7dias < 50 ? colors.warn : colors.primaryLight} />
        </View>
        <Txt size={14}>{u.adherencia7dias} %</Txt>
      </View>
      <Txt color={colors.text2} style={celda(COLUMNAS[4])}>{haceCuanto(u.ultimaActividad)}</Txt>
      <View style={[celda(COLUMNAS[5]), { flexDirection: 'row', flexWrap: 'wrap', gap: 4 }]}>
        <ChipsPermisos permisos={u.permisos} />
      </View>
      <View style={celda(COLUMNAS[6])}>
        <Insignia texto={e.texto} tono={e.tono} />
      </View>
    </Pressable>
  );
}

const NOMBRES_PERMISO: { clave: keyof Permisos; texto: string }[] = [
  { clave: 'mediciones', texto: 'Medidas' },
  { clave: 'comidas', texto: 'Comidas' },
  { clave: 'rutinas', texto: 'Rutinas' },
  { clave: 'fotos', texto: 'Fotos' },
];

/** Etiquetas de qué datos autorizó el usuario; lo no autorizado aparece tachado. */
export function ChipsPermisos({ permisos }: { permisos: Permisos }) {
  return (
    <>
      {NOMBRES_PERMISO.map((p) => {
        const si = permisos[p.clave];
        return (
          <View
            key={p.clave}
            accessibilityLabel={`${p.texto}: ${si ? 'autorizado' : 'no autorizado'}`}
            style={{
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 6,
              backgroundColor: si ? colors.primarySoft : 'transparent',
              borderWidth: si ? 0 : 1,
              borderStyle: 'dashed',
              borderColor: colors.borderStrong,
            }}
          >
            <Txt w="600" size={12} color={si ? colors.primaryPale : colors.mute2} style={!si && { textDecorationLine: 'line-through' }}>{p.texto}</Txt>
          </View>
        );
      })}
    </>
  );
}
