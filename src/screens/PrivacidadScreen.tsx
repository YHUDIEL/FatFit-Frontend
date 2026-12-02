import React from 'react';
import { View } from 'react-native';
import { colors } from '@/theme';
import { VERSION_AVISO } from '@/data/catalogos';
import { Pantalla, Regresar, Tarjeta, Titulo, Txt } from '@/components/ui';

/**
 * Aviso de privacidad (req_noFun_12, req_noFun_13).
 * BORRADOR con fines escolares: los datos entre corchetes y el texto final
 * deben revisarse con un asesor legal antes de publicar la app.
 */
const SECCIONES: { titulo: string; texto: string }[] = [
  {
    titulo: 'Quién es responsable',
    texto: '[NOMBRE DEL RESPONSABLE], con domicilio en [DOMICILIO], es responsable del tratamiento de tus datos personales.',
  },
  {
    titulo: 'Qué datos usamos',
    texto:
      'Datos de identificación (nombre y correo) y datos de salud, que son datos sensibles: edad, sexo, peso, altura, medidas, condiciones de salud, nivel de actividad, alimentación y, si tú lo decides, fotos de progreso.',
  },
  {
    titulo: 'Para qué los usamos',
    texto:
      'Para calcular tu meta diaria, armar tu rutina, analizar tu alimentación, mostrar tu progreso y, si contratas el plan Pro, compartir con tu profesionista solo lo que tú autorices.',
  },
  {
    titulo: 'Tu consentimiento',
    texto:
      'Tratamos tus datos de salud solo con tu consentimiento expreso, que das al crear tu cuenta. Puedes retirarlo en cualquier momento; sin él no podemos calcular tu plan.',
  },
  {
    titulo: 'Con quién los compartimos',
    texto:
      'Con el profesionista que elijas, solo con tu autorización y por categorías. Al asistente Fati solo le enviamos resultados ya calculados, sin tu nombre, correo ni fotos. No vendemos tus datos.',
  },
  {
    titulo: 'Cómo los protegemos',
    texto: 'Tus datos de salud y fotos se guardan cifrados. Cada acceso de un profesionista queda registrado y puedes consultarlo.',
  },
  {
    titulo: 'Tus derechos (ARCO)',
    texto:
      'Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos desde la app o escribiendo a [CORREO DE CONTACTO]. Al eliminar tu cuenta borramos todos tus datos.',
  },
];

export default function PrivacidadScreen() {
  return (
    <Pantalla>
      <Regresar />
      <View style={{ gap: 6 }}>
        <Titulo size={28}>Aviso de privacidad</Titulo>
        <Txt size={13} color={colors.mute}>Versión {VERSION_AVISO} · borrador</Txt>
      </View>
      {SECCIONES.map((s) => (
        <Tarjeta key={s.titulo} style={{ gap: 6 }}>
          <Txt w="700" size={16}>{s.titulo}</Txt>
          <Txt size={14} lh={1.55} color={colors.text2}>{s.texto}</Txt>
        </Tarjeta>
      ))}
      <Txt size={12} lh={1.5} color={colors.mute2}>FatFit no sustituye la atención médica.</Txt>
    </Pantalla>
  );
}
