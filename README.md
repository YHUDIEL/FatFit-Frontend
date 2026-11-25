# FatFit — Frontend

App móvil y web de FatFit (React Native + Expo, un solo código para iOS, Android y web).
FatFit registra los datos de salud y hábitos del usuario, calcula su meta diaria y le da rutinas y recomendaciones personalizadas, con apoyo del asistente **Fati** y, en el plan Pro, de un profesionista verificado.

## Stack

- Expo SDK 58 · React Native 0.88 · React 19 · TypeScript estricto
- Expo Router (rutas por archivos en `src/app/`)
- `react-native-svg` para íconos y gráficas · fuente Inter

## Inicio rápido

```bash
npm install
npm run web      # navegador
npm start        # QR para Expo Go
```

Guía completa (VS Code, terminal, celular, GitHub y problemas comunes): **[COMO_CORRER.md](COMO_CORRER.md)**.

## Estado

| Parte | Estado |
|---|---|
| Bienvenida, perfil inicial, Inicio, Comida, Entrenar, Fati, Perfil, Planes | Construidas con datos de ejemplo |
| Paneles del profesionista y del administrador | Rutas creadas, pantallas pendientes |
| Conexión con el backend (Supabase), pagos y notificaciones | Pendiente |

Los datos de ejemplo viven en `src/data/mock.ts`, el único archivo a sustituir cuando exista el backend.
