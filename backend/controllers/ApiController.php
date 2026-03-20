<?php
// backend/controllers/ApiController.php

class ApiController {
    protected $db;

    public function __construct($dbConnection) {
        $this->db = $dbConnection;
    }

    protected function jsonResponse($data, $statusCode = 200) {
        http_response_code($statusCode);
        header("Content-Type: application/json; charset=UTF-8");
        echo json_encode($data);
        exit();
    }

    protected function getPostData() {
        return json_decode(file_get_contents("php://input"), true);
    }
}
?>
