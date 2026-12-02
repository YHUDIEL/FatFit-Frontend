import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { useStore } from '@/store';
import { Icon } from '@/components/Icon';
import { AvisoError, Boton, Campo, Pantalla, Regresar, Titulo, Txt } from '@/components/ui';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** req_fun_04: recuperar contraseña por correo. */
export default function RecuperarScreen() {
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState<string>();
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string>();
  const { recuperar } = useStore();

  const enviar = async () => {
    if (!CORREO_VALIDO.test(correo.trim())) {
      setError('Escribe un correo válido.');
      return;
    }
    setError(undefined);
    setErrorServidor(undefined);
    setEnviando(true);
    try {
      await recuperar(correo.trim());
      setEnviado(true);
    } catch (e) {
      setErrorServidor(textoError(e));
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <Pantalla tarjeta style={{ gap: 24, flexGrow: 1 }}>
        <Regresar label="Regresar a iniciar sesión" />
        <View style={{ alignItems: 'center', gap: 16, marginTop: 40 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="correo" size={32} color={colors.primaryLight} />
          </View>
          <Titulo size={26}>Revisa tu correo</Titulo>
          <Txt lh={1.5} color={colors.mute} style={{ textAlign: 'center' }}>
            Si hay una cuenta con {correo.trim()}, te enviamos un enlace para crear una contraseña nueva.
          </Txt>
        </View>
        <Boton label="Volver a iniciar sesión" onPress={() => router.replace('/login')} style={{ marginTop: 'auto' }} />
      </Pantalla>
    );
  }

  return (
    <Pantalla tarjeta style={{ gap: 24, flexGrow: 1 }}>
      <Regresar label="Regresar a iniciar sesión" />
      <View style={{ gap: 6 }}>
        <Titulo size={28}>¿Olvidaste tu contraseña?</Titulo>
        <Txt lh={1.5} color={colors.mute}>Escribe el correo de tu cuenta y te mandamos un enlace para cambiarla.</Txt>
      </View>
      <Campo
        label="Correo electrónico"
        value={correo}
        onChangeText={setCorreo}
        placeholder="tucorreo@ejemplo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={enviar}
        error={error}
      />
      {!!errorServidor && <AvisoError texto={errorServidor} />}
      <Boton label="Enviar enlace" onPress={enviar} cargando={enviando} />
    </Pantalla>
  );
}
