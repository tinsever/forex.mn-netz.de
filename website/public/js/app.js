import { $, format, request, clearCache, today, periodStart, changeLabel } from './data.js';

const { defaults } = window.FOREX_CONFIG;
const currencies = new Map();
const directory = Boolean($('details'));
const from = $('from'),
    to = $('to'),
    base = $('base');

function cell(row, value, style = '') {
    const td = row.insertCell();
    td.className = style;
    td.textContent = value;
    return td;
}

function currencyRow(currency, open) {
    const row = $('rows').insertRow();
    const button = document.createElement('button');
    const code = document.createElement('span');
    code.className = 'code';
    code.textContent = currency.short;
    button.append(code, currency.name);
    button.title = directory ? 'Details anzeigen' : 'Kursverlauf und Rechner öffnen';
    cell(row, '').append(button);
    cell(row, currency.country, 'country');
    row.dataset.search = [currency.name, currency.country, currency.short].join(' ').toLowerCase();
    row.onclick = open;
    return row;
}

function filter() {
    const query = $('query').value.toLowerCase().trim();
    let matches = 0;
    for (const row of $('rows').rows) {
        row.hidden = !row.dataset.search.includes(query);
        if (!row.hidden) matches++;
    }
    if ($('rows').rows.length)
        $('tableStatus').textContent = matches ? '' : 'Keine passende Währung gefunden.';
}

function showDirectory() {
    for (const currency of currencies.values()) {
        const { name, short, symbol, country, breakdown, forex, exchange_direction } = currency;
        const rate = Number(currency.exchange_rate);
        const value =
            rate > 0 ? format(exchange_direction === 'custom_to_real' ? rate : 1 / rate) + ' ' + forex : '—';
        const row = currencyRow(currency, () => {
            $('name').textContent = name;
            $('facts').replaceChildren();
            const facts = {
                Kürzel: short,
                Land: country,
                Symbol: symbol,
                Unterteilung: breakdown,
                Gegenwert: value,
            };
            for (const [label, text] of Object.entries(facts)) {
                const dt = document.createElement('dt'),
                    dd = document.createElement('dd');
                dt.textContent = label;
                dd.textContent = text || '—';
                $('facts').append(dt, dd);
            }
            $('calculate').href = '?page=home&from=' + encodeURIComponent(short);
            $('details').showModal();
        });
        cell(row, symbol, 'symbol');
        cell(row, value, 'number');
        cell(row, '').innerHTML = '<svg aria-hidden="true"><use href="#arrow"/></svg>';
    }
    filter();
}

let calculatorRequest, timer;
function convert(delay = 0) {
    clearTimeout(timer);
    calculatorRequest?.abort();
    calculatorRequest = new AbortController();
    const { signal } = calculatorRequest;
    const input = $('amount').value.trim();
    const amount = Number(input.replace(',', '.'));
    $('result').textContent = '—';
    $('formula').textContent = '';
    if (!input) return;
    if (!/^\d+([.,]\d*)?$/.test(input) || amount <= 0) {
        $('formula').textContent = 'Bitte einen Betrag größer als null eingeben.';
        return;
    }
    const params = { amount, from: from.value, to: to.value };
    timer = setTimeout(async () => {
        try {
            // The service rounds the converted amount. Dividing a small result
            // by the amount would give the wrong unit price.
            const unit = request('convert', { ...params, amount: 1 }, signal);
            const [{ result: price }, { result }] = await Promise.all([
                unit,
                amount === 1 ? unit : request('convert', params, signal),
            ]);
            if (signal.aborted) return;
            if (!Number.isFinite(result) || !Number.isFinite(price))
                throw new Error('Umrechnung nicht verfügbar.');
            $('result').textContent = format(result, 2, 5);
            $('formula').textContent = '1 ' + params.from + ' = ' + format(price, 4, 5) + ' ' + params.to;
        } catch (error) {
            if (!signal.aborted) $('formula').textContent = error.message || 'Umrechnung fehlgeschlagen.';
        }
    }, delay);
}

let updateChart;
function selectPair() {
    $('fromCode').textContent = from.value;
    $('toCode').textContent = to.value;
    $('fromName').textContent = currencies.get(from.value).name;
    $('toName').textContent = currencies.get(to.value).name;
    $('pair').textContent = from.value + ' / ' + to.value;
    convert();
    updateChart?.();
}

function plotWeek(row, points) {
    const trend = row.querySelector('.trend');
    const values = points.map((p) => p.rate);
    if (values.length < 2) return;
    const min = Math.min(...values),
        spread = Math.max(...values) - min;
    const coords = values.map((value, i) =>
        [1 + (94 * i) / (values.length - 1), spread ? 24 - ((value - min) / spread) * 22 : 13].join(',')
    );
    trend.innerHTML = '<svg viewBox="0 0 96 26" aria-hidden="true"><polyline/></svg>';
    trend.querySelector('polyline').setAttribute('points', coords.join(' '));
    trend.classList.add(values.at(-1) > values[0] ? 'up' : values.at(-1) < values[0] ? 'down' : 'flat');
    // Keep the percentage as accessible text in its own column.
    changeLabel(trend.nextElementSibling, points);
}

let tableRequest, observer;
function loadTrends(signal) {
    const end = today(),
        start = periodStart('1W', end);
    const source = base.value;
    // The API returns zero for every "change". Compare actual historical observations.
    observer = new IntersectionObserver((entries) => {
        for (const { isIntersecting, target } of entries) {
            if (!isIntersecting || signal.aborted) continue;
            observer.unobserve(target);
            const code = target.dataset.code;
            // Identical reference currencies have a fixed cross rate in CurrencyConverter.
            const reference = currencies.get(source).forex;
            if (reference && reference === currencies.get(code).forex) {
                const rate = Number(target.dataset.value);
                plotWeek(target, [{ rate }, { rate }]);
                continue;
            }
            const params = { from: source, to: code, start, end };
            request('historical', params, signal)
                .then(({ rates }) => {
                    if (!signal.aborted) plotWeek(target, rates);
                })
                .catch(() => {
                    target.querySelector('.trend').textContent = '—';
                });
        }
    });
}

async function loadTable() {
    tableRequest?.abort();
    observer?.disconnect();
    tableRequest = new AbortController();
    const { signal } = tableRequest;
    const source = base.value;
    $('refresh').disabled = true;
    $('stamp').textContent = 'Kurse werden abgerufen …';
    $('rows').replaceChildren();
    $('unit').textContent = 'Kurs je 1 ' + source;
    $('tableStatus').textContent = 'Kurse werden geladen …';
    try {
        const { rates } = await request('rates', { base: source }, signal);
        if (signal.aborted) return;
        loadTrends(signal);
        let stamp = 0;
        for (const [code, data] of Object.entries(rates)) {
            if (!currencies.has(code) || code === source) continue;
            const row = currencyRow(currencies.get(code), () => {
                from.value = source;
                to.value = code;
                selectPair();
                $('rechner').scrollIntoView({ block: 'start' });
                $('chart').focus({ preventScroll: true });
            });
            row.dataset.code = code;
            cell(row, Number.isFinite(data.value) ? format(data.value) : '—', 'number');
            cell(row, '—', 'trend');
            cell(row, '—', 'number');
            cell(row, '').innerHTML = '<svg aria-hidden="true"><use href="#arrow"/></svg>';
            if (Number.isFinite(data.value)) {
                stamp = Math.max(stamp, Date.parse(data.timestamp) || 0);
                row.dataset.value = data.value;
                observer.observe(row);
            }
        }
        if (!$('rows').rows.length) throw new Error('Keine Kurse verfügbar.');
        filter();
        $('stamp').textContent = stamp
            ? 'Abruf am ' +
              new Date(stamp).toLocaleString('de-DE', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  timeZone: 'Europe/Berlin',
              }) +
              ' Uhr'
            : 'Abrufzeit unbekannt';
    } catch (error) {
        if (signal.aborted) return;
        $('stamp').textContent = 'Kurse derzeit nicht verfügbar';
        $('tableStatus').textContent = error.message;
    } finally {
        if (!signal.aborted) $('refresh').disabled = false;
    }
}

function setup() {
    for (const select of [from, to, base]) {
        for (const { short, name } of currencies.values()) {
            select.add(new Option(short + ' – ' + name, short));
        }
        select.disabled = false;
    }
    const preferred = new URLSearchParams(location.search).get('from');
    from.value = currencies.has(preferred) ? preferred : defaults.base_currency;
    to.value = from.value === defaults.target_currency ? defaults.base_currency : defaults.target_currency;
    base.value = defaults.rates_base;
    for (const select of [from, to, base]) {
        if (!select.value) select.selectedIndex = 0;
    }
    $('swapButton').disabled = false;
    $('swapButton').onclick = () => {
        [from.value, to.value] = [to.value, from.value];
        selectPair();
    };
    $('amount').oninput = () => convert(240);
    from.onchange = to.onchange = selectPair;
    base.onchange = loadTable;
    $('refresh').onclick = () => {
        clearCache();
        loadTable();
        selectPair();
    };
    loadTable();
    selectPair();
    import('./chart.js')
        .then(({ initChart }) => {
            updateChart = initChart();
            updateChart();
        })
        .catch(() => {
            $('chartStatus').textContent = 'Diagramm nicht verfügbar.';
        });
}

async function init() {
    try {
        const list = await request('list');
        for (const item of list) {
            if (item.short && item.name) currencies.set(item.short, item);
        }
        if (!currencies.size) throw new Error('Keine Währungen verfügbar.');
        $('query').oninput = filter;
        if (directory) showDirectory();
        else setup();
    } catch (error) {
        $('error').firstChild.textContent = 'Währungen konnten nicht geladen werden. ' + error.message + ' ';
        $('error').hidden = false;
        $('tableStatus').textContent = '';
        if (!directory) {
            $('stamp').textContent = 'Abruf fehlgeschlagen';
            $('chartStatus').textContent = 'Keine Daten verfügbar.';
        }
    }
}

init();
