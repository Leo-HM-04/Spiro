# ZenWatch 🌬️

Aplicación wearable de respiración guiada desarrollada con **React Native + Expo**.

## 📋 Descripción

ZenWatch es una app de mindfulness pensada para smartwatches. Guía al usuario en ejercicios de respiración con tres modos distintos (relajación, energía y sueño), registra cada sesión en el historial y entrega retroalimentación háptica sincronizada con cada fase del ejercicio.

## 🎯 Funciones implementadas

| # | Función | Descripción |
|---|---------|-------------|
| 1 | **Seleccionar modo** | Elige entre Relajación (4-7-8), Energía o Sueño (4-4-4-4). |
| 2 | **Iniciar ejercicio** | Animación de respiración guiada con cuenta regresiva. |
| 3 | **Vibración háptica** | Pulsos sincronizados con cada fase (inhalar / retener / exhalar). |
| 4 | **Guardar sesión** | Persiste fecha, duración, modo y ciclos en AsyncStorage. |
| 5 | **Racha de días** | Días consecutivos practicando + récord histórico (mejor racha). |
| 6 | **Objetivo diario** | Meta de minutos por día con anillo de progreso en el inicio. |
| 7 | **Sonidos ambientales** | Lluvia, mar, bosque, fogata, piano, cuencos para acompañar la sesión. |
| 8 | **Recordatorio diario** | Notificación local a la hora elegida para invitarte a respirar. |
| 9 | **Logros** | Insignias que se desbloquean con tu progreso. |
| 10 | **Reporte PDF semanal** | Genera, previsualiza y comparte un PDF con tus estadísticas. |
| 11 | **Historial e historial borrable** | Lista de sesiones con estadísticas y opción de limpiar. |
| 12 | **Diseño responsivo** | La interfaz se escala a distintos tamaños de pantalla. |

> ⚠️ **Sonidos:** la carpeta `assets/sounds/` incluye placeholders silenciosos.
> Para escuchar audio real, reemplaza cada archivo por una pista libre de derechos
> conservando el mismo nombre. Guía completa y recomendaciones de descarga en
> [`assets/sounds/README.md`](./assets/sounds/README.md).

## 📁 Estructura del proyecto

```
zenwatch/
├── App.js                          # Punto de entrada + navegación
├── app.json                        # Configuración de Expo
├── eas.json                        # Configuración de EAS Build
├── package.json
├── babel.config.js
├── assets/                         # Íconos y splash
├── assets/sounds/                  # Sonidos ambientales (placeholders + README)
└── src/
    ├── screens/
    │   ├── HomeScreen.js           # Inicio: objetivo diario, racha, modos
    │   ├── BreathingScreen.js      # Ejercicio en curso + sonido ambiental
    │   ├── HistoryScreen.js        # Progreso, logros y reporte PDF
    │   ├── SoundsScreen.js         # Biblioteca de sonidos ambientales
    │   └── SettingsScreen.js       # Ajustes, objetivo, recordatorio, sonido
    ├── components/
    │   ├── WearableFrame.js        # Marco circular del smartwatch (responsivo)
    │   ├── BreathingCircle.js      # Círculo animado
    │   ├── ModeCard.js             # Tarjeta de modo
    │   ├── WeeklyChart.js          # Gráfica semanal de barras
    │   ├── GoalRing.js             # Anillo de progreso del objetivo diario
    │   └── AchievementBadge.js     # Insignia de logro
    ├── utils/
    │   ├── storage.js              # AsyncStorage: sesiones, ajustes, stats
    │   ├── breathingPatterns.js    # Patrones de respiración
    │   ├── achievements.js         # Definición y cálculo de logros
    │   ├── sounds.js               # Catálogo de sonidos ambientales
    │   ├── audioManager.js         # Reproductor de audio (expo-av)
    │   ├── notifications.js        # Recordatorios locales (expo-notifications)
    │   └── report.js               # Reporte PDF semanal (expo-print)
    └── theme/
        ├── colors.js               # Paleta de colores
        └── responsive.js           # Utilidades de escalado responsivo
```

## 🚀 Instalación y ejecución

### Requisitos previos

- Node.js 18 o superior
- npm o yarn
- Expo Go en tu teléfono (Android/iOS) **o** un emulador

### Pasos

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo
npx expo start

# 3. Escanear el código QR con Expo Go
#    (o presionar 'a' para Android emulador / 'i' para iOS simulador)
```

## 📱 Generar APK

Consulta la guía detallada en [`GUIA_APK.md`](./GUIA_APK.md).

## 🛠️ Tecnologías utilizadas

- **React Native 0.76** — Framework principal
- **Expo SDK 52** — Plataforma y herramientas
- **React Navigation** — Navegación entre pantallas
- **AsyncStorage** — Persistencia local de sesiones
- **Animated API + react-native-svg** — Animaciones y anillos de progreso
- **expo-haptics** — Vibración táctil del dispositivo
- **expo-av** — Reproducción de sonidos ambientales
- **expo-notifications** — Recordatorios diarios locales
- **expo-print + expo-sharing** — Generación y compartido de reportes PDF

## 👥 Autores

Proyecto académico — Actividad 5: Programación de Aplicaciones Wearables.
