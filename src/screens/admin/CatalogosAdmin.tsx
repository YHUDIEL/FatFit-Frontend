import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { colors } from '@/theme';
import { textoError } from '@/api/cliente';
import { admin } from '@/api/servicios';
import type { AlimentoCatalogo, EjercicioCatalogo } from '@/api/tipos';
import { CONDICIONES } from '@/data/catalogos';
import { BotonChico, celda, Entrada, EstadoCarga, Fila, Insignia, SeccionAdmin, Tabla, useCarga } from '@/components/panel/comun';
import { AvisoError, Boton, Chip, Tarjeta, Txt } from '@/components/ui';

type Pestana = 'ejercicios' | 'alimentos';

/** req_fun_74 y req_fun_75: catálogos de ejercicios y alimentos locales. */
export default function CatalogosAdmin() {
  const [pestana, setPestana] = useState<Pestana>('ejercicios');
  return (
    <SeccionAdmin titulo="Catálogos" detalle="Lo que el motor usa para armar rutinas y analizar comidas. Desactivar algo lo saca de las recomendaciones.">
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="Ejercicios" activo={pestana === 'ejercicios'} onPress={() => setPestana('ejercicios')} />
        <Chip label="Alimentos" activo={pestana === 'alimentos'} onPress={() => setPestana('alimentos')} />
      </View>
      {pestana === 'ejercicios' ? <Ejercicios /> : <Alimentos />}
    </SeccionAdmin>
  );
}

const nombreCondicion = (c: string) => CONDICIONES.find((x) => x.id === c)?.titulo.toLowerCase() ?? c;
const legible = (s: string) => s.replace(/_/g, ' ');

// ---------- Ejercicios ----------

const COL_EJ = [
  { titulo: 'Ejercicio', flex: 2.2 },
  { titulo: 'Tipo', flex: 1 },
  { titulo: 'Equipo', flex: 1 },
  { titulo: 'Nivel', ancho: 60 },
  { titulo: 'No recomendado con', flex: 1.6 },
  { titulo: 'Estado', ancho: 190 },
];

function Ejercicios() {
  const { datos, setDatos, cargando, error, recargar } = useCarga(admin.ejercicios);
  const [filtro, setFiltro] = useState('');
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string>();

  const visibles = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    return (datos ?? []).filter((e) => !q || e.nombre.toLowerCase().includes(q));
  }, [datos, filtro]);

  const alternar = async (e: EjercicioCatalogo) => {
    setOcupado(e.id);
    setErrorAccion(undefined);
    try {
      const nuevo = await admin.actualizarEjercicio(e.id, { activo: !e.activo });
      setDatos((l) => l?.map((x) => (x.id === e.id ? { ...x, ...nuevo } : x)) ?? null);
    } catch (err) {
      setErrorAccion(textoError(err));
    } finally {
      setOcupado(null);
    }
  };

  if (!datos) return <EstadoCarga cargando={cargando} error={error} recargar={recargar} />;

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Entrada accessibilityLabel="Filtrar ejercicios" value={filtro} onChangeText={setFiltro} placeholder="Filtrar por nombre" style={{ width: 320 }} />
        <Txt size={14} color={colors.mute}>
          {datos.length} ejercicios · {datos.filter((e) => e.activo).length} activos
        </Txt>
      </View>
      {!!errorAccion && <AvisoError texto={errorAccion} />}
      <Tabla columnas={COL_EJ}>
        {visibles.map((e) => (
          <Fila key={e.id} apagada={!e.activo}>
            <View style={celda(COL_EJ[0])}>
              <Txt w="600" numberOfLines={1}>{e.nombre}</Txt>
              <Txt size={13} color={colors.mute}>{e.dosis} · impacto {e.impacto}</Txt>
            </View>
            <Txt color={colors.text2} style={celda(COL_EJ[1])}>{legible(e.tipo)}</Txt>
            <Txt color={colors.text2} style={celda(COL_EJ[2])}>{legible(e.equipo)}</Txt>
            <Txt color={colors.text2} style={celda(COL_EJ[3])}>{e.nivel}</Txt>
            <Txt size={13} color={colors.text2} style={celda(COL_EJ[4])}>
              {e.contraindicaciones.length ? e.contraindicaciones.map(nombreCondicion).join(', ') : '—'}
            </Txt>
            <View style={[celda(COL_EJ[5]), { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
              <Insignia texto={e.activo ? 'Activo' : 'Inactivo'} tono={e.activo ? 'ok' : 'neutro'} />
              <BotonChico label={e.activo ? 'Desactivar' : 'Activar'} tono={e.activo ? 'peligro' : 'normal'} cargando={ocupado === e.id} onPress={() => alternar(e)} />
            </View>
          </Fila>
        ))}
      </Tabla>
    </>
  );
}

// ---------- Alimentos ----------

const COL_AL = [
  { titulo: 'Alimento', flex: 2.2 },
  { titulo: 'Porción', flex: 1.2 },
  { titulo: 'kcal', ancho: 70 },
  { titulo: 'P / C / G (g)', ancho: 130 },
  { titulo: 'Origen', ancho: 120 },
  { titulo: 'Estado', ancho: 190 },
];

function Alimentos() {
  const [texto, setTexto] = useState('');
  const [buscar, setBuscar] = useState('');
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string>();
  const [formulario, setFormulario] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setBuscar(texto.trim()), 350);
    return () => clearTimeout(t);
  }, [texto]);

  const pedir = useCallback(() => admin.alimentos(buscar || undefined), [buscar]);
  const { datos, setDatos, cargando, error, recargar } = useCarga(pedir);

  const alternar = async (a: AlimentoCatalogo) => {
    setOcupado(a.id);
    setErrorAccion(undefined);
    try {
      const nuevo = await admin.actualizarAlimento(a.id, { activo: !a.activo });
      setDatos((l) => l?.map((x) => (x.id === a.id ? { ...x, ...nuevo } : x)) ?? null);
    } catch (err) {
      setErrorAccion(textoError(err));
    } finally {
      setOcupado(null);
    }
  };

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <Entrada accessibilityLabel="Buscar alimentos" value={texto} onChangeText={setTexto} placeholder="Buscar alimento" style={{ width: 320 }} />
        <BotonChico label={formulario ? 'Cerrar formulario' : '+ Agregar alimento'} tono={formulario ? 'normal' : 'primario'} onPress={() => setFormulario(!formulario)} />
      </View>

      {formulario && (
        <NuevoAlimento
          alCrear={(a) => {
            setDatos((l) => [a, ...(l ?? [])]);
            setFormulario(false);
          }}
        />
      )}

      {!!errorAccion && <AvisoError texto={errorAccion} />}

      {!datos ? (
        <EstadoCarga cargando={cargando} error={error} recargar={recargar} />
      ) : datos.length === 0 ? (
        <Txt color={colors.mute}>No hay alimentos con esa búsqueda.</Txt>
      ) : (
        <Tabla columnas={COL_AL}>
          {datos.map((a) => (
            <Fila key={a.id} apagada={!a.activo}>
              <View style={celda(COL_AL[0])}>
                <Txt w="600" numberOfLines={1}>{a.nombre}</Txt>
                <Txt size={13} color={colors.mute}>{legible(a.categoria)}{a.marca ? ` · ${a.marca}` : ''}</Txt>
              </View>
              <Txt color={colors.text2} style={celda(COL_AL[1])}>{a.porcion}</Txt>
              <Txt w="600" style={celda(COL_AL[2])}>{Math.round(a.kcal)}</Txt>
              <Txt size={13} color={colors.text2} style={celda(COL_AL[3])}>{a.p} / {a.c} / {a.g}</Txt>
              <View style={celda(COL_AL[4])}>
                <Insignia texto={a.origen === 'local' ? 'Propio' : 'Open Food Facts'} tono={a.origen === 'local' ? 'morado' : 'neutro'} />
              </View>
              <View style={[celda(COL_AL[5]), { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                <Insignia texto={a.activo ? 'Activo' : 'Inactivo'} tono={a.activo ? 'ok' : 'neutro'} />
                <BotonChico label={a.activo ? 'Desactivar' : 'Activar'} tono={a.activo ? 'peligro' : 'normal'} cargando={ocupado === a.id} onPress={() => alternar(a)} />
              </View>
            </Fila>
          ))}
        </Tabla>
      )}
    </>
  );
}

function NuevoAlimento({ alCrear }: { alCrear: (a: AlimentoCatalogo) => void }) {
  const [f, setF] = useState({ nombre: '', categoria: '', porcion: '', kcal: '', p: '', c: '', g: '' });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string>();
  const campo = (k: keyof typeof f) => (t: string) => setF((x) => ({ ...x, [k]: t }));
  const num = (s: string) => Number(s.replace(',', '.'));

  const crear = async () => {
    if (f.nombre.trim().length < 2) return setError('Escribe el nombre del alimento.');
    if (!f.porcion.trim()) return setError('Escribe la porción (por ejemplo, «1 taza» o «100 g»).');
    const valores = [f.kcal, f.p, f.c, f.g].map(num);
    if (valores.some((v) => Number.isNaN(v) || v < 0) || [f.kcal, f.p, f.c, f.g].some((s) => s.trim() === '')) {
      return setError('Calorías y macronutrientes deben ser números, 0 o mayores.');
    }
    setGuardando(true);
    setError(undefined);
    try {
      alCrear(
        await admin.crearAlimento({
          nombre: f.nombre.trim(),
          categoria: f.categoria.trim() || 'otros',
          porcion: f.porcion.trim(),
          kcal: valores[0],
          p: valores[1],
          c: valores[2],
          g: valores[3],
        }),
      );
    } catch (e) {
      setError(textoError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Tarjeta style={{ gap: 14 }}>
      <Txt w="700" size={17}>Nuevo alimento local</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Entrada accessibilityLabel="Nombre" placeholder="Nombre (ej. Chilaquiles verdes)" value={f.nombre} onChangeText={campo('nombre')} style={{ flexGrow: 2, flexBasis: 260 }} />
        <Entrada accessibilityLabel="Categoría" placeholder="Categoría (ej. antojitos)" value={f.categoria} onChangeText={campo('categoria')} style={{ flexGrow: 1, flexBasis: 180 }} />
        <Entrada accessibilityLabel="Porción" placeholder="Porción (ej. 1 plato)" value={f.porcion} onChangeText={campo('porcion')} style={{ flexGrow: 1, flexBasis: 180 }} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Entrada accessibilityLabel="Calorías por porción" placeholder="kcal" value={f.kcal} onChangeText={campo('kcal')} keyboardType="decimal-pad" style={{ width: 120 }} />
        <Entrada accessibilityLabel="Proteína en gramos" placeholder="Proteína (g)" value={f.p} onChangeText={campo('p')} keyboardType="decimal-pad" style={{ width: 140 }} />
        <Entrada accessibilityLabel="Carbohidratos en gramos" placeholder="Carbos (g)" value={f.c} onChangeText={campo('c')} keyboardType="decimal-pad" style={{ width: 140 }} />
        <Entrada accessibilityLabel="Grasa en gramos" placeholder="Grasa (g)" value={f.g} onChangeText={campo('g')} keyboardType="decimal-pad" style={{ width: 140 }} />
      </View>
      {!!error && <AvisoError texto={error} />}
      <Boton label="Guardar alimento" alto={46} onPress={crear} cargando={guardando} style={{ alignSelf: 'flex-start', minWidth: 220 }} />
    </Tarjeta>
  );
}
