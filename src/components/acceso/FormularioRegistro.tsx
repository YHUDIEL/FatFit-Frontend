import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { useStore } from '@/store';
import { AvisoError, Boton, BotonIcono, Campo, Casilla, pendiente, Regresar, Titulo, Txt } from '../ui';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errores = { nombre?: string; correo?: string; contrasena?: string; confirmar?: string; terminos?: string; salud?: string };

/**
 * req_fun_01 y req_fun_02: crear cuenta con consentimiento explícito de datos de salud.
 * Lo usan la pantalla de celular y el panel doble de computadora.
 */
export function FormularioRegistro({ alIniciarSesion }: { alIniciarSesion: () => void }) {
  const { registrar } = useStore();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [ver, setVer] = useState(false);
  const [terminos, setTerminos] = useState(false);
  const [salud, setSalud] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string>();
  const [enviando, setEnviando] = useState(false);

  const crear = async () => {
    const e: Errores = {};
    if (nombre.trim().length < 2) e.nombre = 'Escribe tu nombre.';
    if (!CORREO_VALIDO.test(correo.trim())) e.correo = 'Escribe un correo válido.';
    // req_noFun_05: mínimo 8 caracteres, con letras y números.
    if (contrasena.length < 8 || !/[A-Za-z]/.test(contrasena) || !/\d/.test(contrasena)) {
      e.contrasena = 'Usa al menos 8 caracteres, con letras y números.';
    }
    if (confirmar !== contrasena) e.confirmar = 'Las contraseñas no coinciden.';
    if (!terminos) e.terminos = 'Necesitas aceptar los términos y el aviso de privacidad.';
    if (!salud) e.salud = 'Sin esta autorización no podemos calcular tu plan.';
    setErrores(e);
    setErrorServidor(undefined);
    if (Object.keys(e).length) return;
    setEnviando(true);
    try {
      // El backend guarda la cuenta junto con el consentimiento aceptado.
      await registrar(nombre.trim(), correo.trim(), contrasena);
      router.replace('/cuestionario');
    } catch (err) {
      setErrorServidor(textoError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={{ gap: 22 }}>
      <Regresar label="Regresar a bienvenida" />

      <View style={{ gap: 6 }}>
        <Titulo size={28}>Crea tu cuenta</Titulo>
        <Txt lh={1.5} color={colors.mute}>Es gratis. Después te haremos unas preguntas para armar tu plan.</Txt>
      </View>

      <View style={{ gap: 16 }}>
        <Campo label="Nombre" value={nombre} onChangeText={setNombre} placeholder="¿Cómo te llamas?" autoComplete="name" textContentType="name" error={errores.nombre} />
        <Campo
          label="Correo electrónico"
          value={correo}
          onChangeText={setCorreo}
          placeholder="tucorreo@ejemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          error={errores.correo}
        />
        <Campo
          label="Contraseña"
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="Mínimo 8 caracteres"
          secureTextEntry={!ver}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          error={errores.contrasena}
          derecha={
            <BotonIcono icono={ver ? 'ojoCerrado' : 'ojo'} label={ver ? 'Ocultar contraseñas' : 'Mostrar contraseñas'} color={colors.mute} onPress={() => setVer(!ver)} />
          }
        />
        <Campo
          label="Confirma tu contraseña"
          value={confirmar}
          onChangeText={setConfirmar}
          placeholder="Repite tu contraseña"
          secureTextEntry={!ver}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={crear}
          error={errores.confirmar}
        />
      </View>

      <View style={{ gap: 8 }}>
        <Casilla marcada={terminos} onCambio={setTerminos} error={!!errores.terminos} etiqueta="Acepto los Términos y el Aviso de privacidad">
          <Txt size={14} lh={1.5} color={colors.text2}>
            Acepto los{' '}
            <Txt size={14} w="600" color={colors.primaryLight} accessibilityRole="link" onPress={() => pendiente('Términos')}>Términos</Txt> y el{' '}
            <Txt size={14} w="600" color={colors.primaryLight} accessibilityRole="link" onPress={() => router.push('/privacidad')}>Aviso de privacidad</Txt>.
          </Txt>
        </Casilla>
        <Casilla marcada={salud} onCambio={setSalud} error={!!errores.salud} etiqueta="Autorizo a FatFit a tratar mis datos de salud para calcular mi plan">
          <Txt size={14} lh={1.5} color={colors.text2}>
            Autorizo a FatFit a tratar mis datos de salud (peso, medidas, condiciones y hábitos) para calcular mi plan. Puedo retirar este permiso cuando quiera.
          </Txt>
        </Casilla>
        {!!(errores.terminos || errores.salud) && <Txt size={13} color={colors.warn}>{errores.terminos ?? errores.salud}</Txt>}
      </View>

      <View style={{ gap: 14 }}>
        {!!errorServidor && <AvisoError texto={errorServidor} />}
        <Boton label="Crear cuenta" onPress={crear} cargando={enviando} />
        <View style={styles.fila}>
          <Txt size={14} color={colors.mute}>¿Ya tienes cuenta?</Txt>
          <Pressable accessibilityRole="link" onPress={alIniciarSesion} style={styles.enlace}>
            <Txt w="600" size={14} color={colors.primaryLight}>Inicia sesión</Txt>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  enlace: { minHeight: 44, justifyContent: 'center' },
});
