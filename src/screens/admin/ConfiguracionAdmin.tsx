import React, { useState } from 'react';
import { View } from 'react-native';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { admin } from '@/api/servicios';
import type { ConfigItem } from '@/api/tipos';
import { BotonChico, Entrada, EstadoCarga, SeccionAdmin, useCarga } from '@/components/panel/comun';
import { AvisoError, Tarjeta, Txt } from '@/components/ui';

/** Nombres legibles para las claves conocidas; las demás se muestran tal cual. */
const TITULOS: Record<string, string> = {
  'alerta_mes.dias_activos_minimos': 'Días activos para la alerta del primer mes',
  'aviso.version': 'Versión del aviso de privacidad',
  'fati.mensajes_contexto': 'Mensajes previos que Fati toma en cuenta',
};

/** req_fun_73 y req_noFun_33: parámetros que se cambian sin publicar una nueva versión. */
export default function ConfiguracionAdmin() {
  const { datos, setDatos, cargando, error, recargar } = useCarga(admin.configuracion);

  return (
    <SeccionAdmin titulo="Configuración" detalle="Parámetros del sistema. Se aplican sin publicar una nueva versión de la app.">
      {!datos ? (
        <EstadoCarga cargando={cargando} error={error} recargar={recargar} />
      ) : (
        <View style={{ gap: 12 }}>
          {datos.map((c) => (
            <Parametro key={c.clave} item={c} alGuardar={(nuevo) => setDatos((l) => l?.map((x) => (x.clave === nuevo.clave ? nuevo : x)) ?? null)} />
          ))}
          <Txt size={13} lh={1.5} color={colors.mute}>
            Los límites de seguridad (mínimo de 1,200 kcal en mujeres y 1,500 kcal en hombres) están fijos en el backend y no se pueden bajar desde aquí.
          </Txt>
        </View>
      )}
    </SeccionAdmin>
  );
}

function Parametro({ item, alGuardar }: { item: ConfigItem; alGuardar: (c: ConfigItem) => void }) {
  const esNumero = typeof item.valor === 'number';
  const esTexto = typeof item.valor === 'string';
  const editable = esNumero || esTexto;
  const [valor, setValor] = useState(editable ? String(item.valor) : JSON.stringify(item.valor));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string>();
  const cambiado = valor !== String(item.valor);

  const guardar = async () => {
    const nuevo = esNumero ? Number(valor) : valor.trim();
    if (esNumero && Number.isNaN(nuevo)) return setError('Escribe un número.');
    if (esTexto && !nuevo) return setError('No puede quedar vacío.');
    setGuardando(true);
    setError(undefined);
    try {
      alGuardar(await admin.guardarConfiguracion(item.clave, nuevo));
    } catch (e) {
      setError(textoError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Tarjeta style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
      <View style={{ flex: 1, minWidth: 260, gap: 2 }}>
        <Txt w="600">{TITULOS[item.clave] ?? item.clave}</Txt>
        <Txt size={13} color={colors.mute}>{item.descripcion}</Txt>
        <Txt size={12} color={colors.mute2}>{item.clave}</Txt>
      </View>
      <Entrada
        accessibilityLabel={TITULOS[item.clave] ?? item.clave}
        value={valor}
        onChangeText={setValor}
        editable={editable}
        keyboardType={esNumero ? 'number-pad' : 'default'}
        style={{ width: 140 }}
      />
      <BotonChico label="Guardar" tono="primario" onPress={guardar} cargando={guardando} disabled={!editable || !cambiado} />
      {!!error && (
        <View style={{ width: '100%' }}>
          <AvisoError texto={error} />
        </View>
      )}
    </Tarjeta>
  );
}
