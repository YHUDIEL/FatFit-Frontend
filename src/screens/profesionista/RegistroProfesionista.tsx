import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { profesionista } from '@/api/profesionista';
import type { Especialidad } from '@/api/tipos';
import { ESPECIALIDADES } from '@/data/catalogos';
import { useStore } from '@/store';
import { AvisoError, Boton, BotonIcono, Campo, Casilla, Chip, Pantalla, pendiente, Regresar, Titulo, Txt } from '@/components/ui';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errores = Partial<Record<'nombre' | 'correo' | 'contrasena' | 'confirmar' | 'especialidad' | 'cedula' | 'terminos' | 'confidencialidad', string>>;

/** req_fun_58: registro de profesionistas. Quedan pendientes hasta que un administrador los verifique. */
export default function RegistroProfesionista() {
  const { registrar } = useStore();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [ver, setVer] = useState(false);
  const [especialidad, setEspecialidad] = useState<Especialidad | null>(null);
  const [cedula, setCedula] = useState('');
  const [terminos, setTerminos] = useState(false);
  const [confidencialidad, setConfidencialidad] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string>();
  const [enviando, setEnviando] = useState(false);
  const documento = ESPECIALIDADES.find((x) => x.id === especialidad)?.documento ?? 'Cédula o certificación';

  const crear = async () => {
    const e: Errores = {};
    if (nombre.trim().length < 2) e.nombre = 'Escribe tu nombre completo.';
    if (!CORREO_VALIDO.test(correo.trim())) e.correo = 'Escribe un correo válido.';
    if (contrasena.length < 8 || !/[A-Za-z]/.test(contrasena) || !/\d/.test(contrasena)) e.contrasena = 'Usa al menos 8 caracteres, con letras y números.';
    if (confirmar !== contrasena) e.confirmar = 'Las contraseñas no coinciden.';
    if (!especialidad) e.especialidad = 'Elige tu especialidad.';
    if (cedula.trim().length < 5) e.cedula = `Escribe el número de tu ${documento.toLowerCase()}.`;
    if (!terminos) e.terminos = 'Necesitas aceptar los términos y el aviso de privacidad.';
    if (!confidencialidad) e.confidencialidad = 'Necesitas aceptar el compromiso de confidencialidad.';
    setErrores(e);
    setErrorServidor(undefined);
    if (Object.keys(e).length) return;
    setEnviando(true);
    try {
      await registrar(nombre.trim(), correo.trim(), contrasena, 'profesionista');
      await profesionista.guardarPerfil({ especialidad: especialidad!, cedula: cedula.trim(), descripcion: '' });
      // Siguiente paso: subir el documento para la verificación.
      router.replace('/profesionista/perfil');
    } catch (err) {
      setErrorServidor(textoError(err));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla tarjeta style={{ gap: 22 }}>
      <Regresar label="Regresar" />
      <View style={{ gap: 6 }}>
        <Titulo size={28}>Únete como profesionista</Titulo>
        <Txt lh={1.5} color={colors.mute}>
          Médicos, nutriólogos, fisioterapeutas y entrenadores certificados. Revisaremos tus documentos antes de que puedas recibir usuarios.
        </Txt>
      </View>

      <View style={{ gap: 16 }}>
        <Campo label="Nombre completo" value={nombre} onChangeText={setNombre} placeholder="Como aparece en tu cédula" autoComplete="name" error={errores.nombre} />
        <Campo label="Correo electrónico" value={correo} onChangeText={setCorreo} placeholder="tucorreo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errores.correo} />
        <Campo
          label="Contraseña"
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="Mínimo 8 caracteres"
          secureTextEntry={!ver}
          autoCapitalize="none"
          autoComplete="new-password"
          error={errores.contrasena}
          derecha={<BotonIcono icono={ver ? 'ojoCerrado' : 'ojo'} label={ver ? 'Ocultar contraseñas' : 'Mostrar contraseñas'} color={colors.mute} onPress={() => setVer(!ver)} />}
        />
        <Campo label="Confirma tu contraseña" value={confirmar} onChangeText={setConfirmar} placeholder="Repite tu contraseña" secureTextEntry={!ver} autoCapitalize="none" error={errores.confirmar} />

        <View style={{ gap: 8 }}>
          <Txt w="600" size={14} color={colors.text2}>Especialidad</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ESPECIALIDADES.map((x) => (
              <Chip key={x.id} label={x.titulo} activo={especialidad === x.id} onPress={() => setEspecialidad(x.id)} />
            ))}
          </View>
          {!!errores.especialidad && <Txt size={13} color={colors.warn}>{errores.especialidad}</Txt>}
        </View>
        <Campo label={`Número de ${documento.toLowerCase()}`} value={cedula} onChangeText={setCedula} placeholder="Ej. 12345678" error={errores.cedula} />
      </View>

      <View style={{ gap: 8 }}>
        <Casilla marcada={terminos} onCambio={setTerminos} error={!!errores.terminos} etiqueta="Acepto los Términos y el Aviso de privacidad">
          <Txt size={14} lh={1.5} color={colors.text2}>
            Acepto los{' '}
            <Txt size={14} w="600" color={colors.primaryLight} accessibilityRole="link" onPress={() => pendiente('Términos')}>Términos</Txt> y el{' '}
            <Txt size={14} w="600" color={colors.primaryLight} accessibilityRole="link" onPress={() => router.push('/privacidad')}>Aviso de privacidad</Txt>.
          </Txt>
        </Casilla>
        <Casilla marcada={confidencialidad} onCambio={setConfidencialidad} error={!!errores.confidencialidad} etiqueta="Me comprometo a tratar los datos de salud de mis usuarios con confidencialidad">
          <Txt size={14} lh={1.5} color={colors.text2}>
            Me comprometo a tratar los datos de salud de mis usuarios con confidencialidad y solo para su seguimiento.
          </Txt>
        </Casilla>
        {!!(errores.terminos || errores.confidencialidad) && <Txt size={13} color={colors.warn}>{errores.terminos ?? errores.confidencialidad}</Txt>}
      </View>

      <View style={{ gap: 14 }}>
        {!!errorServidor && <AvisoError texto={errorServidor} />}
        <Boton label="Crear cuenta profesional" onPress={crear} cargando={enviando} />
        <View style={styles.fila}>
          <Txt size={14} color={colors.mute}>¿Ya tienes cuenta?</Txt>
          <Pressable accessibilityRole="link" onPress={() => router.replace('/login')} style={styles.enlace}>
            <Txt w="600" size={14} color={colors.primaryLight}>Inicia sesión</Txt>
          </Pressable>
        </View>
      </View>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  enlace: { minHeight: 44, justifyContent: 'center' },
});
