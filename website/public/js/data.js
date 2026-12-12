const { apiBase, timeout } = window.FOREX_CONFIG;
export const $ = (id) => document.getElementById(id);
export const format = (number, min = 4, max = min) =>
    number.toLocaleString('de-DE', {
        minimumFractionDigits: min,
        maximumFractionDigits: max,
    });
export const dateLabel = (date) => date.split('-').reverse().join('.');
export const isoDate = (date) => date.toISOString().slice(0, 10);
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });

// Reuse recent quotes within this tab. Never store user-entered amounts.
const cache = new Map();
export function clearCache() {
    cache.clear();
}

export async function request(action, params = {}, signal) {
    const url = new URL(apiBase, document.baseURI);
    url.search = new URLSearchParams({ action, ...params });
    const key = url.href;
    const cached = cache.get(key);
    if (cached && Date.now() < cached.until) return cached.data;

    let response;
    try {
        const limit = AbortSignal.timeout(timeout * 1000);
        response = await fetch(url, { signal: signal ? AbortSignal.any([signal, limit]) : limit });
    } catch {
        throw new Error('Verbindung fehlgeschlagen. Bitte erneut versuchen.');
    }
    if (response.status === 429)
        throw new Error('Zu viele Anfragen. Bitte in einer Minute erneut versuchen.');
    if (!response.ok) throw new Error('Dienst nicht erreichbar.');
    const body = await response.json();
    if (!body.success || body.action !== action || !body.data) throw new Error('Ungültige Antwort.');
    if (!signal?.aborted && (action !== 'convert' || params.amount === 1)) {
        if (cache.size >= 80) cache.delete(cache.keys().next().value);
        cache.set(key, { data: body.data, until: Date.now() + 60_000 });
    }
    return body.data;
}

export function changeLabel(element, points) {
    const first = points[0]?.rate;
    const change = first && points.length > 1 ? (points.at(-1).rate / first - 1) * 100 : null;
    element.classList.toggle('up', change > 0);
    element.classList.toggle('down', change < 0);
    element.textContent = change === null ? '—' : (change > 0 ? '+' : '') + format(change, 2) + ' %';
}

export function periodStart(range, end) {
    const date = new Date(end);
    const day = date.getUTCDate();
    if (range === 'ALL') return '2010-01-01';
    if (range === '1W') date.setUTCDate(day - 7);
    else {
        const months = { '1M': 1, '3M': 3, '1Y': 12 };
        date.setUTCMonth(date.getUTCMonth() - months[range]);
        if (date.getUTCDate() !== day) date.setUTCDate(0);
    }
    return isoDate(date);
}
