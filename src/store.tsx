import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  Alimento,
  ANALISIS_AYER,
  COMIDAS_HOY,
  CUOTA_FATI_USADAS,
  ESTADISTICAS_DEMO,
  LugarId,
  Mensaje,
  Perfil,
  PERFIL_DEMO,
  PERFIL_VACIO,
  PESOS_INICIALES,
  PLANES,
  PlanId,
  RUTINA_HOY,
  TiempoComida,
  VERSION_AVISO,
} from '@/data/mock';
import { imc, PerfilFisico, resumen } from '@/logic/calculos';

export type Rol = 'usuario' | 'profesionista' | 'admin';
export type Sesion = { correo: string; rol: Rol };
export type Consentimiento = { version: string; fecha: string };

type Totales = { kcal: number; p: number; c: number; g: number };
type Calculo = ReturnType<typeof resumen>;

const COMIDAS_VACIAS: Record<TiempoComida, Alimento[]> = { desayuno: [], comida: [], cena: [], colacion: [] };

const EQUIPO: Record<LugarId, { nombre: string; equipo: string }> = {
  casa: { nombre: 'Fuerza en casa', equipo: 'sin equipo' },
  casaEquipo: { nombre: 'Fuerza en casa', equipo: 'equipo básico' },
  gimnasio: { nombre: 'Fuerza en gimnasio', equipo: 'máquinas y pesas' },
  parque: { nombre: 'Cardio y fuerza al aire libre', equipo: 'sin equipo' },
};

type Estado = {
  sesion: Sesion | null;
  consentimiento: Consentimiento | null;
  /** Entra con la usuaria de ejemplo (mientras no haya backend). */
  iniciarSesion: (correo: string) => void;
  /** Cuenta nueva: perfil vacío y consentimiento firmado (req_fun_01, req_fun_02). */
  registrar: (nombre: string, correo: string) => void;
  cerrarSesion: () => void;

  perfil: Perfil;
  perfilCompleto: boolean;
  actualizarPerfil: (cambios: Partial<Perfil>) => void;
  /** Al terminar el cuestionario: crea el primer registro de peso si no hay. */
  terminarCuestionario: () => void;
  calculo: Calculo;
  estadisticas: { rachaDias: number; entrenosTotales: number };
  rutina: typeof RUTINA_HOY;

  pesos: { fecha: string; kg: number }[];
  pesoActual: number;
  registrarPeso: (kg: number) => void;

  comidas: Record<TiempoComida, Alimento[]>;
  totales: Totales;
  analisisAyer: typeof ANALISIS_AYER | null;
  quitarAlimento: (tiempo: TiempoComida, id: string) => void;

  completados: string[];
  toggleEjercicio: (id: string) => void;

  plan: PlanId;
  cambiarPlan: (p: PlanId) => void;

  mensajes: Mensaje[];
  cuota: { usadas: number; limite: number };
  enviarAFati: (texto: string) => void;
};

const Ctx = createContext<Estado | null>(null);

/** Perfil completo = todo lo que el motor necesita para calcular. */
function esCompleto(p: Perfil) {
  return p.edad !== null && p.sexo !== null && p.alturaCm !== null && p.pesoInicialKg !== null && p.nivelActividad !== null && p.objetivo !== null;
}

function conversacionDemo(c: Calculo): Mensaje[] {
  return [
    { id: 'm1', de: 'usuario', texto: `¿Qué es el déficit calórico y por qué mi meta es de ${c.meta.toLocaleString('es-MX')}?` },
    {
      id: 'm2',
      de: 'fati',
      basadoEnCalculos: true,
      texto:
        `Tu cuerpo gasta cerca de ${c.gastoDiario.toLocaleString('es-MX')} kcal al día. Si comes un poco menos, usa tu energía guardada: eso es el déficit.\n\n` +
        `Tu meta de ${c.meta.toLocaleString('es-MX')} kcal deja un déficit de ${c.deficit} kcal. Es suficiente para avanzar entre ${c.ritmo.min} y ${c.ritmo.max} kg por semana sin pasar hambre.`,
    },
    { id: 'm3', de: 'usuario', texto: 'Me cuesta la sentadilla, ¿la puedo cambiar?' },
    {
      id: 'm4',
      de: 'fati',
      texto: '¡Claro! De tu rutina puedes hacer puente de glúteo o elevación de talones sentada. Trabajan piernas y no cargan tus rodillas.',
    },
  ];
}

function saludoFati(nombre: string): Mensaje[] {
  const primero = nombre.trim().split(' ')[0];
  return [
    {
      id: 'm0',
      de: 'fati',
      texto: `¡Hola${primero ? `, ${primero}` : ''}! Soy Fati. Puedo explicarte tu meta, tus comidas o tu rutina con palabras simples. ¿Por dónde empezamos?`,
    },
  ];
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [consentimiento, setConsentimiento] = useState<Consentimiento | null>(null);
  const [esDemo, setEsDemo] = useState(true);
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_DEMO);
  const [pesos, setPesos] = useState(PESOS_INICIALES);
  const [comidas, setComidas] = useState(COMIDAS_HOY);
  const [completados, setCompletados] = useState<string[]>([]);
  const [plan, setPlan] = useState<PlanId>('basico');
  const [usadas, setUsadas] = useState(CUOTA_FATI_USADAS);
  const [extra, setExtra] = useState<Mensaje[]>([]);

  const iniciarSesion = useCallback((correo: string) => {
    setSesion({ correo, rol: 'usuario' });
    setConsentimiento({ version: VERSION_AVISO, fecha: new Date().toISOString() });
    setEsDemo(true);
    setPerfil(PERFIL_DEMO);
    setPesos(PESOS_INICIALES);
    setComidas(COMIDAS_HOY);
    setCompletados([]);
    setPlan('basico');
    setUsadas(CUOTA_FATI_USADAS);
    setExtra([]);
  }, []);

  const registrar = useCallback((nombre: string, correo: string) => {
    setSesion({ correo, rol: 'usuario' });
    setConsentimiento({ version: VERSION_AVISO, fecha: new Date().toISOString() });
    setEsDemo(false);
    setPerfil({ ...PERFIL_VACIO, nombre });
    setPesos([]);
    setComidas(COMIDAS_VACIAS);
    setCompletados([]);
    setPlan('basico');
    setUsadas(0);
    setExtra([]);
  }, []);

  const cerrarSesion = useCallback(() => setSesion(null), []);

  const actualizarPerfil = useCallback((cambios: Partial<Perfil>) => setPerfil((p) => ({ ...p, ...cambios })), []);

  const terminarCuestionario = useCallback(() => {
    setPesos((p) => (p.length || perfil.pesoInicialKg === null ? p : [{ fecha: 'Inicio', kg: perfil.pesoInicialKg }]));
  }, [perfil.pesoInicialKg]);

  const registrarPeso = useCallback((kg: number) => {
    // Un registro por día: si ya hay uno de hoy, se reemplaza.
    setPesos((p) => (p.length && p[p.length - 1].fecha === 'Hoy' ? [...p.slice(0, -1), { fecha: 'Hoy', kg }] : [...p, { fecha: 'Hoy', kg }]));
  }, []);

  const quitarAlimento = useCallback((tiempo: TiempoComida, id: string) => {
    setComidas((c) => ({ ...c, [tiempo]: c[tiempo].filter((a) => a.id !== id) }));
  }, []);

  const toggleEjercicio = useCallback((id: string) => {
    setCompletados((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  }, []);

  const pesoActual = pesos.length ? pesos[pesos.length - 1].kg : (perfil.pesoInicialKg ?? 70);

  // Mientras el perfil está incompleto se usan valores neutros; las pestañas no se muestran hasta completarlo.
  const perfilFisico = useMemo<PerfilFisico>(
    () => ({
      edad: perfil.edad ?? 30,
      sexo: perfil.sexo ?? 'mujer',
      alturaCm: perfil.alturaCm ?? 165,
      pesoKg: pesoActual,
      nivelActividad: perfil.nivelActividad ?? 'sedentario',
      objetivo: perfil.objetivo ?? 'mantener',
      condiciones: perfil.condiciones,
    }),
    [perfil, pesoActual],
  );

  const calculo = useMemo(() => resumen(perfilFisico), [perfilFisico]);
  const limite = PLANES.find((p) => p.id === plan)!.cuotaFati;

  const enviarAFati = useCallback(
    (texto: string) => {
      const t = texto.trim();
      if (!t) return;
      const id = String(Date.now());
      // La cuota real se valida en el servidor (req_noFun_06); aquí solo se simula.
      if (usadas >= limite) {
        setExtra((m) => [
          ...m,
          { id: `${id}u`, de: 'usuario', texto: t },
          { id: `${id}f`, de: 'fati', texto: 'Ya usaste tus preguntas de este mes. Se renuevan el 1 de diciembre, o puedes subir a Fati Max o Pro para seguir platicando.' },
        ]);
        return;
      }
      setUsadas((u) => u + 1);
      setExtra((m) => [
        ...m,
        { id: `${id}u`, de: 'usuario', texto: t },
        { id: `${id}f`, de: 'fati', texto: 'Esta es una respuesta de ejemplo. Cuando exista el backend, Fati te contestará usando tus cálculos.' },
      ]);
    },
    [usadas, limite],
  );

  const value = useMemo<Estado>(() => {
    const todos = Object.values(comidas).flat();
    const totales = todos.reduce<Totales>((s, a) => ({ kcal: s.kcal + a.kcal, p: s.p + a.p, c: s.c + a.c, g: s.g + a.g }), { kcal: 0, p: 0, c: 0, g: 0 });
    const bajoImpacto = perfil.condiciones.length > 0 || imc(pesoActual, perfilFisico.alturaCm) >= 35;
    const nota = perfil.condiciones.includes('rodilla')
      ? 'Rutina sin saltos para cuidar tus rodillas, según tu perfil.'
      : bajoImpacto
        ? 'Rutina de bajo impacto adaptada a tu perfil.'
        : 'Rutina para empezar poco a poco; subirá de nivel según tu avance.';
    return {
      sesion,
      consentimiento,
      iniciarSesion,
      registrar,
      cerrarSesion,
      perfil,
      perfilCompleto: esCompleto(perfil),
      actualizarPerfil,
      terminarCuestionario,
      calculo,
      estadisticas: esDemo ? ESTADISTICAS_DEMO : { rachaDias: 0, entrenosTotales: 0 },
      rutina: {
        ...RUTINA_HOY,
        nombre: `${EQUIPO[perfil.lugar].nombre}${bajoImpacto ? ' · bajo impacto' : ''}`,
        equipo: EQUIPO[perfil.lugar].equipo,
        minutos: perfil.minutos,
        nota,
      },
      pesos,
      pesoActual,
      registrarPeso,
      comidas,
      totales,
      analisisAyer: esDemo ? ANALISIS_AYER : null,
      quitarAlimento,
      completados,
      toggleEjercicio,
      plan,
      cambiarPlan: setPlan,
      mensajes: [...(esDemo ? conversacionDemo(calculo) : saludoFati(perfil.nombre)), ...extra],
      cuota: { usadas, limite },
      enviarAFati,
    };
  }, [sesion, consentimiento, iniciarSesion, registrar, cerrarSesion, perfil, perfilFisico, actualizarPerfil, terminarCuestionario, calculo, esDemo, pesos, pesoActual, registrarPeso, comidas, quitarAlimento, completados, toggleEjercicio, plan, extra, usadas, limite, enviarAFati]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore debe usarse dentro de <StoreProvider>');
  return v;
}

export const kcal = (n: number) => Math.round(n).toLocaleString('es-MX');

/** Iniciales para el avatar: «Ana Rodríguez» → «AR». */
export const iniciales = (nombre: string) =>
  nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || '?';
