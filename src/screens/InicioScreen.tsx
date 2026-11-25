import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { FECHA_HOY, PESOS_INICIALES, RUTINA_HOY } from '@/data/mock';
import { kcal, useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { AnilloCalorias } from '@/components/Graficas';
import { BarraProgreso, Boton, BotonIcono, Etiqueta, Pantalla, pendiente, Tarjeta, Titulo, Txt } from '@/components/ui';

export default function InicioScreen() {
  const { usuario, calculo, totales, pesoActual } = useStore();
  const m = calculo.macros;
  const faltaProteina = Math.max(0, Math.round(m.proteina - totales.p));
  const cambio = Math.round((pesoActual - PESOS_INICIALES[0].kg) * 10) / 10;

  return (
    <Pantalla>
      <View style={styles.filaEntre}>
        <View style={{ gap: 2 }}>
          <Txt size={14} color={colors.mute}>{FECHA_HOY}</Txt>
          <Titulo>Hola, {usuario.nombre}</Titulo>
        </View>
        <BotonIcono icono="campana" label="Notificaciones" onPress={() => pendiente('Notificaciones')} />
      </View>

      {calculo.consultaMedica && (
        <Tarjeta style={{ backgroundColor: colors.warnSoft }}>
          <Txt w="600">Te recomendamos consultar a un médico antes de empezar.</Txt>
        </Tarjeta>
      )}

      <Tarjeta style={{ gap: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <AnilloCalorias consumidas={totales.kcal} meta={calculo.meta} />
          <View style={{ flex: 1, gap: 10 }}>
            <Dato etiqueta="Meta del día" valor={`${kcal(calculo.meta)} kcal`} />
            <Dato etiqueta="Consumidas" valor={`${kcal(totales.kcal)} kcal`} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Macro nombre="Proteína" actual={totales.p} meta={m.proteina} />
          <Macro nombre="Carbos" actual={totales.c} meta={m.carbos} />
          <Macro nombre="Grasa" actual={totales.g} meta={m.grasa} />
        </View>
      </Tarjeta>

      <Tarjeta>
        <View style={styles.filaEntre}>
          <Etiqueta>RUTINA DE HOY</Etiqueta>
          <Txt size={13} color={colors.mute}>Día {RUTINA_HOY.diaSemana} de {RUTINA_HOY.sesionesSemana}</Txt>
        </View>
        <View style={{ gap: 4 }}>
          <Txt w="700" size={20}>{RUTINA_HOY.nombre}</Txt>
          <Txt size={14} color={colors.mute}>{RUTINA_HOY.minutos} min · {RUTINA_HOY.ejercicios.length} ejercicios · {RUTINA_HOY.equipo}</Txt>
        </View>
        <Boton label="Empezar rutina" alto={48} onPress={() => router.navigate('/entrenar')} />
      </Tarjeta>

      {faltaProteina > 0 && (
        <Tarjeta style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <View style={styles.icono}>
            <Icon name="foco" size={22} color={colors.primaryLight} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt w="600">Te faltan {faltaProteina} g de proteína</Txt>
            <Txt size={14} lh={1.45} color={colors.mute}>Un yogur griego o dos huevos en la cena te acercan a tu meta.</Txt>
          </View>
        </Tarjeta>
      )}

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Tarjeta style={styles.mini}>
          <Txt size={13} color={colors.mute}>Peso actual</Txt>
          <Txt w="700" size={20}>{pesoActual} kg</Txt>
          <Txt size={13} color={cambio <= 0 ? colors.ok : colors.mute}>{cambio <= 0 ? '−' : '+'}{Math.abs(cambio)} kg desde el inicio</Txt>
        </Tarjeta>
        <Tarjeta style={styles.mini}>
          <Txt size={13} color={colors.mute}>Racha</Txt>
          <Txt w="700" size={20}>{usuario.rachaDias} días</Txt>
          <Txt size={13} color={colors.mute}>registrando comidas</Txt>
        </Tarjeta>
      </View>
    </Pantalla>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Txt size={13} color={colors.mute}>{etiqueta}</Txt>
      <Txt w="700" size={20}>{valor}</Txt>
    </View>
  );
}

function Macro({ nombre, actual, meta }: { nombre: string; actual: number; meta: number }) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <Txt size={13} color={colors.mute}>{nombre}</Txt>
      <BarraProgreso valor={actual / meta} />
      <Txt w="600" size={13}>{Math.round(actual)} / {meta} g</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icono: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  mini: { flex: 1, gap: 4, padding: 16 },
});
