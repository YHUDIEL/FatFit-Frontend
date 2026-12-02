import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { useStore } from '@/store';
import { Simbolo } from '../Logo';
import { AvisoError, Boton, BotonIcono, Campo, Regresar, Titulo, Txt } from '../ui';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errores = { correo?: string; contrasena?: string };

/** Formulario de inicio de sesión; lo usan la pantalla de celular y el panel doble de computadora. */
export function FormularioLogin({ alCrearCuenta }: { alCrearCuenta: () => void }) {
  const { iniciarSesion: entrar } = useStore();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string>();
  const [enviando, setEnviando] = useState(false);

  const iniciarSesion = async () => {
    const e: Errores = {};
    if (!CORREO_VALIDO.test(correo.trim())) e.correo = 'Escribe un correo válido.';
    if (!contrasena) e.contrasena = 'Escribe tu contraseña.';
    setErrores(e);
    setErrorServidor(undefined);
    if (e.correo || e.contrasena) return;
    setEnviando(true);
    try {
      await entrar(correo.trim(), contrasena);
      router.replace('/');
    } catch (err) {
      setErrorServidor(textoError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={{ gap: 24, flexGrow: 1 }}>
      <Regresar label="Regresar a bienvenida" />

      <View style={{ gap: 16 }}>
        <Simbolo size={56} />
        <View style={{ gap: 6 }}>
          <Titulo size={28}>Hola de nuevo</Titulo>
          <Txt lh={1.5} color={colors.mute}>Inicia sesión para seguir con tu plan.</Txt>
        </View>
      </View>

      <View style={{ gap: 16 }}>
        <Campo
          label="Correo electrónico"
          value={correo}
          onChangeText={setCorreo}
          placeholder="tucorreo@ejemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          error={errores.correo}
        />
        <Campo
          label="Contraseña"
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="Mínimo 8 caracteres"
          secureTextEntry={!verContrasena}
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={iniciarSesion}
          error={errores.contrasena}
          derecha={
            <BotonIcono
              icono={verContrasena ? 'ojoCerrado' : 'ojo'}
              label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              color={colors.mute}
              onPress={() => setVerContrasena(!verContrasena)}
            />
          }
        />
        <Pressable accessibilityRole="link" onPress={() => router.push('/recuperar')} style={styles.olvide}>
          <Txt w="600" size={14} color={colors.primaryLight}>¿Olvidaste tu contraseña?</Txt>
        </Pressable>
      </View>

      <View style={{ gap: 14 }}>
        {!!errorServidor && <AvisoError texto={errorServidor} />}
        <Boton label="Iniciar sesión" onPress={iniciarSesion} cargando={enviando} />
        <View style={styles.fila}>
          <Txt size={14} color={colors.mute}>¿No tienes cuenta?</Txt>
          <Pressable accessibilityRole="link" onPress={alCrearCuenta} style={styles.enlace}>
            <Txt w="600" size={14} color={colors.primaryLight}>Crear cuenta</Txt>
          </Pressable>
        </View>
      </View>

      {/* Acceso discreto para profesionistas de la salud (req_fun_58) */}
      <Pressable accessibilityRole="link" onPress={() => router.push('/registro-profesionista')} style={[styles.fila, styles.enlace, { marginTop: 'auto' }]}>
        <Txt size={13} color={colors.mute2}>¿Eres profesionista de la salud?</Txt>
        <Txt w="600" size={13} color={colors.mute}>Regístrate aquí</Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  enlace: { minHeight: 44, justifyContent: 'center' },
  olvide: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
});
