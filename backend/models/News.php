<?php
// backend/models/News.php

class News {
    private $conn;
    private $table_name = "news_blogs";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function getAllPublished($limit = 10, $offset = 0) {
        $query = "
            SELECT n.id, n.title, n.slug, n.content, n.image_url, n.published_at, u.username as author_name
            FROM " . $this->table_name . " n
            LEFT JOIN users u ON n.author_id = u.id
            ORDER BY n.published_at DESC
            LIMIT :limit OFFSET :offset
        ";

        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function create($title, $slug, $content, $image_url, $author_id) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (title, slug, content, image_url, author_id, published_at) 
                  VALUES (:title, :slug, :content, :image_url, :author_id, NOW())";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':title', $title);
        $stmt->bindParam(':slug', $slug);
        $stmt->bindParam(':content', $content);
        $stmt->bindParam(':image_url', $image_url);
        $stmt->bindParam(':author_id', $author_id);
        
        return $stmt->execute();
    }

    public function update($id, $title, $slug, $content, $image_url) {
        $query = "UPDATE " . $this->table_name . " 
                  SET title = :title, slug = :slug, content = :content, image_url = :image_url 
                  WHERE id = :id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':title', $title);
        $stmt->bindParam(':slug', $slug);
        $stmt->bindParam(':content', $content);
        $stmt->bindParam(':image_url', $image_url);
        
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
