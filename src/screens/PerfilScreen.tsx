import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { colors, fonts } from '@/theme';
import { textoError } from '@/api/cliente';
import { iniciales, kcal, useStore } from '@/store';
import { Icon, IconName } from '@/components/Icon';
import { GraficaPeso } from '@/components/Graficas';
import { AvisoError, Badge, Boton, BotonIcono, Chip, Pantalla, pendiente, ProBadge, Tarjeta, Titulo, Txt } from '@/components/ui';

const FILTROS = ['Peso', 'Calorías', 'Entrenos'];
const NOMBRES_PLAN = { basico: 'Básico', fatiMax: 'Fati Max', pro: 'Pro' } as const;

export default function PerfilScreen() {
  const { usuario, estadisticas, calculo, pesos, pesoActual, registrarPeso, plan, planes, cerrarSesion } = useStore();
  const [filtro, setFiltro] = useState(0);
  const [capturando, setCapturando] = useState(false);
  const [nuevo, setNuevo] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string>();
  const cambio = Math.round((pesoActual - (pesos[0]?.kg ?? pesoActual)) * 10) / 10;
  const nombre = usuario?.nombre ?? '';

  const salir = () => {
    const confirmar = async () => {
      await cerrarSesion();
      router.replace('/login');
    };
    if (Platform.OS === 'web') {
      if (window.confirm('¿Quieres cerrar sesión?')) confirmar();
      return;
    }
    Alert.alert('Cerrar sesión', '¿Quieres cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', onPress: confirmar },
    ]);
  };
  const nombrePlan = planes.find((p) => p.id === plan)?.nombre ?? NOMBRES_PLAN[plan];

  const guardar = async () => {
    const kg = Number(nuevo.replace(',', '.'));
    if (!(kg >= 30 && kg <= 300)) {
      setError('Escribe tu peso en kilos (por ejemplo, 79.4).');
      return;
    }
    setGuardando(true);
    setError(undefined);
    try {
      await registrarPeso(Math.round(kg * 10) / 10);
      setCapturando(false);
      setNuevo('');
    } catch (e) {
      setError(textoError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Pantalla>
      <View style={styles.filaEntre}>
        <Titulo>Perfil</Titulo>
        <View style={{ flexDirection: 'row' }}>
          <BotonIcono icono="lapiz" label="Editar perfil" onPress={() => router.push({ pathname: '/cuestionario', params: { modo: 'editar' } })} />
          <BotonIcono icono="ajustes" label="Configuración" onPress={() => pendiente('Configuración')} />
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={styles.avatar}>
          <Txt w="800" size={26} color={colors.primaryPale}>{iniciales(nombre)}</Txt>
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <Txt w="700" size={20}>{nombre || 'Tu perfil'}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Badge label={`Plan ${nombrePlan}`} bg={colors.surface2} fg={colors.ink} />
            {plan !== 'pro' && (
              <Pressable accessibilityRole="link" onPress={() => router.push('/planes')} style={{ minHeight: 32, justifyContent: 'center' }}>
                <Txt w="600" size={14} color={colors.primaryLight}>Mejorar plan</Txt>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat etiqueta="IMC" valor={calculo ? String(calculo.imc) : '—'} detalle={calculo?.clasificacion ?? ''} />
        <Stat etiqueta="Meta diaria" valor={calculo ? kcal(calculo.meta) : '—'} detalle="kcal" />
        <Stat etiqueta="Entrenos" valor={String(estadisticas.entrenosTotales)} detalle="en total" />
      </View>

      <Tarjeta style={{ gap: 12, padding: 16 }}>
        <View style={[styles.filaEntre, { alignItems: 'baseline' }]}>
          <Txt w="700" size={16}>
            {pesoActual} kg{' '}
            {cambio !== 0 && (
              <Txt w="500" size={14} color={cambio < 0 ? colors.ok : colors.mute}>{cambio < 0 ? '−' : '+'}{Math.abs(cambio)} kg</Txt>
            )}
          </Txt>
          <Txt size={13} color={colors.mute}>{pesos.length > 1 ? `${pesos.length} registros` : 'Primer registro'}</Txt>
        </View>
        {filtro === 0 && pesos.length < 2 ? (
          <View style={{ height: 132, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 }}>
            <Txt size={14} lh={1.45} color={colors.mute} style={{ textAlign: 'center' }}>
              Registra tu peso cada semana y aquí verás tu avance.
            </Txt>
          </View>
        ) : filtro === 0 ? (
          <GraficaPeso datos={pesos} />
        ) : (
          <View style={{ height: 132, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={14} color={colors.mute}>Gráfica de {FILTROS[filtro].toLowerCase()} pendiente</Txt>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {FILTROS.map((f, i) => (
            <Chip key={f} label={f} activo={filtro === i} onPress={() => setFiltro(i)} />
          ))}
        </View>
      </Tarjeta>

      <View style={styles.grid}>
        <Acceso icono="regla" label="Medidas" onPress={() => pendiente('Medidas')} />
        <Acceso icono="camara" label="Fotos" onPress={() => pendiente('Fotos de progreso')} />
        <Acceso icono="estetoscopio" label="Profesionista" pro onPress={() => router.push('/planes')} />
        <Acceso icono="candado" label="Privacidad" onPress={() => router.push('/privacidad')} />
      </View>

      {capturando ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TextInput
            accessibilityLabel="Peso de hoy en kilos"
            value={nuevo}
            onChangeText={setNuevo}
            onSubmitEditing={guardar}
            keyboardType="decimal-pad"
            placeholder="Peso de hoy (kg)"
            placeholderTextColor={colors.mute2}
            autoFocus
            style={styles.input}
          />
          <Boton label="Guardar" alto={52} onPress={guardar} cargando={guardando} />
        </View>
      ) : (
        <Boton label="Registrar peso" alto={52} onPress={() => setCapturando(true)} />
      )}
      {!!error && <AvisoError texto={error} />}

      <Boton label="Cerrar sesión" variante="contorno" alto={52} onPress={salir} style={{ marginTop: 8 }} />
    </Pantalla>
  );
}

function Stat({ etiqueta, valor, detalle }: { etiqueta: string; valor: string; detalle: string }) {
  return (
    <Tarjeta style={{ flex: 1, gap: 2, padding: 12, borderRadius: 14 }}>
      <Txt size={12} color={colors.mute}>{etiqueta}</Txt>
      <Txt w="700" size={18}>{valor}</Txt>
      <Txt size={12} color={colors.mute}>{detalle}</Txt>
    </Tarjeta>
  );
}

function Acceso({ icono, label, pro, onPress }: { icono: IconName; label: string; pro?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.acceso, pressed && { opacity: 0.8 }]}>
      <Icon name={icono} size={20} />
      <Txt w="600" size={14} style={{ flex: 1 }} numberOfLines={1}>{label}</Txt>
      {pro && (
        <View style={{ position: 'absolute', top: -8, right: 10 }}>
          <ProBadge />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  acceso: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 8, height: 56, paddingHorizontal: 12, borderRadius: 14, backgroundColor: colors.surface },
  input: { flex: 1, minWidth: 0, height: 52, paddingHorizontal: 16, borderRadius: 14, backgroundColor: colors.surface, color: colors.ink, fontFamily: fonts.regular, fontSize: 16 },
});
