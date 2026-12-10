// Historial de partidos en localStorage. Liviano, gratis, sin backend:
// perfecto para un sitio estático en Vercel. El historial es por navegador/
// dispositivo (no se comparte entre usuarios).

const KEY = 'cabezones_santafe_historial';
const MAX_ENTRIES = 20;

export function saveMatchResult(entry) {
  const history = getHistory();
  history.unshift({ ...entry, date: new Date().toISOString() });
  while (history.length > MAX_ENTRIES) history.pop();
  try {
    localStorage.setItem(KEY, JSON.stringify(history));
  } catch (e) {
    // localStorage puede fallar (modo privado, cuota, etc.) -> no es crítico para jugar
    console.warn('No se pudo guardar el historial', e);
  }
}

export function getHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}
