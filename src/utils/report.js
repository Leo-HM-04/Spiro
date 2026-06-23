/**
 * utils/report.js
 * Genera un reporte semanal en PDF a partir del historial y permite
 * previsualizarlo/compartirlo (expo-print + expo-sharing).
 *
 * El reporte se arma como HTML (fácil de estilizar) y expo-print lo convierte
 * a PDF. Luego se puede abrir el diálogo de impresión (vista previa) o
 * compartir/guardar el archivo.
 */

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { getStats, getSessions } from './storage';

const fmtDate = (d) =>
  d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });

/** Construye el HTML del reporte a partir de las estadísticas. */
const buildHtml = (stats, sessions) => {
  const now = new Date();
  const generated = now.toLocaleDateString('es-MX', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const maxMin = Math.max(1, ...stats.weekly.map((d) => d.minutes));

  // Barras de la semana como divs de altura proporcional.
  const bars = stats.weekly
    .map((d) => {
      const h = d.minutes > 0 ? Math.max(8, (d.minutes / maxMin) * 90) : 3;
      const active = d.minutes > 0;
      return `
        <div class="bar-col">
          <div class="bar-val">${d.minutes || ''}</div>
          <div class="bar" style="height:${h}px;background:${
        active ? '#5F93A6' : '#D8E4DD'
      }"></div>
          <div class="bar-lbl">${d.label}</div>
        </div>`;
    })
    .join('');

  // Últimas 8 sesiones en una tabla.
  const rows = sessions
    .slice(0, 8)
    .map((s) => {
      const date = new Date(s.completedAt);
      const mins =
        Math.round((s.duration || 0) / 60) >= 1
          ? `${Math.round((s.duration || 0) / 60)} min`
          : `${s.duration || 0}s`;
      return `<tr>
        <td>${s.mode || '—'}</td>
        <td>${mins}${s.completed ? '' : ' · parcial'}</td>
        <td>${s.cycles || 0}</td>
        <td>${fmtDate(date)} ${date.toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
      })}</td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8" />
  <style>
    * { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; }
    body { margin: 0; padding: 32px 36px; color: #2E4039; background:#F6FAF8; }
    .header { text-align:center; border-bottom:3px solid #5F93A6; padding-bottom:16px; margin-bottom:24px; }
    .brand { font-size:34px; font-weight:800; letter-spacing:1px; color:#2E4039; margin:0; }
    .tag { font-size:13px; color:#62756D; margin-top:4px; }
    .gen { font-size:11px; color:#9BACA4; margin-top:8px; }
    .cards { display:flex; gap:12px; margin-bottom:28px; }
    .card { flex:1; background:#FFFFFF; border-radius:14px; padding:16px; text-align:center;
            box-shadow:0 2px 6px rgba(46,64,57,0.08); }
    .card .num { font-size:28px; font-weight:800; color:#5F93A6; }
    .card .lbl { font-size:11px; color:#62756D; margin-top:4px; text-transform:uppercase; letter-spacing:.5px; }
    h2 { font-size:15px; color:#2E4039; margin:24px 0 12px; }
    .chart { display:flex; align-items:flex-end; justify-content:space-between;
             background:#FFFFFF; border-radius:14px; padding:16px 18px; height:140px;
             box-shadow:0 2px 6px rgba(46,64,57,0.08); }
    .bar-col { display:flex; flex-direction:column; align-items:center; justify-content:flex-end; flex:1; }
    .bar { width:18px; border-radius:6px; }
    .bar-val { font-size:10px; color:#62756D; margin-bottom:4px; height:12px; }
    .bar-lbl { font-size:11px; color:#9BACA4; margin-top:6px; }
    table { width:100%; border-collapse:collapse; background:#FFFFFF; border-radius:14px; overflow:hidden;
            box-shadow:0 2px 6px rgba(46,64,57,0.08); }
    th { background:#E7EFEA; font-size:11px; text-align:left; padding:10px 12px; color:#62756D; }
    td { font-size:12px; padding:9px 12px; border-top:1px solid #EEF4F0; }
    .goal { background:#FFFFFF; border-radius:14px; padding:14px 18px; margin-bottom:8px;
            box-shadow:0 2px 6px rgba(46,64,57,0.08); font-size:13px; }
    .goal b { color:#5F93A6; }
    .footer { text-align:center; font-size:10px; color:#9BACA4; margin-top:28px; }
  </style></head>
  <body>
    <div class="header">
      <p class="brand">Spiro</p>
      <p class="tag">Reporte semanal de respiración</p>
      <p class="gen">Generado el ${generated}</p>
    </div>

    <div class="cards">
      <div class="card"><div class="num">${stats.streak}</div><div class="lbl">Racha actual</div></div>
      <div class="card"><div class="num">${stats.totalSessions}</div><div class="lbl">Sesiones</div></div>
      <div class="card"><div class="num">${stats.totalMinutes}</div><div class="lbl">Minutos</div></div>
      <div class="card"><div class="num">${stats.bestStreak}</div><div class="lbl">Mejor racha</div></div>
    </div>

    <div class="goal">
      🎯 Objetivo diario: <b>${stats.goal.done}/${stats.goal.goal} min</b> hoy ·
      Modo favorito: <b>${stats.favoriteMode}</b> ·
      Días activos: <b>${stats.activeDays}</b>
    </div>

    <h2>Actividad de los últimos 7 días (minutos)</h2>
    <div class="chart">${bars}</div>

    <h2>Sesiones recientes</h2>
    <table>
      <tr><th>Modo</th><th>Duración</th><th>Ciclos</th><th>Fecha</th></tr>
      ${rows || '<tr><td colspan="4" style="text-align:center;color:#9BACA4">Sin sesiones aún</td></tr>'}
    </table>

    <p class="footer">Spiro · Guía de respiración · Datos guardados localmente en tu dispositivo</p>
  </body></html>`;
};

/**
 * Genera el PDF y abre la vista previa de impresión del sistema
 * (permite ver, imprimir o guardar como PDF).
 * @returns {Promise<{ok:boolean, error?:string}>}
 */
export const previewWeeklyReport = async () => {
  try {
    const [stats, sessions] = await Promise.all([getStats(), getSessions()]);
    const html = buildHtml(stats, sessions);
    await Print.printAsync({ html });
    return { ok: true };
  } catch (error) {
    console.warn('Error al previsualizar el reporte:', error);
    return { ok: false, error: String(error?.message || error) };
  }
};

/**
 * Genera el PDF como archivo y abre el diálogo de compartir/guardar.
 * @returns {Promise<{ok:boolean, error?:string}>}
 */
export const shareWeeklyReport = async () => {
  try {
    const [stats, sessions] = await Promise.all([getStats(), getSessions()]);
    const html = buildHtml(stats, sessions);
    const { uri } = await Print.printToFileAsync({ html });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Reporte semanal de Spiro',
        UTI: 'com.adobe.pdf',
      });
    }
    return { ok: true, uri };
  } catch (error) {
    console.warn('Error al compartir el reporte:', error);
    return { ok: false, error: String(error?.message || error) };
  }
};
