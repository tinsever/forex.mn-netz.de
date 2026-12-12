<?php if (!empty($currencyIndex['_warnings'])): ?>
    <details class="warnings">
        <summary>Der Index berücksichtigt unterschiedliche Bezugswährungen nicht.</summary>
        <ul>
            <?php foreach ($currencyIndex['_warnings'] as $warning): ?>
                <li><?= htmlspecialchars($warning) ?></li>
            <?php endforeach; ?>
        </ul>
    </details>
    <?php unset($currencyIndex['_warnings']); ?>
<?php endif; ?>
<table>
    <thead>
        <tr><th>Währung</th><th class="number">Index</th></tr>
    </thead>
    <tbody>
        <?php foreach ($currencyIndex as $code => $value): ?>
            <tr>
                <td><?= htmlspecialchars($code) ?></td>
                <td class="number"><?= number_format($value, 2, ',', '.') ?></td>
            </tr>
        <?php endforeach; ?>
    </tbody>
</table>
<p class="note"><a href="?base=<?= urlencode($baseCurrencyCode) ?>&amp;format=json">JSON anzeigen</a></p>
