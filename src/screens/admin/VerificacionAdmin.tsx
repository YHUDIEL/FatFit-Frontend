import React, { useCallback } from 'react';
import { View } from 'react-native';
import { colors } from '@/theme';
import { admin } from '@/api/servicios';
import { celda, EstadoCarga, Fila, Insignia, SeccionAdmin, Tabla, useCarga } from '@/components/panel/comun';
import { Icon } from '@/components/Icon';
import { Tarjeta, Txt } from '@/components/ui';

const COLUMNAS = [
  { titulo: 'Profesionista', flex: 2 },
  { titulo: 'Correo', flex: 2 },
  { titulo: 'Registro', ancho: 120 },
  { titulo: 'Verificación', ancho: 160 },
];

/**
 * req_fun_70 (mockup A1). Por ahora lista las cuentas con rol profesionista.
 * Revisar cédulas y aprobar o rechazar depende de que el backend agregue esa parte.
 */
export default function VerificacionAdmin() {
  const pedir = useCallback(() => admin.usuarios(undefined, 'profesionista'), []);
  const { datos, cargando, error, recargar } = useCarga(pedir);

  return (
    <SeccionAdmin titulo="Verificación de profesionistas" detalle="Solo los aprobados aparecerán como verificados y podrán recibir usuarios.">
      <Tarjeta style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start', backgroundColor: colors.primarySoft }}>
        <Icon name="info" size={22} color={colors.primaryPale} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt w="600">Revisión de documentos: próximamente</Txt>
          <Txt size={14} lh={1.5} color="#E9E3FF">
            El backend todavía no guarda cédulas ni el estado de verificación. Cuando lo tenga, aquí se podrá abrir cada documento y aprobar o rechazar la solicitud con motivo.
          </Txt>
        </View>
      </Tarjeta>

      {!datos ? (
        <EstadoCarga cargando={cargando} error={error} recargar={recargar} />
      ) : datos.length === 0 ? (
        <Txt color={colors.mute}>Todavía no hay cuentas registradas como profesionista.</Txt>
      ) : (
        <Tabla columnas={COLUMNAS}>
          {datos.map((u) => (
            <Fila key={u.id} apagada={!u.activo}>
              <Txt w="600" numberOfLines={1} style={celda(COLUMNAS[0])}>{u.nombre}</Txt>
              <Txt numberOfLines={1} color={colors.text2} style={celda(COLUMNAS[1])}>{u.correo}</Txt>
              <Txt size={13} color={colors.mute} style={celda(COLUMNAS[2])}>
                {new Date(u.creadoEn).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
              </Txt>
              <View style={celda(COLUMNAS[3])}>
                <Insignia texto="Pendiente" tono="aviso" />
              </View>
            </Fila>
          ))}
        </Tabla>
      )}
    </SeccionAdmin>
  );
}
