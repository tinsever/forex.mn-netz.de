<div class="overview" id="rechner">
    <section class="history" aria-label="Kursverlauf">
        <div class="history-head">
            <h2 id="pair">Kursverlauf</h2>
            <div class="ranges" role="group" aria-label="Zeitraum">
                <button data-range="1W">1W</button>
                <button data-range="1M">1M</button>
                <button data-range="3M">3M</button>
                <button data-range="1Y">1J</button>
                <button data-range="ALL">Max.</button>
                <button id="calendarButton" title="Zeitraum wählen" aria-label="Zeitraum wählen"><svg><use href="#calendar"/></svg></button>
            </div>
        </div>
        <div class="quote"><strong id="rate">—</strong><span id="delta"></span><span id="period"></span></div>
        <div id="chart" tabindex="0" aria-label="Kursverlauf. Mit Pfeiltasten Werte erkunden, mit der Maus einen Zeitraum aufziehen.">
            <svg id="plot" aria-hidden="true"></svg>
            <span id="chartStatus" role="status">Kursdaten werden geladen …</span>
            <div id="tooltip" role="status" hidden></div>
        </div>
        <div class="chart-foot">
            <span id="dates"></span>
            <button id="reset" hidden>Zoom zurücksetzen</button>
            <button id="csv" disabled><svg><use href="#download"/></svg>CSV</button>
        </div>
    </section>
    <section class="converter" aria-labelledby="calcTitle">
        <h2 id="calcTitle">Währungsrechner</h2>
        <label for="amount">Betrag</label>
        <div class="money">
            <input id="amount" inputmode="decimal" value="1" autocomplete="off" maxlength="24">
            <div class="picker"><span aria-hidden="true" id="fromCode"></span>
                <select id="from" aria-label="Ausgangswährung" disabled></select>
            </div>
        </div>
        <div class="between">
            <span id="fromName"></span>
            <button id="swapButton" title="Währungen tauschen" aria-label="Währungen tauschen" disabled><svg><use href="#swap"/></svg></button>
        </div>
        <label for="to">Gegenwert</label>
        <div class="money">
            <output id="result" for="amount from to" aria-label="Ergebnis">—</output>
            <div class="picker"><span aria-hidden="true" id="toCode"></span>
                <select id="to" aria-label="Zielwährung" disabled></select>
            </div>
        </div>
        <span id="toName"></span>
        <div id="formula" role="status"></div>
    </section>
</div>
<section aria-labelledby="tableTitle">
    <div class="table-head">
        <h2 id="tableTitle">Kursübersicht</h2>
        <label class="basis">Basiswährung <select id="base" disabled></select></label>
        <div class="search"><svg><use href="#search"/></svg><input type="search" id="query" placeholder="Währung suchen" aria-label="Währung oder Land suchen"></div>
    </div>
    <table class="rates">
        <thead><tr>
            <th>Währung</th><th class="country">Land</th>
            <th class="number" id="unit">Kurs</th>
            <th class="trend">Verlauf (7 T.)</th>
            <th class="number">Änderung <span>7 T.</span></th><th aria-label="Im Rechner öffnen"></th>
        </tr></thead>
        <tbody id="rows"></tbody>
    </table>
    <div id="tableStatus" role="status"></div>
    <p class="note">Quelle <a href="https://xc.mn-netz.de/?action=list">xc.mn-netz.de</a> · Der Kurs entspricht dem Gegenwert einer Einheit der Basiswährung.</p>
</section>
<dialog id="calendarDialog" aria-labelledby="rangeTitle">
    <form id="dateForm">
        <h2 id="rangeTitle">Zeitraum wählen</h2>
        <label>Von <input id="start" type="date" required></label>
        <label>Bis <input id="end" type="date" required></label>
        <div class="actions">
            <button type="button" id="cancel">Abbrechen</button>
            <button class="primary">Anwenden</button>
        </div>
    </form>
</dialog>
