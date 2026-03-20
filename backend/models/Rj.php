<?php
// backend/models/Rj.php

class Rj {
    private $conn;
    private $table_name = "rjs";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function getAll() {
        $query = "SELECT id, name, bio, image_url, social_links FROM " . $this->table_name . " ORDER BY name ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Decode JSON safely before sending
        foreach ($results as &$row) {
            $row['social_links'] = $row['social_links'] ? json_decode($row['social_links'], true) : [];
        }
        
        return $results;
    }

    public function create($name, $bio, $image_url, $social_links) {
        $query = "INSERT INTO " . $this->table_name . " (name, bio, image_url, social_links) VALUES (:name, :bio, :image_url, :social_links)";
        $stmt = $this->conn->prepare($query);
        
        $socialJson = !empty($social_links) ? json_encode($social_links) : null;
        
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':bio', $bio);
        $stmt->bindParam(':image_url', $image_url);
        $stmt->bindParam(':social_links', $socialJson);
        
        return $stmt->execute();
    }

    public function update($id, $name, $bio, $image_url, $social_links) {
        $query = "UPDATE " . $this->table_name . " SET name = :name, bio = :bio, image_url = :image_url, social_links = :social_links WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        
        $socialJson = !empty($social_links) ? json_encode($social_links) : null;
        
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':bio', $bio);
        $stmt->bindParam(':image_url', $image_url);
        $stmt->bindParam(':social_links', $socialJson);
        $stmt->bindParam(':id', $id);
        
        return $stmt->execute();
    }

    public function delete($id) {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }
}
?>
