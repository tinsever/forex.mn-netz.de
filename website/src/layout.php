<?php
$site = htmlspecialchars($config['ui']['site_name']);
$titles = ['home' => 'Wechselkurse', 'currencies' => 'Währungsverzeichnis'];
$title = $titles[$page] ?? 'Währungsindex';
?>
<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= $title ?> · <?= $site ?></title>
    <link rel="icon" href="img/mark.svg" type="image/svg+xml">
    <link rel="stylesheet" href="css/styles.css?v=3">
    <?php if (isset($settings)): ?>
    <script>window.FOREX_CONFIG = <?= json_encode($settings, JSON_HEX_TAG) ?>;</script>
    <script type="module" src="js/app.js?v=3"></script>
    <?php endif; ?>
</head>
<body>
<script src="js/nationen.js?v=1" data-service="forex"></script>
<a class="skip" href="#inhalt">Zum Inhalt</a>
<header>
    <div class="wrap masthead">
        <a class="brand" href="./?page=home"><img src="img/mark.svg" width="49" height="49" alt=""><span><?= $site ?></span></a>
        <nav aria-label="Hauptnavigation">
            <?php foreach ($titles as $slug => $navTitle): ?>
                <a href="./?page=<?= $slug ?>" <?= $slug === $page ? 'aria-current="page"' : '' ?>><?= $navTitle ?></a>
            <?php endforeach; ?>
        </nav>
        <div class="links">
            <a href="https://about.mn-netz.de/">Über MN-Netz <svg><use href="#external"/></svg></a>
            <a href="https://netz.mn-netz.de/"><svg><use href="#user"/></svg>Mein Login</a>
        </div>
    </div>
</header>
<main id="inhalt">
    <div class="banner">
        <svg class="guilloche" viewBox="0 0 920 160" preserveAspectRatio="none" aria-hidden="true">
            <defs>
                <linearGradient id="ink">
                    <stop stop-color="#6fcfff" stop-opacity="0"/>
                    <stop offset=".48" stop-color="#66b8ff"/>
                    <stop offset="1" stop-color="#a8e8f4"/>
                </linearGradient>
            </defs>
            <g stroke="url(#ink)" stroke-width=".8" fill="none">
            <?php // Two families of intersecting curves, like the fine engraving on a banknote.
            for ($i = 0; $i <= 52; $i++): ?>
                <path d="M0 <?= 96 + $i ?> C250 <?= 230 - 3*$i ?> 338 <?= -158 + 7*$i ?> 564 <?= 65 + $i*2 ?> S797 <?= 167 - 6*$i ?> 940 <?= 4 + 3*$i ?>"/>
                <path opacity=".5" d="M0 <?= 45 + $i*2 ?> C275 <?= 44 + 5*$i ?> 414 <?= 288 - 8*$i ?> 612 <?= 109 - 2*$i ?> S840 <?= -110 + 8*$i ?> 940 <?= 81 + 3*$i ?>"/>
            <?php endfor; ?>
            </g>
        </svg>
        <div class="wrap">
            <h1><?= $title ?></h1>
            <?php if ($page === 'home'): ?>
                <div class="asof">
                    <span id="stamp">Kurse werden abgerufen …</span>
                    <button id="refresh" title="Kurse aktualisieren" aria-label="Kurse aktualisieren" disabled><svg><use href="#refreshIcon"/></svg></button>
                </div>
            <?php elseif ($page === 'currencies'): ?>
                <p>Währungen und ihre Bezugswährungen im MN-Netz</p>
            <?php else: ?>
                <p>Basiswert 100 für <?= htmlspecialchars($baseCurrencyCode) ?></p>
            <?php endif; ?>
        </div>
    </div>
    <div class="wrap content">
        <?php if (isset($settings)): ?>
        <noscript>Bitte aktiviere JavaScript, um die Währungsdaten abzurufen.</noscript>
        <div id="error" role="alert" hidden>Währungen konnten nicht geladen werden. <a href="">Erneut versuchen</a></div>
        <?php endif; ?>
        <?php require $contentFile; ?>
    </div>
</main>
<footer>
    <div class="wrap">
        <span>© <?= date('Y') ?> <?= $site ?> · Fiktive Währungen. Alle Angaben ohne Gewähr.</span>
        <a href="https://about.mn-netz.de/">Über MN-Netz <svg><use href="#external"/></svg></a>
    </div>
</footer>
<svg class="icons" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <symbol id="external" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></symbol>
    <symbol id="user" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></symbol>
    <symbol id="refreshIcon" viewBox="0 0 24 24"><path d="M20 5v6h-6M20 11a8 8 0 1 0-1 5"/></symbol>
    <symbol id="swap" viewBox="0 0 24 24"><path d="M3 8l5-5 5 5M8 3v17m3-4 5 5 5-5M16 21V4"/></symbol>
    <symbol id="calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 3v4m10-4v4M3 10h18"/></symbol>
    <symbol id="download" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></symbol>
    <symbol id="search" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></symbol>
    <symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></symbol>
</svg>
</body>
</html>
