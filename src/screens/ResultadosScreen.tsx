import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { kcal, useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { AvisoError, Boton, Cargando, Etiqueta, Pantalla, Tarjeta, Titulo, Txt } from '@/components/ui';

/** req_fun_14 a req_fun_19: resultados del cálculo base (los calcula el backend), cada uno con su explicación. */
export default function ResultadosScreen() {
  const { usuario, perfil, calculo: c, cargando, errorCarga, recargar } = useStore();
  const nombre = usuario?.nombre.trim().split(' ')[0] ?? '';

  if (!c) {
    if (cargando) return <Cargando texto="Calculando tu plan…" />;
    return (
      <Pantalla>
        <AvisoError texto={errorCarga ?? 'No pudimos calcular tu plan.'} onReintentar={recargar} />
      </Pantalla>
    );
  }
  const minimo = c.minimoSeguro;

  const explicacionMeta =
    perfil.objetivo === 'bajar' && c.deficit > 0
      ? `Comer un poco menos de lo que gastas hace que tu cuerpo use su energía guardada. Esta meta deja un déficit de ${kcal(c.deficit)} kcal al día.`
      : perfil.objetivo === 'ganar'
        ? 'Comer un poco más de lo que gastas, junto con ejercicios de fuerza, ayuda a ganar músculo.'
        : 'Comer lo mismo que gastas mantiene tu peso mientras mejoras tus hábitos.';

  return (
    <Pantalla>
      <View style={{ gap: 6 }}>
        <Etiqueta>TU PLAN ESTÁ LISTO</Etiqueta>
        <Titulo size={28}>{nombre ? `${nombre}, esto es lo que calculamos` : 'Esto es lo que calculamos'}</Titulo>
      </View>

      {c.consultaMedica && (
        <Tarjeta style={{ backgroundColor: colors.warnSoft, gap: 8 }}>
          <View style={styles.fila}>
            <Icon name="estetoscopio" size={20} color={colors.warn} />
            <Txt w="700" style={{ flex: 1 }}>Te recomendamos consultar a un médico</Txt>
          </View>
          <Txt size={14} lh={1.5} color={colors.text2}>
            Por lo que nos contaste, es mejor que un profesionista de la salud revise tu plan antes de empezar. Puedes usar FatFit mientras tanto, con cuidado.
          </Txt>
        </Tarjeta>
      )}

      <Tarjeta style={{ gap: 10, borderWidth: 2, borderColor: colors.primaryLight }}>
        <Txt size={14} color={colors.mute}>Tu meta diaria</Txt>
        <Txt w="800" size={40} lh={1.1} style={{ letterSpacing: -1.2 }}>
          {kcal(c.meta)} <Txt w="600" size={18} color={colors.mute}>kcal</Txt>
        </Txt>
        <Txt size={14} lh={1.5} color={colors.text2}>{explicacionMeta}</Txt>
        {perfil.objetivo === 'bajar' && c.deficit > 0 && (
          <View style={styles.chip}>
            <Icon name="grafica" size={16} color={colors.primaryPale} />
            <Txt size={13} color="#E9E3FF">Avance esperado: {c.ritmo.min} a {c.ritmo.max} kg por semana</Txt>
          </View>
        )}
      </Tarjeta>

      <Dato titulo="Índice de masa corporal" valor={`${c.imc} · ${c.clasificacion}`}>
        Relaciona tu peso con tu estatura. Es una referencia para orientarte, no un diagnóstico.
      </Dato>
      <Dato titulo="Gasto en reposo" valor={`${kcal(c.gastoBasal)} kcal`}>
        Lo que tu cuerpo usa solo para funcionar: respirar, pensar, mantener tu temperatura.
      </Dato>
      <Dato titulo="Gasto diario total" valor={`${kcal(c.gastoDiario)} kcal`}>
        Tu gasto en reposo más lo que te mueves en un día normal.
      </Dato>

      <Tarjeta style={{ gap: 12 }}>
        <Txt w="700" size={16}>Reparto sugerido del día</Txt>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Macro nombre="Proteína" gramos={c.macros.proteina} />
          <Macro nombre="Carbohidratos" gramos={c.macros.carbos} />
          <Macro nombre="Grasa" gramos={c.macros.grasa} />
        </View>
        <Txt size={13} lh={1.45} color={colors.mute}>La proteína te ayuda a cuidar tu músculo mientras bajas de peso.</Txt>
      </Tarjeta>

      <View style={[styles.fila, { alignItems: 'flex-start' }]}>
        <Icon name="escudo" size={18} color={colors.mute} />
        <Txt size={13} lh={1.5} color={colors.mute} style={{ flex: 1 }}>
          Nunca te recomendaremos comer menos de {kcal(minimo)} kcal al día. FatFit no sustituye la atención médica.
        </Txt>
      </View>

      <Boton label="Empezar mi plan" onPress={() => router.replace('/inicio')} />
    </Pantalla>
  );
}

function Dato({ titulo, valor, children }: { titulo: string; valor: string; children: React.ReactNode }) {
  return (
    <Tarjeta style={{ gap: 6 }}>
      <View style={[styles.fila, { justifyContent: 'space-between' }]}>
        <Txt size={14} color={colors.mute} style={{ flex: 1 }}>{titulo}</Txt>
        <Txt w="700" size={16}>{valor}</Txt>
      </View>
      <Txt size={14} lh={1.5} color={colors.text2}>{children}</Txt>
    </Tarjeta>
  );
}

function Macro({ nombre, gramos }: { nombre: string; gramos: number }) {
  return (
    <View style={styles.macro}>
      <Txt w="800" size={20}>{gramos} g</Txt>
      <Txt size={12} color={colors.mute} numberOfLines={1}>{nombre}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.primarySoft },
  macro: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.surface2 },
});
