# Spiro — Contexto del Proyecto

## Actividad académica
**Materia:** Programación de Aplicaciones Wearables  
**Actividad:** 5 — App wearable en React Native + Expo  
**Entrega:** Código fuente + documento técnico Word  

---

## App elegida
**Spiro** — Guía de respiración para wearables  
**Stack:** React Native 0.76 + Expo SDK 52  
**Tema visual:** Claro/zen (crema, verde salvia, azul-verde) alineado al logo de la marca.  
**Backend:** Ninguno. Todos los datos se guardan localmente en el dispositivo (AsyncStorage).

---

## Estructura de archivos

```
spiro/
├── App.js                          # Navegación (4 pantallas en un Stack)
├── app.json                        # Config Expo (bundle: com.spiro.app)
├── eas.json                        # Config APK (profile: preview → buildType: apk)
├── package.json                    # Dependencias
├── babel.config.js
├── assets/                         # icon.png y splash.png
└── src/
    ├── theme/colors.js             # Paleta clara + degradados por modo
    ├── utils/
    │   ├── breathingPatterns.js    # Modos, secuencia de fases (3-4), duraciones
    │   └── storage.js              # Sesiones, ajustes, racha y datos semanales
    ├── components/
    │   ├── WearableFrame.js        # Marco circular que simula smartwatch (tema claro)
    │   ├── BreathingCircle.js      # Círculo con degradado + anillo de progreso + cuenta
    │   ├── ModeCard.js             # Tarjeta de selección de modo
    │   └── WeeklyChart.js          # Gráfica de barras de los últimos 7 días
    └── screens/
        ├── HomeScreen.js           # Saludo + racha + modos + accesos
        ├── BreathingScreen.js      # Duración, preparación 3-2-1, fases, pausa/reanudar
        ├── HistoryScreen.js        # Racha + gráfica semanal + lista + borrar
        └── SettingsScreen.js       # Háptica on/off + duración por defecto + acerca de
```

---

## Modos de respiración

| Modo | Técnica | Patrón (s) |
|------|---------|------------|
| Relajación 🌊 | 4-7-8 (Dr. Andrew Weil) | inhala 4 · retén 7 · exhala 8 |
| Energía ⚡ | Respiración rápida | inhala 2 · exhala 2 |
| Sueño 🌙 | Box breathing 4-4-4-4 | inhala 4 · retén 4 · exhala 4 · retén 4 |

---

## Funciones / apartados (supera el requisito de 4-6)

| # | Función | Archivo |
|---|---------|---------|
| 1 | Seleccionar modo | HomeScreen.js → `handleSelectMode()` |
| 2 | Elegir duración (1/2/3/5 min) | BreathingScreen.js → chips de `SESSION_DURATIONS` |
| 3 | Preparación 3-2-1 | BreathingScreen.js → `handleStart()` |
| 4 | Ejercicio con fases + anillo | BreathingScreen.js → `runPhase()` + BreathingCircle |
| 5 | Vibración háptica | BreathingScreen.js → `vibrate()` + expo-haptics |
| 6 | Pausar / reanudar / detener | BreathingScreen.js → `handlePause/Resume/Stop()` |
| 7 | Guardar sesión | storage.js → `saveSession()` |
| 8 | Racha de días | storage.js → `getStreak()` |
| 9 | Gráfica semanal | storage.js → `getWeeklyData()` + WeeklyChart |
| 10 | Ver / borrar historial | HistoryScreen.js |
| 11 | Ajustes (háptica, duración) | SettingsScreen.js → `getSettings/saveSettings()` |

---

## Dependencias clave

```json
"expo": "~52.0.0"
"expo-haptics": "~14.0.0"
"react-native": "0.76.5"
"@react-navigation/native": "^6.1.17"
"@react-navigation/native-stack": "^6.10.0"
"react-native-screens": "~4.4.0"
"react-native-safe-area-context": "4.12.0"
"react-native-svg": "15.8.0"
"@react-native-async-storage/async-storage": "1.23.1"
```

> Nota: no se agregaron dependencias nuevas. El anillo de progreso y los degradados
> usan `react-native-svg`, que ya estaba en el proyecto.

---

## Comandos esenciales

```bash
# Instalar
npm install

# Correr en desarrollo
npx expo start

# Generar APK
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

---

## Pendientes del alumno

- [x] Agregar `icon.png` y `splash.png` en `/assets`
- [ ] Correr `npm install` y probar con Expo Go
- [ ] Tomar capturas de pantalla y pegarlas en el Word
- [ ] Escribir conclusiones individuales (mínimo ½ cuartilla c/u)
- [ ] Hacer portada manual del documento
- [ ] Generar el APK siguiendo `GUIA_APK.md` y pegar capturas en el Word
