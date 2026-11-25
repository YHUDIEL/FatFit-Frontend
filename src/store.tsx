import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  COMIDAS_HOY,
  CUOTA_FATI_USADAS,
  LugarId,
  Mensaje,
  PESOS_INICIALES,
  PLANES,
  PlanId,
  TiempoComida,
  USUARIO,
  Alimento,
} from '@/data/mock';
import { PerfilFisico, resumen } from '@/logic/calculos';

type Totales = { kcal: number; p: number; c: number; g: number };

type Estado = {
  usuario: typeof USUARIO;
  perfil: PerfilFisico;
  calculo: ReturnType<typeof resumen>;

  lugar: LugarId;
  setLugar: (l: LugarId) => void;
  minutos: number;
  setMinutos: (m: number) => void;

  pesos: { fecha: string; kg: number }[];
  pesoActual: number;
  registrarPeso: (kg: number) => void;

  comidas: Record<TiempoComida, Alimento[]>;
  totales: Totales;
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

const MENSAJES_INICIALES = (c: ReturnType<typeof resumen>): Mensaje[] => [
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

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lugar, setLugar] = useState<LugarId>(USUARIO.lugar);
  const [minutos, setMinutos] = useState(USUARIO.minutos);
  const [pesos, setPesos] = useState(PESOS_INICIALES);
  const [comidas, setComidas] = useState(COMIDAS_HOY);
  const [completados, setCompletados] = useState<string[]>([]);
  const [plan, setPlan] = useState<PlanId>(USUARIO.plan);
  const [usadas, setUsadas] = useState(CUOTA_FATI_USADAS);
  const [extra, setExtra] = useState<Mensaje[]>([]);

  const pesoActual = pesos[pesos.length - 1].kg;

  const perfil = useMemo<PerfilFisico>(
    () => ({
      edad: USUARIO.edad,
      sexo: USUARIO.sexo,
      alturaCm: USUARIO.alturaCm,
      pesoKg: pesoActual,
      nivelActividad: USUARIO.nivelActividad,
      objetivo: USUARIO.objetivo,
      condiciones: USUARIO.condiciones,
    }),
    [pesoActual],
  );

  const calculo = useMemo(() => resumen(perfil), [perfil]);
  const limite = PLANES.find((p) => p.id === plan)!.cuotaFati;

  const registrarPeso = useCallback((kg: number) => {
    // Un registro por día: si ya hay uno de hoy, se reemplaza.
    setPesos((p) => (p[p.length - 1].fecha === 'Hoy' ? [...p.slice(0, -1), { fecha: 'Hoy', kg }] : [...p, { fecha: 'Hoy', kg }]));
  }, []);

  const quitarAlimento = useCallback((tiempo: TiempoComida, id: string) => {
    setComidas((c) => ({ ...c, [tiempo]: c[tiempo].filter((a) => a.id !== id) }));
  }, []);

  const toggleEjercicio = useCallback((id: string) => {
    setCompletados((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  }, []);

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
    return {
      usuario: USUARIO,
      perfil,
      calculo,
      lugar,
      setLugar,
      minutos,
      setMinutos,
      pesos,
      pesoActual,
      registrarPeso,
      comidas,
      totales,
      quitarAlimento,
      completados,
      toggleEjercicio,
      plan,
      cambiarPlan: setPlan,
      mensajes: [...MENSAJES_INICIALES(calculo), ...extra],
      cuota: { usadas, limite },
      enviarAFati,
    };
  }, [perfil, calculo, lugar, minutos, pesos, pesoActual, registrarPeso, comidas, quitarAlimento, completados, toggleEjercicio, plan, extra, usadas, limite, enviarAFati]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore debe usarse dentro de <StoreProvider>');
  return v;
}

export const kcal = (n: number) => Math.round(n).toLocaleString('es-MX');
