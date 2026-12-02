import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cargarTokens, cuandoExpire, fijarTokens, textoError } from '@/api/cliente';
import { auth, entrenamiento, fati, nutricion, salud } from '@/api/servicios';
import type {
  Alimento,
  Analisis,
  Calculo,
  ComidasDia,
  Cuota,
  Estadisticas,
  Medicion,
  Mensaje,
  Perfil,
  Plan,
  PlanId,
  RutinaHoy,
  Sesion,
  TiempoComida,
  Totales,
  Usuario,
} from '@/api/tipos';
import { fechaCorta } from '@/data/catalogos';

const PERFIL_VACIO: Perfil = {
  edad: null,
  sexo: null,
  alturaCm: null,
  pesoInicialKg: null,
  nivelActividad: null,
  objetivo: null,
  lugar: 'casa',
  minutos: 30,
  condiciones: [],
  condicionOtra: '',
  alimentos: [],
  alimentoOtro: '',
};

const COMIDAS_VACIAS: Record<TiempoComida, Alimento[]> = { desayuno: [], comida: [], cena: [], colacion: [] };
const TOTALES_VACIOS: Totales = { kcal: 0, p: 0, c: 0, g: 0 };

const esCompleto = (p: Perfil) =>
  [p.edad, p.sexo, p.alturaCm, p.pesoInicialKg, p.nivelActividad, p.objetivo].every((v) => v !== null);

type Estado = {
  /** false mientras se revisa si había una sesión guardada. */
  listo: boolean;
  usuario: Usuario | null;
  cargando: boolean;
  errorCarga: string | null;
  recargar: () => Promise<void>;

  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  registrar: (nombre: string, correo: string, contrasena: string, rol?: 'usuario' | 'profesionista') => Promise<void>;
  recuperar: (correo: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;

  perfil: Perfil;
  perfilCompleto: boolean;
  /** Cambia el borrador local del cuestionario (sin guardar). */
  actualizarPerfil: (cambios: Partial<Perfil>) => void;
  /** Guarda el perfil en el backend. */
  guardarPerfil: (cambios?: Partial<Perfil>) => Promise<void>;

  calculo: Calculo | null;
  pesos: { fecha: string; kg: number }[];
  pesoActual: number;
  registrarPeso: (kg: number) => Promise<void>;

  rutina: RutinaHoy | null;
  estadisticas: Estadisticas;
  toggleEjercicio: (id: string) => Promise<void>;

  comidas: Record<TiempoComida, Alimento[]>;
  totales: Totales;
  analisisAyer: Analisis | null;
  quitarAlimento: (id: string) => Promise<void>;

  planes: Plan[];
  plan: PlanId;
  cambiarPlan: (p: PlanId) => Promise<void>;

  mensajes: Mensaje[];
  cuota: Cuota | null;
  enviarAFati: (texto: string) => Promise<void>;
};

const Ctx = createContext<Estado | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [listo, setListo] = useState(false);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VACIO);
  const [perfilCompleto, setPerfilCompleto] = useState(false);
  const [calculo, setCalculo] = useState<Calculo | null>(null);
  const [mediciones, setMediciones] = useState<Medicion[]>([]);
  const [rutina, setRutina] = useState<RutinaHoy | null>(null);
  const [estadisticas, setEstadisticas] = useState<Estadisticas>({ rachaDias: 0, entrenosTotales: 0, entrenosSemana: 0 });
  const [dia, setDia] = useState<ComidasDia | null>(null);
  const [analisisAyer, setAnalisisAyer] = useState<Analisis | null>(null);
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [plan, setPlan] = useState<PlanId>('basico');
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [cuota, setCuota] = useState<Cuota | null>(null);

  const limpiar = useCallback(() => {
    setUsuario(null);
    setPerfil(PERFIL_VACIO);
    setPerfilCompleto(false);
    setCalculo(null);
    setMediciones([]);
    setRutina(null);
    setDia(null);
    setAnalisisAyer(null);
    setMensajes([]);
    setCuota(null);
    setPlan('basico');
  }, []);

  /** Trae todo lo que necesitan las pestañas. Lo que falle no tumba lo demás. */
  const cargarTodo = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const p = await salud.perfil();
      const { completo, ...resto } = p;
      setPerfil(resto);
      setPerfilCompleto(completo);
      const [planesR, suscripcionR, conversacionR] = await Promise.allSettled([fati.planes(), fati.suscripcion(), fati.conversacion()]);
      if (planesR.status === 'fulfilled') setPlanes(planesR.value);
      if (suscripcionR.status === 'fulfilled') {
        setPlan(suscripcionR.value.plan.id);
        setCuota(suscripcionR.value.cuota);
      }
      if (conversacionR.status === 'fulfilled') {
        setMensajes(conversacionR.value.mensajes);
        setCuota(conversacionR.value.cuota);
      }
      if (!completo) return;
      const [calc, med, rut, est, com, ana] = await Promise.allSettled([
        salud.calculo(),
        salud.mediciones(),
        entrenamiento.hoy(),
        entrenamiento.estadisticas(),
        nutricion.hoy(),
        nutricion.analisisAyer(),
      ]);
      if (calc.status === 'fulfilled') setCalculo(calc.value);
      if (med.status === 'fulfilled') setMediciones(med.value);
      if (rut.status === 'fulfilled') setRutina(rut.value);
      if (est.status === 'fulfilled') setEstadisticas(est.value);
      if (com.status === 'fulfilled') setDia(com.value);
      if (ana.status === 'fulfilled') setAnalisisAyer(ana.value);
      const fallo = [calc, med, rut, com].find((r) => r.status === 'rejected');
      if (fallo && fallo.status === 'rejected') setErrorCarga(textoError(fallo.reason));
    } catch (e) {
      setErrorCarga(textoError(e));
    } finally {
      setCargando(false);
    }
  }, []);

  // Al abrir la app: si hay una sesión guardada, se recupera.
  useEffect(() => {
    cuandoExpire(limpiar);
    (async () => {
      try {
        if (await cargarTokens()) {
          const yo = await auth.yo();
          setUsuario(yo);
          // Admin y profesionista no tienen perfil de salud: su panel carga sus propios datos.
          if (yo.rol === 'usuario') await cargarTodo();
        }
      } catch {
        await fijarTokens(null);
        limpiar();
      } finally {
        setListo(true);
      }
    })();
  }, [cargarTodo, limpiar]);

  const entrar = useCallback(
    async (s: Sesion) => {
      await fijarTokens({ tokenAcceso: s.tokenAcceso, tokenRefresco: s.tokenRefresco });
      setUsuario(s.usuario);
      if (s.usuario.rol === 'usuario') await cargarTodo();
    },
    [cargarTodo],
  );

  const iniciarSesion = useCallback(async (correo: string, contrasena: string) => entrar(await auth.login(correo, contrasena)), [entrar]);

  const registrar = useCallback(
    async (nombre: string, correo: string, contrasena: string, rol: 'usuario' | 'profesionista' = 'usuario') =>
      entrar(await auth.registro({ nombre, correo, contrasena, rol })),
    [entrar],
  );

  const recuperar = useCallback(async (correo: string) => {
    await auth.recuperar(correo);
  }, []);

  const cerrarSesion = useCallback(async () => {
    await auth.logout().catch(() => undefined);
    await fijarTokens(null);
    limpiar();
  }, [limpiar]);

  const actualizarPerfil = useCallback((cambios: Partial<Perfil>) => setPerfil((p) => ({ ...p, ...cambios })), []);

  const guardarPerfil = useCallback(
    async (cambios?: Partial<Perfil>) => {
      const enviar = cambios ?? perfil;
      // Solo se mandan los campos con valor; el backend guarda por pasos.
      const cuerpo = Object.fromEntries(Object.entries(enviar).filter(([, v]) => v !== null && v !== undefined)) as Partial<Perfil>;
      const { completo, ...resto } = await salud.guardarPerfil(cuerpo);
      setPerfil(resto);
      setPerfilCompleto(completo);
    },
    [perfil],
  );

  const registrarPeso = useCallback(async (kg: number) => {
    const r = await salud.registrarPeso(kg);
    setMediciones(r.mediciones);
    if (r.calculo) setCalculo(r.calculo);
  }, []);

  const toggleEjercicio = useCallback(async (id: string) => {
    const r = await entrenamiento.alternar(id);
    setRutina(r);
    if (r.completada) entrenamiento.estadisticas().then(setEstadisticas).catch(() => undefined);
  }, []);

  const quitarAlimento = useCallback(async (id: string) => {
    setDia(await nutricion.quitar(id));
  }, []);

  const cambiarPlan = useCallback(async (p: PlanId) => {
    const r = await fati.cambiarPlan(p);
    setPlan(p);
    setCuota(r.cuota);
  }, []);

  const enviarAFati = useCallback(async (texto: string) => {
    const t = texto.trim();
    if (!t) return;
    const r = await fati.enviar(t);
    // El saludo inicial no se guarda en el servidor; se quita al llegar la primera respuesta real.
    setMensajes((m) => [...m.filter((x) => x.id !== 'saludo'), ...r.mensajes]);
    setCuota(r.cuota);
  }, []);

  const value = useMemo<Estado>(() => {
    const pesos = mediciones.map((m) => ({ fecha: fechaCorta(m.fecha), kg: m.pesoKg }));
    return {
      listo,
      usuario,
      cargando,
      errorCarga,
      recargar: cargarTodo,
      iniciarSesion,
      registrar,
      recuperar,
      cerrarSesion,
      perfil,
      perfilCompleto: perfilCompleto && esCompleto(perfil),
      actualizarPerfil,
      guardarPerfil,
      calculo,
      pesos,
      pesoActual: pesos.length ? pesos[pesos.length - 1].kg : (perfil.pesoInicialKg ?? 0),
      registrarPeso,
      rutina,
      estadisticas,
      toggleEjercicio,
      comidas: dia?.comidas ?? COMIDAS_VACIAS,
      totales: dia?.totales ?? TOTALES_VACIOS,
      analisisAyer,
      quitarAlimento,
      planes,
      plan,
      cambiarPlan,
      mensajes,
      cuota,
      enviarAFati,
    };
  }, [listo, usuario, cargando, errorCarga, cargarTodo, iniciarSesion, registrar, recuperar, cerrarSesion, perfil, perfilCompleto, actualizarPerfil, guardarPerfil, calculo, mediciones, registrarPeso, rutina, estadisticas, toggleEjercicio, dia, analisisAyer, quitarAlimento, planes, plan, cambiarPlan, mensajes, cuota, enviarAFati]);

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
