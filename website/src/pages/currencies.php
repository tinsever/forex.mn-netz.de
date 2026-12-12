<section aria-labelledby="tableTitle">
    <div class="table-head">
        <h2 id="tableTitle">Alle Währungen</h2>
        <div class="search"><svg><use href="#search"/></svg><input type="search" id="query" placeholder="Währung oder Land suchen" aria-label="Währung oder Land suchen"></div>
    </div>
    <table class="directory">
        <thead><tr>
            <th>Währung</th><th class="country">Land</th><th class="symbol">Symbol</th>
            <th class="number">Gegenwert</th><th aria-label="Details"></th>
        </tr></thead>
        <tbody id="rows"></tbody>
    </table>
    <div id="tableStatus" role="status">Währungen werden geladen …</div>
    <p class="note">Der Gegenwert bezieht sich auf eine Einheit der jeweiligen Währung.</p>
</section>
<dialog id="details" aria-labelledby="name">
    <h2 id="name"></h2>
    <dl id="facts"></dl>
    <form method="dialog" class="actions">
        <button>Schließen</button>
        <a class="primary" id="calculate">Zum Rechner <svg><use href="#arrow"/></svg></a>
    </form>
</dialog>
