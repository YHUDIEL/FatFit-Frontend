import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import type { Condicion } from '@/api/tipos';
import { ALIMENTOS_COMUNES, CONDICIONES, CONDICIONES_RIESGO as RIESGO, LUGARES, MINUTOS, NIVELES, OBJETIVOS, SEXOS } from '@/data/catalogos';
import { useStore } from '@/store';
import { AvisoError, BarraProgreso, Boton, BotonIcono, Campo, Chip, Opcion, Pantalla, Tarjeta, Titulo, Txt } from '@/components/ui';

const PASOS = ['Sobre ti', 'Tu actividad', 'Dónde entrenas', 'Tu salud', 'Tu objetivo', 'Lo que comes'];

const numero = (s: string) => Number(s.replace(',', '.'));

/** Solo para bloquear la opción «Bajar de peso» en pantalla; el cálculo oficial lo hace el backend. */
const imcAproximado = (kg: number, cm: number) => kg / (cm / 100) ** 2;

/**
 * Perfil inicial en 6 pasos (req_fun_08 a req_fun_11).
 * Con ?modo=editar sirve para editar el perfil (req_fun_12); ahí no se pide el peso,
 * porque el peso nuevo se registra desde Perfil.
 */
export default function CuestionarioScreen() {
  const { modo } = useLocalSearchParams<{ modo?: string }>();
  const editar = modo === 'editar';
  const { perfil, actualizarPerfil, guardarPerfil, recargar, pesoActual } = useStore();
  const [paso, setPaso] = useState(0);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string>();

  // Los números se capturan como texto y se validan al continuar.
  const [edad, setEdad] = useState(perfil.edad?.toString() ?? '');
  const [altura, setAltura] = useState(perfil.alturaCm?.toString() ?? '');
  const [peso, setPeso] = useState(perfil.pesoInicialKg?.toString() ?? '');

  const pesoParaImc = editar ? pesoActual : numero(peso);
  const imcBorrador = pesoParaImc > 0 && numero(altura) > 0 ? imcAproximado(pesoParaImc, numero(altura)) : null;
  const ultimo = paso === PASOS.length - 1;

  const validar = (): boolean => {
    const e: Record<string, string> = {};
    if (paso === 0) {
      if (!perfil.sexo) e.sexo = 'Elige una opción.';
      const ed = numero(edad);
      if (!Number.isInteger(ed) || ed <= 0) e.edad = 'Escribe tu edad en años.';
      else if (ed < 18) e.edad = 'FatFit es para personas de 18 años o más.';
      else if (ed > 100) e.edad = 'Revisa tu edad.';
      const al = numero(altura);
      if (!(al >= 120 && al <= 230)) e.altura = 'Escribe tu estatura en centímetros (por ejemplo, 165).';
      if (!editar) {
        const pe = numero(peso);
        if (!(pe >= 30 && pe <= 300)) e.peso = 'Escribe tu peso en kilos (por ejemplo, 82.5).';
      }
    }
    if (paso === 1 && !perfil.nivelActividad) e.nivel = 'Elige la opción que más se parezca a tu semana.';
    if (paso === 4 && !perfil.objetivo) e.objetivo = 'Elige tu objetivo.';
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const continuar = async () => {
    if (!validar()) return;
    // Cada paso se guarda en el backend; así, si la app se cierra, no se pierde lo contestado.
    const datos =
      paso === 0
        ? {
            ...perfil,
            edad: numero(edad),
            alturaCm: Math.round(numero(altura)),
            ...(editar ? {} : { pesoInicialKg: Math.round(numero(peso) * 10) / 10 }),
          }
        : perfil;
    setGuardando(true);
    setErrorServidor(undefined);
    try {
      await guardarPerfil(datos);
      if (!ultimo) {
        setPaso(paso + 1);
        return;
      }
      // Con el perfil completo el backend ya puede calcular: se traen meta, rutina y lo demás.
      await recargar();
      if (editar) router.back();
      else router.replace('/resultados');
    } catch (e) {
      setErrorServidor(textoError(e));
    } finally {
      setGuardando(false);
    }
  };

  const regresar = () => {
    setErrores({});
    setErrorServidor(undefined);
    if (paso > 0) setPaso(paso - 1);
    else if (router.canGoBack()) router.back();
    else router.replace('/bienvenida');
  };

  const toggleCondicion = (c: Condicion) =>
    actualizarPerfil({ condiciones: perfil.condiciones.includes(c) ? perfil.condiciones.filter((x) => x !== c) : [...perfil.condiciones, c] });

  const toggleAlimento = (a: string) =>
    actualizarPerfil({ alimentos: perfil.alimentos.includes(a) ? perfil.alimentos.filter((x) => x !== a) : [...perfil.alimentos, a] });

  return (
    <Pantalla style={{ gap: 24, flexGrow: 1 }}>
      <View style={styles.fila}>
        <BotonIcono icono="atras" label={paso > 0 ? 'Paso anterior' : 'Regresar'} onPress={regresar} fondo={colors.surface} />
        <View style={{ flex: 1, gap: 6 }}>
          <Txt size={13} color={colors.mute}>
            {editar ? 'Editar perfil' : `Paso ${paso + 1} de ${PASOS.length}`} · {PASOS[paso]}
          </Txt>
          <BarraProgreso valor={(paso + 1) / PASOS.length} color={colors.primary} />
        </View>
      </View>

      {paso === 0 && (
        <>
          <Encabezado titulo="Cuéntanos sobre ti" detalle="Con esto calculamos cuánta energía usa tu cuerpo." />
          <View style={{ gap: 8 }}>
            <Txt w="600" size={14} color={colors.text2}>Sexo (para el cálculo)</Txt>
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 10 }}>
              {SEXOS.map((s) => (
                <View key={s.id} style={{ flex: 1 }}>
                  <Opcion
                    titulo={s.titulo}
                    activa={perfil.sexo === s.id}
                    onPress={() =>
                      actualizarPerfil({ sexo: s.id, condiciones: s.id === 'hombre' ? perfil.condiciones.filter((c) => c !== 'embarazo') : perfil.condiciones })
                    }
                  />
                </View>
              ))}
            </View>
            {!!errores.sexo && <Txt size={13} color={colors.warn}>{errores.sexo}</Txt>}
          </View>
          <Campo label="Edad" value={edad} onChangeText={setEdad} placeholder="Años" keyboardType="number-pad" maxLength={3} error={errores.edad} />
          <Campo label="Estatura (cm)" value={altura} onChangeText={setAltura} placeholder="Ej. 165" keyboardType="number-pad" maxLength={3} error={errores.altura} />
          {!editar && (
            <Campo label="Peso actual (kg)" value={peso} onChangeText={setPeso} placeholder="Ej. 82.5" keyboardType="decimal-pad" maxLength={5} error={errores.peso} />
          )}
        </>
      )}

      {paso === 1 && (
        <>
          <Encabezado titulo="¿Qué tan activo eres?" detalle="Piensa en una semana normal, sin contar planes a futuro." />
          <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
            {NIVELES.map((n) => (
              <Opcion key={n.id} titulo={n.titulo} detalle={n.detalle} activa={perfil.nivelActividad === n.id} onPress={() => actualizarPerfil({ nivelActividad: n.id })} />
            ))}
          </View>
          {!!errores.nivel && <Txt size={13} color={colors.warn}>{errores.nivel}</Txt>}
        </>
      )}

      {paso === 2 && (
        <>
          <Encabezado titulo="¿Dónde vas a entrenar?" detalle="Armamos tu rutina con lo que tienes a la mano." />
          <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
            {LUGARES.map((l) => (
              <Opcion key={l.id} titulo={l.titulo} detalle={l.detalle} activa={perfil.lugar === l.id} onPress={() => actualizarPerfil({ lugar: l.id })} />
            ))}
          </View>
          <View style={{ gap: 10 }}>
            <Txt w="700" size={16}>¿Cuánto tiempo tienes al día?</Txt>
            <View accessibilityRole="radiogroup" accessibilityLabel="Minutos al día" style={{ flexDirection: 'row', gap: 8 }}>
              {MINUTOS.map((m) => {
                const sel = perfil.minutos === m;
                return (
                  <Pressable
                    key={m}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: sel }}
                    onPress={() => actualizarPerfil({ minutos: m })}
                    style={[styles.minuto, { backgroundColor: sel ? colors.primary : colors.surface }]}
                  >
                    <Txt w="600">{m} min</Txt>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      )}

      {paso === 3 && (
        <>
          <Encabezado titulo="¿Tienes alguna condición de salud?" detalle="Así evitamos ejercicios que no te convienen. Puedes elegir varias." />
          <View style={{ gap: 10 }}>
            {CONDICIONES.filter((c) => !c.soloMujer || perfil.sexo === 'mujer').map((c) => (
              <Opcion key={c.id} multiple titulo={c.titulo} activa={perfil.condiciones.includes(c.id)} onPress={() => toggleCondicion(c.id)} />
            ))}
            <Opcion
              multiple
              titulo="Ninguna"
              activa={perfil.condiciones.length === 0 && !perfil.condicionOtra}
              onPress={() => actualizarPerfil({ condiciones: [], condicionOtra: '' })}
            />
          </View>
          <Campo
            label="¿Otra? (opcional)"
            value={perfil.condicionOtra}
            onChangeText={(t) => actualizarPerfil({ condicionOtra: t })}
            placeholder="Ej. asma, operación reciente…"
          />
          {perfil.condiciones.some((c) => RIESGO.includes(c)) && (
            <Tarjeta style={{ backgroundColor: colors.warnSoft, gap: 4 }}>
              <Txt w="600">Te recomendaremos consultar a un médico</Txt>
              <Txt size={14} lh={1.45} color={colors.text2}>Con esta condición es mejor que un profesionista revise tu plan antes de empezar.</Txt>
            </Tarjeta>
          )}
        </>
      )}

      {paso === 4 && (
        <>
          <Encabezado titulo="¿Cuál es tu objetivo?" detalle="Lo puedes cambiar después desde tu perfil." />
          <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
            {OBJETIVOS.map((o) => {
              // req_Dom_07: con IMC menor a 18.5 no se permite bajar de peso.
              const bloqueado = o.id === 'bajar' && imcBorrador !== null && imcBorrador < 18.5;
              return (
                <Opcion
                  key={o.id}
                  titulo={o.titulo}
                  detalle={bloqueado ? 'No disponible con tu peso actual; te sugerimos consultar a un profesionista.' : o.detalle}
                  activa={perfil.objetivo === o.id}
                  disabled={bloqueado}
                  onPress={() => actualizarPerfil({ objetivo: o.id })}
                />
              );
            })}
          </View>
          {!!errores.objetivo && <Txt size={13} color={colors.warn}>{errores.objetivo}</Txt>}
        </>
      )}

      {paso === 5 && (
        <>
          <Encabezado titulo="¿Qué comes más seguido?" detalle="Lo usamos para sugerirte cambios que sí te funcionen. Elige los que quieras." />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ALIMENTOS_COMUNES.map((a) => (
              <Chip key={a} label={a} activo={perfil.alimentos.includes(a)} onPress={() => toggleAlimento(a)} />
            ))}
          </View>
          <Campo
            label="¿Algo más? (opcional)"
            value={perfil.alimentoOtro}
            onChangeText={(t) => actualizarPerfil({ alimentoOtro: t })}
            placeholder="Ej. tamales, galletas…"
          />
        </>
      )}

      <View style={{ gap: 12, marginTop: 'auto' }}>
        {!!errorServidor && <AvisoError texto={errorServidor} />}
        <Boton label={ultimo ? (editar ? 'Guardar cambios' : 'Ver mi plan') : 'Continuar'} onPress={continuar} cargando={guardando} />
      </View>
    </Pantalla>
  );
}

function Encabezado({ titulo, detalle }: { titulo: string; detalle: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Titulo size={26}>{titulo}</Titulo>
      <Txt lh={1.5} color={colors.mute}>{detalle}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  minuto: { flex: 1, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
