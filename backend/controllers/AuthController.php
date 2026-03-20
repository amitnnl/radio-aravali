<?php
// backend/controllers/AuthController.php
require_once __DIR__ . '/ApiController.php';
require_once __DIR__ . '/../models/User.php';

class AuthController extends ApiController {
    private $model;

    public function __construct($db) {
        parent::__construct($db);
        $this->model = new User($db);
    }

    public function login() {
        $data = $this->getPostData();

        if (empty($data['username']) || empty($data['password'])) {
            $this->jsonResponse([ "status" => "error", "message" => "Missing credentials." ], 400);
        }

        $user = $this->model->login($data['username'], $data['password']);

        if ($user) {
            // In a real app, generate a JWT token here.
            // For now, we'll return a simple session token mock
            $token = bin2hex(random_bytes(32)); 
            
            $this->jsonResponse([
                "status" => "success",
                "message" => "Login successful",
                "token" => $token, // Tell React to store this token
                "user" => $user
            ]);
        } else {
            $this->jsonResponse([
                "status" => "error", 
                "message" => "Invalid credentials."
            ], 401);
        }
    }
}
?>
