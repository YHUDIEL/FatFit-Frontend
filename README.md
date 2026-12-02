# FatFit — Frontend

App móvil y web de FatFit (React Native + Expo, un solo código para iOS, Android y web).
FatFit registra los datos de salud y hábitos del usuario, calcula su meta diaria y le da rutinas y recomendaciones personalizadas, con apoyo del asistente **Fati** y, en el plan Pro, de un profesionista verificado.

## Stack

- Expo SDK 58 · React Native 0.88 · React 19 · TypeScript estricto
- Expo Router (rutas por archivos en `src/app/`)
- `react-native-svg` para íconos y gráficas · fuente Inter
- `expo-secure-store` para guardar la sesión en el celular
- Backend: [FatFit-Backend](https://github.com/Uriel26-alt/FatFit-Backend-) (NestJS + PostgreSQL), consumido por su gateway en `http://localhost:3000/api`

## Inicio rápido

1. Levanta el backend (en su carpeta): `docker compose up -d --build`
2. En esta carpeta:

```bash
npm install
npm run web      # navegador
npm start        # QR para Expo Go
```

En el celular la app busca el backend en la IP de la computadora que corre Expo (puerto 3000). Para otra dirección, copia `.env.example` a `.env.local` y define `EXPO_PUBLIC_API_URL`.

## Estructura

```
src/
├── api/          cliente HTTP (token, renovación, errores) y llamadas a cada microservicio
├── app/          rutas de Expo Router
├── screens/      pantallas
├── components/   componentes de interfaz
├── data/         catálogos y textos de la interfaz
├── store.tsx     estado global conectado al backend
└── theme.ts      colores y fuentes
```

## Estado

| Parte | Estado |
|---|---|
| Registro con consentimiento, login, recuperar contraseña, cerrar sesión | Conectado al backend |
| Cuestionario, resultados, Inicio, Comida, Entrenar, Fati, Perfil, Planes | Conectado al backend |
| Buscar y agregar alimentos, escáner de código de barras | Pendiente |
| Panel del administrador (`/admin`, solo PC y rol admin): resumen, usuarios, planes, configuración y catálogos | Conectado al backend |
| Verificación de profesionistas | Lista de profesionistas; aprobar o rechazar espera al backend |
| Panel del profesionista (`/profesionista`, solo PC): mis usuarios, detalle, recomendaciones, mensajes y perfil profesional; registro en `/registro-profesionista` | Hecho; usa datos de ejemplo hasta que exista `/api/profesionistas` en el backend |
| Pagos reales y notificaciones | Pendiente |
