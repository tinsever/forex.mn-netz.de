import { $, format, request, today, dateLabel, periodStart, changeLabel } from './data.js';

const plot = $('plot'),
    chart = $('chart');
const labels = { '1W': '1 Woche', '1M': '1 Monat', '3M': '3 Monate', '1Y': '1 Jahr', ALL: 'seit 2010' };
let range = window.FOREX_CONFIG.range;
let customStart, customEnd, clearInspection;
let series = [],
    visible = [],
    controller,
    positions = [];

function draw() {
    clearInspection();
    plot.replaceChildren();
    positions = [];
    if (!visible.length) return;
    const w = plot.clientWidth,
        h = plot.clientHeight;
    const rates = visible.map((p) => p.rate);
    const lo = Math.min(...rates),
        hi = Math.max(...rates);
    const margin = (hi - lo || hi * 0.05 || 1) / 10;
    const resolution = Math.max(0.0001, 10 ** Math.floor(Math.log10((hi - lo + 2 * margin) / 4)));
    const step = Math.ceil((hi - lo + 2 * margin) / (4 * resolution)) * resolution;
    const bottom = Math.max(0, Math.round(((lo + hi) / 2 - 2 * step) / resolution) * resolution);
    const top = bottom + step * 4;
    const width = w - (format(top).length * 8 + 14);
    const height = h - 40;
    const start = Date.parse(visible[0].date);
    const duration = Date.parse(visible.at(-1).date) - start;
    const x = (t) => (duration ? ((t - start) / duration) * width : width / 2);
    const y = (r) => 10 + ((top - r) / (top - bottom)) * height;
    positions = visible.map((p) => [x(Date.parse(p.date)), y(p.rate)]);
    let markup =
        '<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#1275ca" stop-opacity=".18"/><stop offset="1" stop-color="#1275ca" stop-opacity=".015"/></linearGradient></defs>';
    for (let i = 0; i <= 4; i++) {
        const rate = top - ((top - bottom) * i) / 4;
        markup += '<path d="M0 ' + y(rate) + 'h' + width + '" stroke="#d7e1eb"/>';
        markup +=
            '<text x="' + w + '" y="' + (y(rate) + 4) + '" text-anchor="end">' + format(rate) + '</text>';
    }
    const ticks = Math.min(visible.length - 1, Math.max(1, Math.floor(width / 90)));
    const dates = new Intl.DateTimeFormat(
        'de-DE',
        duration > 110 * 86400000
            ? { month: 'short', year: '2-digit', timeZone: 'UTC' }
            : { day: 'numeric', month: 'short', timeZone: 'UTC' }
    );
    for (let i = 0; i <= ticks; i++) {
        const time = start + (duration * i) / (ticks || 1);
        markup +=
            '<text x="' +
            x(time) +
            '" y="' +
            (h - 5) +
            '" text-anchor="' +
            (i ? 'middle' : 'start') +
            '">' +
            dates.format(time) +
            '</text>';
    }
    const path = 'M' + positions.map((pos) => pos.join(',')).join('L');
    const [lastX, lastY] = positions.at(-1);
    markup += '<path d="' + path + 'V' + (height + 10) + 'H0Z" fill="url(#wash)"/>';
    markup += '<path d="' + path + '" stroke="#075eba" fill="none" stroke-width="2"/>';
    markup +=
        '<circle cx="' +
        lastX +
        '" cy="' +
        lastY +
        '" r="4.5" stroke="white" stroke-width="1.5" fill="#075eba"/>';
    plot.innerHTML = markup;
}

function display(points) {
    visible = points;
    $('chartStatus').hidden = true;
    $('csv').disabled = false;
    $('rate').textContent = format(points.at(-1).rate) + ' ' + $('to').value;
    $('period').textContent = points === series ? labels[range] || 'Zeitraum' : 'Auswahl';
    $('dates').textContent = dateLabel(points[0].date) + ' – ' + dateLabel(points.at(-1).date);
    changeLabel($('delta'), points);
    $('reset').hidden = points === series;
    draw();
}

async function load() {
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    const end = range ? today() : customEnd;
    const start = range ? periodStart(range, end) : customStart;
    const from = $('from').value,
        to = $('to').value;
    document
        .querySelectorAll('[data-range]')
        .forEach((button) => button.setAttribute('aria-pressed', button.dataset.range === range));
    $('calendarButton').setAttribute('aria-pressed', !range);
    visible = series = [];
    draw();
    $('csv').disabled = true;
    $('reset').hidden = $('tooltip').hidden = true;
    $('rate').textContent = '—';
    $('delta').textContent = $('period').textContent = $('dates').textContent = '';
    $('chartStatus').hidden = false;
    $('chartStatus').textContent = 'Kursdaten werden geladen …';
    try {
        const data = await request('historical', { from, to, start, end }, signal);
        if (signal.aborted) return;
        // For presets the API carries the last available quote over a weekend.
        // Explicit calendar dates, however, must also bound the CSV export.
        series = data.rates.filter(
            (p) => (range || p.date >= start) && p.date <= end && Number.isFinite(p.rate)
        );
        if (!series.length) throw new Error('Keine Kurse für diesen Zeitraum.');
        display(series);
    } catch (error) {
        if (!signal.aborted) $('chartStatus').textContent = error.message;
    }
}

export function initChart() {
    document.querySelectorAll('[data-range]').forEach((button) => {
        button.onclick = () => {
            range = button.dataset.range;
            load();
        };
    });
    $('calendarButton').onclick = () => {
        const end = today();
        $('start').max = $('end').max = end;
        $('start').setCustomValidity('');
        $('start').value = range ? periodStart(range, end) : customStart;
        $('end').value = range ? end : customEnd;
        $('calendarDialog').showModal();
    };
    $('cancel').onclick = () => $('calendarDialog').close();
    $('dateForm').onsubmit = (event) => {
        event.preventDefault();
        if ($('start').value > $('end').value) {
            $('start').setCustomValidity('Das Startdatum liegt nach dem Enddatum.');
            $('start').reportValidity();
            return;
        }
        customStart = $('start').value;
        customEnd = $('end').value;
        range = null;
        $('calendarDialog').close();
        load();
    };
    $('dateForm').oninput = () => $('start').setCustomValidity('');
    clearInspection = bindInspection();
    new ResizeObserver(draw).observe(chart);
    return load;
}

function exportCsv() {
    const rows = visible.map(({ date, rate }) => date + ';' + rate.toFixed(4).replace('.', ','));
    const pair = $('from').value + '-' + $('to').value;
    const blob = new Blob(['\uFEFFDatum;Kurs ' + pair + '\r\n' + rows.join('\r\n')], {
        type: 'text/csv;charset=utf-8',
    });
    const download = document.createElement('a');
    download.href = URL.createObjectURL(blob);
    download.download = pair + '_' + visible[0].date + '_' + visible.at(-1).date + '.csv';
    download.click();
    setTimeout(() => URL.revokeObjectURL(download.href), 5000);
}

function bindInspection() {
    const tip = $('tooltip');
    let index = 0,
        dragStart = null;

    function clear() {
        tip.hidden = true;
        $('pointer')?.remove();
        dragStart = null;
    }

    function inspect(i) {
        index = Math.max(0, Math.min(visible.length - 1, i));
        const [x, y] = positions[index];
        const point = visible[index];
        tip.textContent = dateLabel(point.date) + ' · ' + format(point.rate);
        tip.hidden = false;
        tip.style.left =
            Math.max(0, Math.min(x - tip.offsetWidth / 2, chart.clientWidth - tip.offsetWidth)) + 'px';
        $('pointer')?.remove();
        const origin = dragStart === null ? x : positions[dragStart][0];
        plot.insertAdjacentHTML(
            'beforeend',
            `<g id="pointer">
            <rect x="${Math.min(x, origin)}" y="10" width="${Math.abs(x - origin)}" height="${plot.clientHeight - 40}" fill="#005eae20"/>
            <path d="M${x} 10v${plot.clientHeight - 40}" stroke="#587087" stroke-width="1" stroke-dasharray="4 4"/>
            <circle cx="${x}" cy="${y}" r="5" stroke="white" fill="#075eba"/>
        </g>`
        );
    }

    function nearest(event) {
        const x = event.clientX - chart.getBoundingClientRect().left;
        let i = positions.findIndex((pos) => pos[0] >= x);
        if (i < 0) return positions.length - 1;
        if (i > 0 && x - positions[i - 1][0] < positions[i][0] - x) i--;
        return i;
    }

    chart.onpointerdown = (event) => {
        if (!positions.length || event.button !== 0) return;
        if (event.pointerType === 'mouse') {
            // Keep focus on the chart when the pointer lands on an SVG path in WebKit.
            event.preventDefault();
            chart.focus({ preventScroll: true });
            dragStart = nearest(event);
        }
        chart.setPointerCapture(event.pointerId);
        inspect(nearest(event));
    };
    chart.onpointermove = (event) => {
        if (positions.length) inspect(nearest(event));
    };
    chart.onpointerup = (event) => {
        if (dragStart === null || !positions.length) return;
        const end = nearest(event);
        const first = Math.min(dragStart, end),
            last = Math.max(dragStart, end);
        dragStart = null;
        if (first === last) return;
        clear();
        display(visible.slice(first, last + 1));
    };
    chart.onpointerleave = (event) => {
        if (event.pointerType === 'mouse') clear();
    };
    chart.onpointercancel = chart.onblur = clear;
    chart.onkeydown = (event) => {
        if (!positions.length) return;
        if (event.key === 'Escape') clear();
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const step = event.key === 'ArrowRight' ? 1 : -1;
            inspect(tip.hidden ? (step > 0 ? 0 : visible.length - 1) : index + step);
        }
    };
    $('reset').onclick = () => {
        clear();
        display(series);
    };
    $('csv').onclick = exportCsv;
    return clear;
}
