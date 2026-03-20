<?php
// backend/models/User.php

class User {
    private $conn;
    private $table_name = "users";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function login($username_or_email, $password) {
        $query = "
            SELECT id, username, email, password_hash, role
            FROM " . $this->table_name . "
            WHERE username = :identifier OR email = :identifier
            LIMIT 1
        ";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':identifier', $username_or_email);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            if (password_verify($password, $user['password_hash'])) {
                // Return secure info
                unset($user['password_hash']);
                return $user;
            }
        }
        return false;
    }
}
?>
