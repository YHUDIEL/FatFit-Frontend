import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { fechaHoy } from '@/data/catalogos';
import { kcal, useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { AnilloCalorias } from '@/components/Graficas';
import { AvisoError, BarraProgreso, Boton, BotonIcono, Etiqueta, pendiente, Tarjeta, Titulo, Txt } from '@/components/ui';

export default function InicioScreen() {
  const insets = useSafeAreaInsets();
  const { usuario, estadisticas, calculo, totales, pesos, pesoActual, rutina, cargando, errorCarga, recargar } = useStore();
  const nombre = usuario?.nombre.trim().split(' ')[0] ?? '';
  const cambio = Math.round((pesoActual - (pesos[0]?.kg ?? pesoActual)) * 10) / 10;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.contenido, { paddingTop: insets.top + 16 }]}
      refreshControl={<RefreshControl refreshing={cargando} onRefresh={recargar} tintColor={colors.primaryLight} />}
    >
      <View style={styles.filaEntre}>
        <View style={{ gap: 2 }}>
          <Txt size={14} color={colors.mute}>{fechaHoy()}</Txt>
          <Titulo>{nombre ? `Hola, ${nombre}` : 'Hola'}</Titulo>
        </View>
        <BotonIcono icono="campana" label="Notificaciones" onPress={() => pendiente('Notificaciones')} />
      </View>

      {!!errorCarga && <AvisoError texto={errorCarga} onReintentar={recargar} />}

      {calculo?.consultaMedica && (
        <Tarjeta style={{ backgroundColor: colors.warnSoft, gap: 6 }}>
          <Txt w="600">Te recomendamos consultar a un médico antes de empezar.</Txt>
          <Txt size={14} lh={1.45} color={colors.text2}>Por lo que nos contaste, un profesionista de la salud puede ajustar tu plan de forma segura.</Txt>
        </Tarjeta>
      )}

      {calculo && (
        <Tarjeta style={{ gap: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
            <AnilloCalorias consumidas={totales.kcal} meta={calculo.meta} />
            <View style={{ flex: 1, gap: 10 }}>
              <Dato etiqueta="Meta del día" valor={`${kcal(calculo.meta)} kcal`} />
              <Dato etiqueta="Consumidas" valor={`${kcal(totales.kcal)} kcal`} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Macro nombre="Proteína" actual={totales.p} meta={calculo.macros.proteina} />
            <Macro nombre="Carbos" actual={totales.c} meta={calculo.macros.carbos} />
            <Macro nombre="Grasa" actual={totales.g} meta={calculo.macros.grasa} />
          </View>
        </Tarjeta>
      )}

      {rutina && (
        <Tarjeta>
          <View style={styles.filaEntre}>
            <Etiqueta>RUTINA DE HOY</Etiqueta>
            {rutina.esDiaDeEntreno && <Txt size={13} color={colors.mute}>Día {rutina.diaSemana} de {rutina.sesionesSemana}</Txt>}
          </View>
          {rutina.esDiaDeEntreno ? (
            <>
              <View style={{ gap: 4 }}>
                <Txt w="700" size={20}>{rutina.nombre}</Txt>
                <Txt size={14} color={colors.mute}>{rutina.minutos} min · {rutina.ejercicios.length} ejercicios · {rutina.equipo}</Txt>
              </View>
              <Boton label={rutina.completada ? 'Rutina completada' : 'Empezar rutina'} alto={48} onPress={() => router.navigate('/entrenar')} />
            </>
          ) : (
            <View style={{ gap: 4 }}>
              <Txt w="700" size={20}>Hoy toca descansar</Txt>
              <Txt size={14} lh={1.45} color={colors.mute}>El descanso también es parte del plan: ayuda a que tus músculos se recuperen.</Txt>
            </View>
          )}
        </Tarjeta>
      )}

      {calculo && totales.p < calculo.macros.proteina && (
        <Tarjeta style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <View style={styles.icono}>
            <Icon name="foco" size={22} color={colors.primaryLight} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt w="600">Te faltan {Math.round(calculo.macros.proteina - totales.p)} g de proteína</Txt>
            <Txt size={14} lh={1.45} color={colors.mute}>Un yogur griego o dos huevos en la cena te acercan a tu meta.</Txt>
          </View>
        </Tarjeta>
      )}

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Tarjeta style={styles.mini}>
          <Txt size={13} color={colors.mute}>Peso actual</Txt>
          <Txt w="700" size={20}>{pesoActual} kg</Txt>
          <Txt size={13} color={cambio < 0 ? colors.ok : colors.mute}>
            {cambio === 0 ? 'Tu punto de partida' : `${cambio < 0 ? '−' : '+'}${Math.abs(cambio)} kg desde el inicio`}
          </Txt>
        </Tarjeta>
        <Tarjeta style={styles.mini}>
          <Txt size={13} color={colors.mute}>Racha</Txt>
          <Txt w="700" size={20}>{estadisticas.rachaDias} {estadisticas.rachaDias === 1 ? 'día' : 'días'}</Txt>
          <Txt size={13} color={colors.mute}>sin faltar a tu rutina</Txt>
        </Tarjeta>
      </View>
    </ScrollView>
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
  contenido: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icono: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  mini: { flex: 1, gap: 4, padding: 16 },
});
