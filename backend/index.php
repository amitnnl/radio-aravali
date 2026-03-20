<?php
// backend/index.php

// Error reporting for development (disable in production)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Base CORS Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database Connection
require_once __DIR__ . '/config/db.php';

// Parse Request URI
$request_uri = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

// Standardize route path (remove query string & /api prefix)
$path = parse_url($request_uri, PHP_URL_PATH);
// Assuming requests are like /api/schedule
// If running dev server, it might be exactly the path requested
if (strpos($path, '/api/') === 0) {
    $route = substr($path, 5); // remove '/api/'
} else {
    $route = ltrim($path, '/');
}

// Simple Router
if ($method === 'GET') {
    if (strpos($route, 'schedule/today') !== false) {
        require_once __DIR__ . '/controllers/ScheduleController.php';
        $controller = new ScheduleController($pdo);
        $controller->getTodaySchedule();
    } 
    elseif (strpos($route, 'schedule') !== false) {
        require_once __DIR__ . '/controllers/ScheduleController.php';
        $controller = new ScheduleController($pdo);
        $controller->getFullSchedule();
    }
    elseif (strpos($route, 'settings') !== false) {
        // Fetch settings directly from DB via PDO
        $stmt = $pdo->prepare("SELECT setting_key, setting_value FROM settings");
        $stmt->execute();
        $results = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
        echo json_encode(["status" => "success", "data" => $results]);
        exit();
    }
    elseif (strpos($route, 'news') !== false) {
        require_once __DIR__ . '/controllers/NewsController.php';
        $controller = new NewsController($pdo);
        $controller->getNewsList();
    }
    elseif (strpos($route, 'rjs') !== false) {
        require_once __DIR__ . '/controllers/RjController.php';
        $controller = new RjController($pdo);
        $controller->getRjs();
    }
    elseif (strpos($route, 'admin/studio') !== false) {
        require_once __DIR__ . '/controllers/StudioController.php';
        $controller = new StudioController($pdo);
        $controller->getPlaylist();
    }
}
elseif ($method === 'POST') {
    if (strpos($route, 'admin/login') !== false) {
        require_once __DIR__ . '/controllers/AuthController.php';
        $controller = new AuthController($pdo);
        $controller->login();
    }
    elseif (strpos($route, 'admin/schedule') !== false) {
        require_once __DIR__ . '/controllers/ScheduleController.php';
        $controller = new ScheduleController($pdo);
        $controller->createShow();
    }
    elseif (preg_match('/^admin\/rjs(?:\/(\d+))?$/', $route, $matches)) {
        require_once __DIR__ . '/controllers/RjController.php';
        $controller = new RjController($pdo);
        if (isset($matches[1])) {
           $controller->updateRj($matches[1]);
        } else {
           $controller->createRj();
        }
    }
    elseif (preg_match('/^admin\/news(?:\/(\d+))?$/', $route, $matches)) {
        require_once __DIR__ . '/controllers/NewsController.php';
        $controller = new NewsController($pdo);
        if (isset($matches[1])) {
           $controller->updateNews($matches[1]);
        } else {
           $controller->createNews();
        }
    }
    elseif (strpos($route, 'admin/settings') !== false) {
        require_once __DIR__ . '/controllers/SettingsController.php';
        $controller = new SettingsController($pdo);
        $controller->updateSettings();
    }
    elseif (strpos($route, 'admin/studio') !== false) {
        require_once __DIR__ . '/controllers/StudioController.php';
        $controller = new StudioController($pdo);
        $controller->addSong();
    }
}
elseif ($method === 'PUT') {
    // Other PUT routes here if needed in future
}
elseif ($method === 'DELETE') {
    if (preg_match('/^admin\/schedule\/(\d+)$/', $route, $matches)) {
        require_once __DIR__ . '/controllers/ScheduleController.php';
        $controller = new ScheduleController($pdo);
        $controller->deleteShow($matches[1]);
    }
    elseif (preg_match('/^admin\/rjs\/(\d+)$/', $route, $matches)) {
        require_once __DIR__ . '/controllers/RjController.php';
        $controller = new RjController($pdo);
        $controller->deleteRj($matches[1]);
    }
    elseif (preg_match('/^admin\/news\/(\d+)$/', $route, $matches)) {
        require_once __DIR__ . '/controllers/NewsController.php';
        $controller = new NewsController($pdo);
        $controller->deleteNews($matches[1]);
    }
    elseif (preg_match('/^admin\/studio\/(\d+)$/', $route, $matches)) {
        require_once __DIR__ . '/controllers/StudioController.php';
        $controller = new StudioController($pdo);
        $controller->removeSong($matches[1]);
    }
}

// Fallback message
http_response_code(404);
echo json_encode(["status" => "error", "message" => "Endpoint not found: " . htmlspecialchars($route)]);
?>
