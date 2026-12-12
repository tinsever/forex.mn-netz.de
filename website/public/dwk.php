<?php
/**
 * Currency Index Calculator
 * Calculates relative currency indices based on a base currency
 */

require_once __DIR__ . '/includes.php';

/**
 * Calculate currency index relative to a base currency
 * 
 * @param CurrencyApi $api API service instance
 * @param string $baseCurrencyCode Base currency code (e.g., 'USD')
 * @return array Index values keyed by currency code
 * @throws Exception If base currency not found or rate is zero
 */
function calculateCurrencyIndex(CurrencyApi $api, string $baseCurrencyCode): array
{
    $currencies = $api->listCurrencies();
    
    $index = [];
    $baseRate = null;
    $baseCurrencyInfo = null;

    // Find base currency rate
    foreach ($currencies as $currency) {
        if ($currency['short'] === $baseCurrencyCode) {
            $rate = (float) $currency['exchange_rate'];
            $direction = $currency['exchange_direction'] ?? 'real_to_custom';
            $baseRate = ($direction === 'custom_to_real') ? $rate : ($rate != 0 ? 1 / $rate : 0);
            
            $baseCurrencyInfo = $currency;
            $index[$currency['short']] = 100.00;
            break;
        }
    }

    if ($baseCurrencyInfo === null) {
        throw new Exception("Basiswährung '$baseCurrencyCode' nicht gefunden.");
    }
    
    if ($baseRate == 0) {
        throw new Exception("Wechselkurs der Basiswährung ist Null.");
    }

    $baseForex = $baseCurrencyInfo['forex'];
    $warnings = [];

    // Calculate index for each currency
    foreach ($currencies as $currency) {
        if ($currency['short'] !== $baseCurrencyCode) {
            // Warn if currencies have different forex bases
            if ($currency['forex'] !== $baseForex) {
                $warnings[] = "'{$currency['short']}' nutzt andere Basis ({$currency['forex']}) als '$baseCurrencyCode' ($baseForex)";
            }
            
            $rate = (float) $currency['exchange_rate'];
            $direction = $currency['exchange_direction'] ?? 'real_to_custom';
            $normalizedRate = ($direction === 'custom_to_real') ? $rate : ($rate != 0 ? 1 / $rate : 0);
            
            $index[$currency['short']] = round(($normalizedRate / $baseRate) * 100, 2);
        }
    }

    if (!empty($warnings)) {
        $index['_warnings'] = $warnings;
    }

    return $index;
}

// Main execution
$baseCurrencyCode = $_GET['base'] ?? 'AVE';
$outputFormat = $_GET['format'] ?? 'html';

try {
    $currencyIndex = calculateCurrencyIndex($api, $baseCurrencyCode);
    
    if ($outputFormat === 'json') {
        header('Content-Type: application/json');
        echo json_encode($currencyIndex, JSON_PRETTY_PRINT);
    } else {
        $page = 'index';
        $contentFile = __DIR__ . '/../src/pages/currency-index.php';
        require __DIR__ . '/../src/layout.php';
    }
} catch (Exception $e) {
    if ($outputFormat === 'json') {
        header('Content-Type: application/json');
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    } else {
        http_response_code(500);
        echo "<h1>Fehler</h1><p>" . htmlspecialchars($e->getMessage()) . "</p>";
    }
}
