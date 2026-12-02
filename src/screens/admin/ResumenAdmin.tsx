import React, { useCallback } from 'react';
import { View } from 'react-native';
import { colors } from '@/theme';
import { admin, fati } from '@/api/servicios';
import { EstadoCarga, Insignia, Kpi, SeccionAdmin, useCarga } from '@/components/panel/comun';
import { BarraProgreso, Tarjeta, Txt } from '@/components/ui';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** «2026-12» → «diciembre 2026» */
const periodoLegible = (p: string) => {
  const [a, m] = p.split('-').map(Number);
  return `${MESES[m - 1]} ${a}`;
};

/** req_fun_76: métricas agregadas y anónimas. */
export default function ResumenAdmin() {
  const pedir = useCallback(async () => {
    const [metricas, usuarios, planes] = await Promise.all([admin.metricas(), admin.usuarios(), fati.planes()]);
    return { metricas, usuarios, planes };
  }, []);
  const { datos, cargando, error, recargar } = useCarga(pedir);

  if (!datos) {
    return (
      <SeccionAdmin titulo="Resumen" detalle="Métricas agregadas y anónimas de FatFit.">
        <EstadoCarga cargando={cargando} error={error} recargar={recargar} />
      </SeccionAdmin>
    );
  }

  const { metricas, usuarios, planes } = datos;
  const porRol = (rol: string) => usuarios.filter((u) => u.rol === rol).length;
  const activos = usuarios.filter((u) => u.activo).length;
  const totalSuscripciones = metricas.suscripcionesActivas.reduce((s, x) => s + x.suscripciones, 0);
  const nombrePlan = (id: string) => planes.find((p) => p.id === id)?.nombre ?? id;

  return (
    <SeccionAdmin
      titulo="Resumen"
      detalle="Métricas agregadas y anónimas. El panel no muestra datos de salud de nadie."
      acciones={<Insignia texto={`Periodo: ${periodoLegible(metricas.periodo)}`} tono="morado" />}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        <Kpi etiqueta="Cuentas registradas" valor={String(usuarios.length)} detalle={`${activos} activas`} />
        <Kpi etiqueta="Usuarios" valor={String(porRol('usuario'))} detalle={`${porRol('profesionista')} profesionistas · ${porRol('admin')} admin`} />
        <Kpi etiqueta="Preguntas a Fati este mes" valor={metricas.consumoIa.peticiones.toLocaleString('es-MX')} />
        <Kpi etiqueta="Usaron Fati este mes" valor={String(metricas.consumoIa.usuariosConUso)} detalle="usuarios" />
      </View>

      <Tarjeta style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Txt w="700" size={17}>Suscripciones activas por plan</Txt>
          <Txt size={14} color={colors.mute}>{totalSuscripciones} en total</Txt>
        </View>
        {metricas.suscripcionesActivas.map((s) => (
          <View key={s.plan} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Txt style={{ width: 90 }}>{nombrePlan(s.plan)}</Txt>
            <View style={{ flex: 1 }}>
              <BarraProgreso valor={totalSuscripciones ? s.suscripciones / totalSuscripciones : 0} alto={14} />
            </View>
            <Txt w="600" style={{ width: 40, textAlign: 'right' }}>{s.suscripciones}</Txt>
          </View>
        ))}
        <Txt size={13} color={colors.mute}>
          Las cuentas sin suscripción registrada usan el plan Básico.
        </Txt>
      </Tarjeta>
    </SeccionAdmin>
  );
}
