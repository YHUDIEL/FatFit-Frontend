import React, { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, fonts } from '@/theme';
import { textoError } from '@/api/cliente';
import { SUGERENCIAS_FATI } from '@/data/catalogos';
import { useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { AvisoError, BotonIcono, Txt } from '@/components/ui';

export default function FatiScreen() {
  const insets = useSafeAreaInsets();
  const { mensajes, cuota, enviarAFati } = useStore();
  const [texto, setTexto] = useState('');
  const [pendienteTexto, setPendienteTexto] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const scroll = useRef<ScrollViewInstance>(null);

  const enviar = async (t: string) => {
    const limpio = t.trim();
    if (!limpio || pendienteTexto) return;
    setTexto('');
    setError(undefined);
    // Se muestra la pregunta mientras Fati contesta.
    setPendienteTexto(limpio);
    try {
      await enviarAFati(limpio);
    } catch (e) {
      setError(textoError(e));
      setTexto(limpio);
    } finally {
      setPendienteTexto(null);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.encabezado, { paddingTop: insets.top + 12 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={styles.avatar}>
            <Icon name="chispa" color={colors.ink} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt accessibilityRole="header" w="800" size={20} style={{ letterSpacing: -0.4 }}>Fati</Txt>
            <Txt size={13} color={colors.mute}>Tu asistente FatFit</Txt>
          </View>
          <Pressable accessibilityRole="button" accessibilityHint="Ver planes" onPress={() => router.push('/planes')} style={styles.cuota}>
            <Txt w="600" size={13}>{cuota ? `${cuota.usadas} de ${cuota.limite} este mes` : 'Ver planes'}</Txt>
          </Pressable>
        </View>
        <View style={styles.aviso}>
          <Icon name="info" size={16} color={colors.mute} />
          <Txt size={12} color={colors.mute}>Fati orienta, pero no sustituye a un médico.</Txt>
        </View>
      </View>

      <ScrollView
        ref={scroll}
        contentContainerStyle={{ padding: 20, gap: 14 }}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
      >
        {mensajes.map((m, i) =>
          m.de === 'usuario' ? (
            <View key={`${m.id ?? 'local'}-${i}`} style={[styles.burbuja, styles.usuario]}>
              <Txt lh={1.45}>{m.texto}</Txt>
            </View>
          ) : (
            <View key={`${m.id ?? 'local'}-${i}`} style={{ alignSelf: 'flex-start', maxWidth: '88%', gap: 8 }}>
              <View style={[styles.burbuja, styles.fati]}>
                <Txt lh={1.5}>{m.texto}</Txt>
              </View>
              {m.basadoEnCalculos && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="grafica" size={14} color={colors.mute2} />
                  <Txt size={12} color={colors.mute2}>Basado en tus cálculos de FatFit</Txt>
                </View>
              )}
            </View>
          ),
        )}
        {pendienteTexto ? (
          <>
            <View style={[styles.burbuja, styles.usuario]}>
              <Txt lh={1.45}>{pendienteTexto}</Txt>
            </View>
            <View accessibilityLiveRegion="polite" style={[styles.burbuja, styles.fati, { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
              <ActivityIndicator size="small" color={colors.primaryLight} />
              <Txt size={14} color={colors.mute}>Fati está escribiendo…</Txt>
            </View>
          </>
        ) : (
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {SUGERENCIAS_FATI.map((s) => (
              <Pressable key={s} accessibilityRole="button" onPress={() => enviar(s)} style={styles.sugerencia}>
                <Txt size={14}>{s}</Txt>
              </Pressable>
            ))}
          </View>
        )}
        {!!error && <AvisoError texto={error} />}
      </ScrollView>

      <View style={styles.entrada}>
        <TextInput
          accessibilityLabel="Escribe a Fati"
          value={texto}
          onChangeText={setTexto}
          onSubmitEditing={() => enviar(texto)}
          placeholder="Pregúntale a Fati"
          placeholderTextColor={colors.mute2}
          returnKeyType="send"
          style={styles.input}
        />
        <BotonIcono icono="enviar" label="Enviar" fondo={colors.primary} size={48} onPress={() => enviar(texto)} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  encabezado: { paddingHorizontal: 20, paddingBottom: 12, gap: 12, borderBottomWidth: 1, borderBottomColor: colors.surface },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  cuota: { minHeight: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: colors.surface, justifyContent: 'center' },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.surface },
  burbuja: { paddingVertical: 12, paddingHorizontal: 14 },
  usuario: { alignSelf: 'flex-end', maxWidth: '78%', backgroundColor: colors.primary, borderRadius: 18, borderBottomRightRadius: 4 },
  fati: { backgroundColor: colors.surface, borderRadius: 18, borderBottomLeftRadius: 4 },
  sugerencia: { minHeight: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.borderStrong, justifyContent: 'center' },
  entrada: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  input: { flex: 1, minWidth: 0, height: 48, paddingHorizontal: 16, borderRadius: 24, backgroundColor: colors.surface, color: colors.ink, fontFamily: fonts.regular, fontSize: 16 },
});
