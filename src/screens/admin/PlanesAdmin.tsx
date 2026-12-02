import React, { useState } from 'react';
import { View } from 'react-native';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { admin, fati } from '@/api/servicios';
import type { Plan } from '@/api/tipos';
import { Entrada, EstadoCarga, SeccionAdmin, useCarga } from '@/components/panel/comun';
import { AvisoError, Boton, ProBadge, Tarjeta, Txt } from '@/components/ui';

/** req_fun_72 y req_Dom_23: planes, precios y cuotas de Fati sin tocar el código. */
export default function PlanesAdmin() {
  const { datos, setDatos, cargando, error, recargar } = useCarga(fati.planes);

  return (
    <SeccionAdmin titulo="Planes" detalle="Cambia precios, cuotas de Fati y beneficios. Los cambios se ven en la app al momento.">
      {!datos ? (
        <EstadoCarga cargando={cargando} error={error} recargar={recargar} />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
          {datos.map((p) => (
            <EditorPlan key={p.id} plan={p} alGuardar={(nuevo) => setDatos((l) => l?.map((x) => (x.id === nuevo.id ? nuevo : x)) ?? null)} />
          ))}
        </View>
      )}
    </SeccionAdmin>
  );
}

function EditorPlan({ plan, alGuardar }: { plan: Plan; alGuardar: (p: Plan) => void }) {
  const [precio, setPrecio] = useState(plan.precioMensual === null ? '' : String(plan.precioMensual));
  const [cuota, setCuota] = useState(String(plan.cuotaFati));
  const [resumen, setResumen] = useState(plan.resumen);
  const [beneficios, setBeneficios] = useState(plan.beneficios.join('\n'));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string>();
  const [listo, setListo] = useState(false);

  const guardar = async () => {
    const cuotaNum = Number(cuota);
    const precioNum = precio.trim() === '' ? null : Number(precio.replace(',', '.'));
    if (!Number.isInteger(cuotaNum) || cuotaNum < 0) return setError('La cuota debe ser un número entero, 0 o mayor.');
    if (precioNum !== null && (Number.isNaN(precioNum) || precioNum < 0)) return setError('Escribe un precio válido o déjalo vacío para que sea gratis.');
    if (resumen.trim().length < 3) return setError('Escribe un resumen del plan.');
    setGuardando(true);
    setError(undefined);
    setListo(false);
    try {
      const nuevo = await admin.actualizarPlan(plan.id, {
        cuotaFati: cuotaNum,
        precioMensual: precioNum,
        resumen: resumen.trim(),
        beneficios: beneficios.split('\n').map((b) => b.trim()).filter(Boolean),
      });
      alGuardar(nuevo);
      setListo(true);
    } catch (e) {
      setError(textoError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Tarjeta style={{ flexGrow: 1, flexBasis: 320, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Txt w="800" size={20}>{plan.nombre}</Txt>
        {plan.id === 'pro' && <ProBadge />}
      </View>

      <Campo etiqueta={`Precio mensual (${plan.moneda})`} ayuda="Vacío = gratis">
        <Entrada accessibilityLabel={`Precio de ${plan.nombre}`} value={precio} onChangeText={setPrecio} placeholder="Gratis" keyboardType="decimal-pad" />
      </Campo>
      <Campo etiqueta="Preguntas a Fati por mes">
        <Entrada accessibilityLabel={`Cuota de Fati de ${plan.nombre}`} value={cuota} onChangeText={setCuota} keyboardType="number-pad" />
      </Campo>
      <Campo etiqueta="Resumen">
        <Entrada accessibilityLabel={`Resumen de ${plan.nombre}`} value={resumen} onChangeText={setResumen} multiline style={{ height: 72, paddingTop: 10, textAlignVertical: 'top' }} />
      </Campo>
      <Campo etiqueta="Beneficios" ayuda="Uno por línea">
        <Entrada accessibilityLabel={`Beneficios de ${plan.nombre}`} value={beneficios} onChangeText={setBeneficios} multiline style={{ height: 110, paddingTop: 10, textAlignVertical: 'top' }} />
      </Campo>

      {!!error && <AvisoError texto={error} />}
      {listo && <Txt size={13} color={colors.ok}>Cambios guardados.</Txt>}
      <Boton label="Guardar cambios" alto={46} onPress={guardar} cargando={guardando} />
    </Tarjeta>
  );
}

function Campo({ etiqueta, ayuda, children }: { etiqueta: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Txt w="600" size={13} color={colors.text2}>
        {etiqueta}
        {!!ayuda && <Txt size={12} color={colors.mute2}>  ·  {ayuda}</Txt>}
      </Txt>
      {children}
    </View>
  );
}
