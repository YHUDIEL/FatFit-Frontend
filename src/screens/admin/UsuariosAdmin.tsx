import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { admin } from '@/api/servicios';
import type { Rol, UsuarioAdmin } from '@/api/tipos';
import { useStore } from '@/store';
import { BotonChico, celda, Entrada, EstadoCarga, Fila, Insignia, SeccionAdmin, Tabla, useCarga } from '@/components/panel/comun';
import { AvisoError, Chip, Txt } from '@/components/ui';

const ROLES: { id: Rol; titulo: string }[] = [
  { id: 'usuario', titulo: 'Usuario' },
  { id: 'profesionista', titulo: 'Profesionista' },
  { id: 'admin', titulo: 'Admin' },
];

const COLUMNAS = [
  { titulo: 'Nombre', flex: 2 },
  { titulo: 'Correo', flex: 2.4 },
  { titulo: 'Rol', ancho: 280 },
  { titulo: 'Alta', ancho: 100 },
  { titulo: 'Estado', ancho: 190 },
];

const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });

/** req_fun_71: gestión de cuentas sin acceso a datos de salud. */
export default function UsuariosAdmin() {
  const { usuario: yo } = useStore();
  const [texto, setTexto] = useState('');
  const [buscar, setBuscar] = useState('');
  const [rol, setRol] = useState<Rol | undefined>();
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string>();

  // Espera a que se deje de escribir antes de buscar en el servidor.
  useEffect(() => {
    const t = setTimeout(() => setBuscar(texto.trim()), 350);
    return () => clearTimeout(t);
  }, [texto]);

  const pedir = useCallback(() => admin.usuarios(buscar || undefined, rol), [buscar, rol]);
  const { datos, setDatos, cargando, error, recargar } = useCarga(pedir);

  const cambiar = async (u: UsuarioAdmin, cambios: { activo?: boolean; rol?: Rol }, pregunta?: string) => {
    if (pregunta && !window.confirm(pregunta)) return;
    setOcupado(u.id);
    setErrorAccion(undefined);
    try {
      const nuevo = await admin.actualizarUsuario(u.id, cambios);
      setDatos((lista) => lista?.map((x) => (x.id === u.id ? { ...x, ...nuevo } : x)) ?? null);
    } catch (e) {
      setErrorAccion(textoError(e));
    } finally {
      setOcupado(null);
    }
  };

  return (
    <SeccionAdmin titulo="Usuarios" detalle="Busca cuentas, cambia su rol o desactívalas. Aquí no se ven datos de salud.">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <Entrada
          accessibilityLabel="Buscar por nombre o correo"
          value={texto}
          onChangeText={setTexto}
          placeholder="Buscar por nombre o correo"
          style={{ width: 340 }}
        />
        <Chip label="Todos" activo={!rol} onPress={() => setRol(undefined)} />
        {ROLES.map((r) => (
          <Chip key={r.id} label={r.titulo} activo={rol === r.id} onPress={() => setRol(r.id)} />
        ))}
      </View>

      {!!errorAccion && <AvisoError texto={errorAccion} />}

      {!datos ? (
        <EstadoCarga cargando={cargando} error={error} recargar={recargar} />
      ) : datos.length === 0 ? (
        <Txt color={colors.mute}>No hay cuentas con ese filtro.</Txt>
      ) : (
        <Tabla columnas={COLUMNAS}>
          {datos.map((u) => {
            const esYo = u.id === yo?.id;
            return (
              <Fila key={u.id} apagada={!u.activo}>
                <Txt w="600" numberOfLines={1} style={celda(COLUMNAS[0])}>
                  {u.nombre}
                  {esYo && <Txt size={13} color={colors.mute}> (tú)</Txt>}
                </Txt>
                <Txt numberOfLines={1} color={colors.text2} style={celda(COLUMNAS[1])}>{u.correo}</Txt>
                <View style={[celda(COLUMNAS[2]), { flexDirection: 'row', gap: 6 }]}>
                  {ROLES.map((r) => (
                    <BotonChico
                      key={r.id}
                      label={r.titulo}
                      tono={u.rol === r.id ? 'primario' : 'normal'}
                      disabled={esYo || ocupado === u.id}
                      onPress={() => u.rol !== r.id && cambiar(u, { rol: r.id }, `¿Cambiar a ${u.nombre} al rol ${r.titulo}?`)}
                    />
                  ))}
                </View>
                <Txt size={13} color={colors.mute} style={celda(COLUMNAS[3])}>{fecha(u.creadoEn)}</Txt>
                <View style={[celda(COLUMNAS[4]), { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                  <Insignia texto={u.activo ? 'Activa' : 'Inactiva'} tono={u.activo ? 'ok' : 'neutro'} />
                  {!esYo && (
                    <BotonChico
                      label={u.activo ? 'Desactivar' : 'Activar'}
                      tono={u.activo ? 'peligro' : 'normal'}
                      cargando={ocupado === u.id}
                      onPress={() =>
                        cambiar(
                          u,
                          { activo: !u.activo },
                          u.activo ? `¿Desactivar la cuenta de ${u.nombre}? Se cerrará su sesión y no podrá entrar.` : undefined,
                        )
                      }
                    />
                  )}
                </View>
              </Fila>
            );
          })}
        </Tabla>
      )}
    </SeccionAdmin>
  );
}
