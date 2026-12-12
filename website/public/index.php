<?php
/**
 * mnFOREX
 * 
 * Main entry point for the application.
 * Handles routing, configuration loading, and page rendering.
 * 
 * @author Tin Sever
 * @license MIT
 */

// ============================================================================
// BOOTSTRAP
// ============================================================================

// Load configuration
$config = require __DIR__ . '/../config/app.php';

// Load API service
require_once __DIR__ . '/../src/Services/CurrencyApi.php';

// Initialize API service
$api = new CurrencyApi($config);

// ============================================================================
// SESSION & ERROR HANDLING
// ============================================================================

session_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/../php_errors.log');

// ============================================================================
// SECURITY HEADERS
// ============================================================================

header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-XSS-Protection: 1; mode=block');

// CORS (für API-Aufrufe)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: X-Requested-With');

$page = $_GET['page'] ?? 'home';
if (!in_array($page, ['home', 'currencies'], true)) {
    http_response_code(404);
    exit('Seite nicht gefunden.');
}
$contentFile = __DIR__ . "/../src/pages/$page.php";
$settings = [
    'apiBase' => $api->getBaseUrl(),
    'defaults' => $config['defaults'],
    'range' => $config['ui']['chart_default_range'] ?? '1Y',
    'timeout' => $config['api']['timeout'] ?? 15,
];
require __DIR__ . '/../src/layout.php';
