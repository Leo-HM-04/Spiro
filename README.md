# ZenWatch 🌬️

Aplicación wearable de respiración guiada desarrollada con **React Native + Expo**.

## 📋 Descripción

ZenWatch es una app de mindfulness pensada para smartwatches. Guía al usuario en ejercicios de respiración con tres modos distintos (relajación, energía y sueño), registra cada sesión en el historial y entrega retroalimentación háptica sincronizada con cada fase del ejercicio.

## 🎯 Funciones implementadas

| # | Función | Descripción |
|---|---------|-------------|
| 1 | **Seleccionar modo** | Elige entre Relajación (4-7-8), Energía o Sueño (4-4-4-4). |
| 2 | **Iniciar ejercicio** | Lanza la animación de respiración guiada con cuenta regresiva. |
| 3 | **Vibración háptica** | Pulsos sincronizados con cada fase (inhalar / retener / exhalar). |
| 4 | **Guardar sesión** | Persiste fecha, duración, modo y ciclos en AsyncStorage. |
| 5 | **Historial** | Lista de sesiones previas con estadísticas resumidas. |
| 6 | **Borrar historial** | Limpia los datos con confirmación previa. |

## 📁 Estructura del proyecto

```
zenwatch/
├── App.js                          # Punto de entrada + navegación
├── app.json                        # Configuración de Expo
├── eas.json                        # Configuración de EAS Build
├── package.json
├── babel.config.js
├── assets/                         # Íconos y splash
└── src/
    ├── screens/
    │   ├── HomeScreen.js           # Selección de modo
    │   ├── BreathingScreen.js      # Ejercicio en curso
    │   └── HistoryScreen.js        # Historial de sesiones
    ├── components/
    │   ├── WearableFrame.js        # Marco circular del smartwatch
    │   ├── BreathingCircle.js      # Círculo animado
    │   └── ModeCard.js             # Tarjeta de modo
    ├── utils/
    │   ├── storage.js              # Capa de AsyncStorage
    │   └── breathingPatterns.js    # Patrones de respiración
    └── theme/
        └── colors.js               # Paleta de colores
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
- **Animated API** — Animación del círculo de respiración
- **expo-haptics** — Vibración táctil del dispositivo

## 👥 Autores

Proyecto académico — Actividad 5: Programación de Aplicaciones Wearables.
