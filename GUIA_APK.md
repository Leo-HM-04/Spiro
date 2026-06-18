# 📦 Guía para generar el APK de ZenWatch

Esta guía explica paso a paso cómo compilar el APK de ZenWatch usando **EAS Build** (el servicio oficial de compilación en la nube de Expo). Es el método recomendado porque no requiere tener Android Studio instalado.

---

## ✅ Requisitos previos

Antes de empezar, asegúrate de tener:

1. **Node.js 18 o superior** instalado.
   Verifica con:
   ```bash
   node --version
   ```

2. **Una cuenta gratuita en Expo**. Si no tienes, créala en https://expo.dev/signup

3. **El proyecto funcionando localmente** (probado con `npx expo start`).

---

## 🔧 Paso 1: Instalar EAS CLI

EAS CLI es la herramienta de línea de comandos para compilar la app en los servidores de Expo.

```bash
npm install -g eas-cli
```

Verifica la instalación:

```bash
eas --version
```

---

## 🔐 Paso 2: Iniciar sesión en Expo

```bash
eas login
```

Ingresa el correo y la contraseña de tu cuenta de Expo.

Para verificar que la sesión está activa:

```bash
eas whoami
```

---

## ⚙️ Paso 3: Configurar el proyecto

Dentro de la carpeta del proyecto, ejecuta:

```bash
cd zenwatch
eas build:configure
```

Esto:
- Crea (o actualiza) el archivo `eas.json` con los perfiles de compilación.
- Asigna un `projectId` único a tu proyecto y lo guarda en `app.json`.

> **Nota:** En este proyecto el `eas.json` ya está preconfigurado, así que es probable que solo necesites confirmar.

---

## 🏗️ Paso 4: Compilar el APK

Ejecuta el siguiente comando para generar el APK con el perfil de **preview**:

```bash
eas build --platform android --profile preview
```

Lo que va a pasar:

1. EAS te preguntará si quieres generar automáticamente un **keystore** (firma digital). Responde **Yes** — Expo lo guarda de forma segura.
2. El código se sube a los servidores de Expo.
3. La compilación tarda entre **10 y 20 minutos** dependiendo de la cola.
4. Al terminar, te dará una **URL** desde donde descargar el APK.

Ejemplo de salida:

```
✔ Build finished
🤖 Android app:
https://expo.dev/artifacts/eas/abc123xyz.apk
```

---

## 📲 Paso 5: Instalar el APK en un dispositivo

### Opción A — Descarga directa al celular

1. Abre la URL del APK desde el navegador de tu teléfono Android.
2. Descarga el archivo.
3. Cuando se complete, tócalo para instalar.
4. Si Android te pide permiso para "instalar apps de origen desconocido", actívalo solo para tu navegador.

### Opción B — Transferir desde la computadora

1. Descarga el APK en tu computadora.
2. Conecta el teléfono por cable USB.
3. Copia el archivo al almacenamiento del teléfono.
4. Desde el teléfono, abre un explorador de archivos y toca el APK para instalarlo.

---

## 🔍 Paso 6: Verificar el funcionamiento

Una vez instalado:

- Abre la app **ZenWatch** desde el menú de aplicaciones.
- Verifica que cargue la pantalla principal con los tres modos.
- Prueba iniciar un ejercicio de respiración.
- Confirma que la vibración háptica funciona.
- Revisa que el historial guarde las sesiones.

---

## 📸 Capturas para el documento técnico

Para las evidencias del trabajo, captura:

1. ✅ La salida del comando `eas build` en la terminal.
2. ✅ La URL del APK generado en el dashboard de Expo (https://expo.dev).
3. ✅ El APK descargado en el teléfono.
4. ✅ La pantalla de instalación de Android.
5. ✅ La app ya instalada funcionando.

---

## ❓ Solución de problemas comunes

| Problema | Solución |
|----------|----------|
| `eas: command not found` | Reinstala globalmente con `npm install -g eas-cli`. |
| `Failed to authenticate` | Vuelve a iniciar sesión con `eas login`. |
| El APK no abre en el celular | Activa "Instalar apps desconocidas" en Ajustes de Android. |
| Compilación falla por dependencias | Ejecuta `npx expo-doctor` para diagnosticar. |
| `Plugin "expo-haptics" was not found` | Ejecuta `npx expo install expo-haptics` para reinstalar. |

---

## 🆚 Alternativa: Compilación local (opcional)

Si prefieres compilar sin usar los servidores de Expo, necesitas Android Studio instalado:

```bash
# Genera el proyecto nativo
npx expo prebuild --platform android

# Compila localmente
cd android
./gradlew assembleRelease

# El APK queda en: android/app/build/outputs/apk/release/app-release.apk
```

> **Recomendado solo si:** ya tienes Android Studio configurado y quieres evitar la cola de EAS. Para uso académico, EAS Build es más sencillo.

---

## 📚 Referencias

- Documentación oficial de EAS Build: https://docs.expo.dev/build/introduction/
- Configuración de `eas.json`: https://docs.expo.dev/build/eas-json/
- Distribución interna: https://docs.expo.dev/build/internal-distribution/
