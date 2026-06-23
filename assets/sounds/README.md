# 🎵 Sonidos ambientales de Spiro

Esta carpeta contiene las pistas que suenan durante las sesiones de respiración
y en la pantalla **Sonidos**.

## ⚠️ Importante

Los archivos `.mp3` que vienen en el repo son **placeholders silenciosos** (2 s
de silencio) para que la app compile y funcione de inmediato. Para escuchar
música/ambiente real, **reemplaza cada archivo por una pista real conservando
EXACTAMENTE el mismo nombre**.

| Sonido en la app | Archivo a reemplazar | Qué descargar |
|------------------|----------------------|---------------|
| Lluvia 🌧️ | `rain.mp3` | Lluvia suave / rain loop |
| Olas del mar 🌊 | `ocean.mp3` | Olas, oleaje, ocean waves |
| Bosque 🌲 | `forest.mp3` | Bosque, pájaros, forest ambience |
| Fogata 🔥 | `fire.mp3` | Fogata, crackling fire |
| Piano suave 🎹 | `piano.mp3` | Piano relajante, ambient piano |
| Cuencos tibetanos 🔔 | `bowls.mp3` | Tibetan singing bowls |

> El nombre del archivo debe ser idéntico (minúsculas, sin espacios). Si quieres
> añadir o quitar sonidos, edita también `src/utils/sounds.js`.

## 📥 Dónde descargar música libre (sin derechos / Creative Commons)

Busca pistas **largas (2–10 min)** y en formato **MP3** para que el bucle sea fluido:

1. **Pixabay Music** — https://pixabay.com/music/ y https://pixabay.com/sound-effects/
   (gratis, sin atribución obligatoria). Busca: *rain, ocean waves, forest, fire, calm piano, singing bowls*.
2. **Freesound** — https://freesound.org (Creative Commons; revisa la licencia de cada sonido).
3. **YouTube Audio Library** — https://studio.youtube.com → *Biblioteca de audio* (filtra por "Sin atribución").
4. **Chosic** — https://www.chosic.com/free-music/relaxing/ (música relajante CC).
5. **Mixkit** — https://mixkit.co/free-sound-effects/ambience/ (efectos y ambientes gratis).

### Recomendaciones concretas
- **Lluvia**: "Soft Rain" / "Light Rain Loop" en Pixabay.
- **Olas**: "Ocean Waves" / "Calm Sea" en Pixabay o Mixkit.
- **Bosque**: "Forest Birds Ambience" en Pixabay/Freesound.
- **Fogata**: "Campfire Crackling" en Mixkit/Freesound.
- **Piano**: "Relaxing Piano" / "Meditation Piano" en Chosic o YouTube Audio Library.
- **Cuencos**: "Tibetan Singing Bowl" en Freesound/Pixabay.

## 🔧 Consejos
- Mantén cada archivo por debajo de ~3–4 MB para que el APK no crezca demasiado.
- Si una pista no es estrictamente "loopeable", igual funciona: la app la repite
  en bucle automáticamente.
- Tras reemplazar los archivos, vuelve a iniciar Expo (`npx expo start -c`) para
  limpiar la caché de assets.
